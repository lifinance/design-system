import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { type RegistryItem, storyItems } from "../scripts/story-items.ts";

const root = path.resolve(import.meta.dirname, "..");
const core = JSON.parse(
	fs.readFileSync(path.join(root, "registry.json"), "utf8"),
) as { items: RegistryItem[] };

const coreStories = ["registry/core/ui", "registry/core/components"]
	.flatMap((dir) =>
		fs
			.readdirSync(path.join(root, dir))
			.filter((file) => file.endsWith(".stories.tsx"))
			.map((file) => `${dir}/${file}`),
	)
	.sort();

test("every core story ships in exactly one stories item", () => {
	// storyItems throws when a story has no owning component or imports a file
	// no registry item ships, such as a helper under .storybook/.
	const derived = storyItems(root, core.items);
	const shipped = derived
		.flatMap((item) => item.files ?? [])
		.map((file) => file.path)
		.sort();

	expect(shipped).toEqual(coreStories);
});

test("a stories item installs its component, and the bundle installs every stories item", () => {
	const derived = storyItems(root, core.items);
	const bundle = derived.find((item) => item.name === "stories");
	const perComponent = derived.filter((item) => item !== bundle);

	for (const item of perComponent) {
		const component = item.name.replace(/-stories$/, "");
		expect(item.registryDependencies?.[0], item.name).toBe(
			`@core/${component}`,
		);
		expect(
			core.items.some(({ name }) => name === component),
			item.name,
		).toBe(true);
	}
	expect(bundle?.registryDependencies).toEqual(
		perComponent.map(({ name }) => `@core/${name}`),
	);
});
