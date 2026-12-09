// Derives a `<name>-stories` registry item for each story next to a core
// component, and a `stories` item that installs them all. Installing a stories
// item also installs its component, so a consumer that syncs `<name>-stories`
// gets the component and its story together. `shadcn add <name>` never ships a
// story.

import fs from "node:fs";
import path from "node:path";

export type RegistryFile = { path: string; type: string; target?: string };

export type RegistryItem = {
	name: string;
	type: string;
	title?: string;
	description?: string;
	dependencies?: string[];
	devDependencies?: string[];
	registryDependencies?: string[];
	files?: RegistryFile[];
};

const STORY = /\.stories\.tsx$/;
const STORY_DEV_DEPENDENCIES = ["@storybook/react-vite", "storybook"];
// Packages a Storybook project provides, so a story item does not declare them.
const PROVIDED = /^(react|react-dom|storybook|@storybook\/.*|vitest)(\/.*)?$/;

const importsOf = (source: string) =>
	[...source.matchAll(/from\s+"([^"]+)"/g)].map(([, specifier]) => specifier);

const packageName = (specifier: string) =>
	specifier
		.split("/")
		.slice(0, specifier.startsWith("@") ? 2 : 1)
		.join("/");

const stem = (file: string) =>
	path.basename(file).replace(/\.(stories\.)?tsx?$/, "");

export function storyItems(root: string, items: RegistryItem[]) {
	const itemByFile = new Map<string, RegistryItem>();
	for (const item of items) {
		for (const file of item.files ?? []) itemByFile.set(file.path, item);
	}

	// A story belongs to the component of the same name in its folder, or else
	// to the longest component name its own name starts with
	// (select-keyboard-bounds.stories.tsx belongs to select).
	const ownerOf = (story: string) => {
		const dir = path.dirname(story);
		const name = stem(story);
		const exact = itemByFile.get(path.join(dir, `${name}.tsx`));
		if (exact) return exact;
		const candidates = [...itemByFile.entries()]
			.filter(
				([file]) =>
					path.dirname(file) === dir && name.startsWith(`${stem(file)}-`),
			)
			.sort(([a], [b]) => stem(b).length - stem(a).length);
		return candidates[0]?.[1];
	};

	// Resolves an import inside a story to the registry item that ships it.
	const itemFor = (story: string, specifier: string) => {
		const resolved = specifier.startsWith("@/registry/")
			? specifier.slice(2)
			: specifier.startsWith(".")
				? path.join(path.dirname(story), specifier)
				: undefined;
		if (!resolved) return undefined;
		return (
			itemByFile.get(`${resolved}.tsx`) ?? itemByFile.get(`${resolved}.ts`)
		);
	};

	const dirs = new Set(
		items.flatMap((item) =>
			(item.files ?? [])
				.filter((file) => /^registry\/core\/(ui|components)\//.test(file.path))
				.map((file) => path.dirname(file.path)),
		),
	);
	const stories = [...dirs]
		.flatMap((dir) =>
			fs
				.readdirSync(path.join(root, dir))
				.filter((file) => STORY.test(file))
				.map((file) => path.join(dir, file)),
		)
		.sort();

	const grouped = new Map<RegistryItem, string[]>();
	for (const story of stories) {
		const owner = ownerOf(story);
		if (!owner) throw new Error(`${story}: no registry item owns this story`);
		grouped.set(owner, [...(grouped.get(owner) ?? []), story]);
	}

	const derived: RegistryItem[] = [];
	for (const [owner, files] of grouped) {
		const registryDependencies = new Set([`@core/${owner.name}`]);
		const dependencies = new Set<string>();
		for (const story of files) {
			for (const specifier of importsOf(
				fs.readFileSync(path.join(root, story), "utf8"),
			)) {
				if (specifier.startsWith("@/") || specifier.startsWith(".")) {
					const item = itemFor(story, specifier);
					if (!item) {
						throw new Error(
							`${story}: "${specifier}" is not shipped by a registry item`,
						);
					}
					if (item !== owner) registryDependencies.add(`@core/${item.name}`);
				} else if (!PROVIDED.test(specifier)) {
					dependencies.add(packageName(specifier));
				}
			}
		}
		const ownerFile = owner.files?.[0];
		derived.push({
			name: `${owner.name}-stories`,
			type: "registry:item",
			title: `${owner.title ?? owner.name} Stories`,
			description: `Storybook stories for ${owner.title ?? owner.name}. Installs the component with them.`,
			...(dependencies.size > 0 && { dependencies: [...dependencies].sort() }),
			devDependencies: STORY_DEV_DEPENDENCIES,
			registryDependencies: [
				`@core/${owner.name}`,
				...[...registryDependencies]
					.filter((d) => d !== `@core/${owner.name}`)
					.sort(),
			],
			files: files.map((story) => ({
				path: story,
				type: ownerFile?.type ?? "registry:ui",
			})),
		});
	}

	derived.sort((a, b) => a.name.localeCompare(b.name));
	derived.push({
		name: "stories",
		type: "registry:item",
		title: "Stories",
		description:
			"Storybook stories for every core component. Installs each component with its stories.",
		registryDependencies: derived.map(({ name }) => `@core/${name}`),
	});
	return derived;
}
