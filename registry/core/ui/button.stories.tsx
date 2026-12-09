import { RiAddLine } from "@remixicon/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn } from "storybook/test";
import { snapshot } from "@/registry/core/lib/story-modes";
import { Button } from "./button";

const meta = {
	component: Button,
	tags: ["ai-generated"],
	parameters: {
		docs: {
			description: {
				component:
					"A button with multiple variants and sizes. Install with `pnpm dlx shadcn@latest add @core/button`.",
			},
		},
		design: {
			type: "figma",
			url: "https://www.figma.com/design/RxWVNX8BNpsaE0Qn51vpwx/Shadcn-Craft---Library-?node-id=6716-46634",
		},
	},
	argTypes: {
		variant: {
			control: "select",
			options: [
				"default",
				"secondary",
				"outline",
				"ghost",
				"destructive",
				"success",
				"link",
			],
		},
		size: {
			control: "select",
			options: [
				"default",
				"xs",
				"sm",
				"lg",
				"icon",
				"icon-xs",
				"icon-sm",
				"icon-lg",
			],
		},
	},
	args: {
		children: "Continue",
		onClick: fn(),
	},
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent, args }) => {
		const button = canvas.getByRole("button", { name: /continue/i });
		await userEvent.click(button);
		await expect(args.onClick).toHaveBeenCalled();
	},
};

export const Secondary: Story = {
	args: { variant: "secondary" },
};

export const Outline: Story = {
	args: { variant: "outline" },
};

export const Ghost: Story = {
	args: { variant: "ghost" },
};

export const Destructive: Story = {
	args: { variant: "destructive" },
};

export const Success: Story = {
	args: { variant: "success" },
};

export const Disabled: Story = {
	args: { disabled: true },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: /continue/i }),
		).toBeDisabled();
	},
};

const buttonRef = React.createRef<HTMLElement>();

export const RefForwarding: Story = {
	render: (args) => <Button {...args} ref={buttonRef} />,
	play: async ({ canvas }) => {
		await expect(buttonRef.current).toBe(
			canvas.getByRole("button", { name: /continue/i }),
		);
		// React 18 hands a Base UI render element its ref outside props, so a consumer
		// on 18 only reaches the node when the component forwards the ref.
		await expect(Button.$$typeof).toBe(Symbol.for("react.forward_ref"));
	},
};

export const Overview: Story = {
	parameters: { chromatic: snapshot },
	render: () => (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center gap-2">
				<Button>Default</Button>
				<Button variant="secondary">Secondary</Button>
				<Button variant="outline">Outline</Button>
				<Button variant="ghost">Ghost</Button>
				<Button variant="destructive">Destructive</Button>
				<Button variant="success">Success</Button>
				<Button variant="link">Link</Button>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Button size="xs">Extra small</Button>
				<Button size="sm">Small</Button>
				<Button>Default</Button>
				<Button size="lg">Large</Button>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Button aria-label="Add">
					<RiAddLine />
				</Button>
				<Button>
					<RiAddLine />
					With icon
				</Button>
				<Button disabled>Disabled</Button>
			</div>
		</div>
	),
};

const DESTRUCTIVE_SURFACES = [
	{ name: "background", className: "bg-background text-foreground" },
	{ name: "card", className: "bg-card text-card-foreground" },
	{ name: "popover", className: "bg-popover text-popover-foreground" },
	{ name: "muted", className: "bg-muted text-muted-foreground" },
];

export const DestructiveOnSurfaces: Story = {
	parameters: {
		chromatic: snapshot,
		docs: {
			description: {
				story:
					"The destructive tint is translucent, so the surface behind it changes the rendered contrast of the label. This story shows the variant on every supported surface token.",
			},
		},
	},
	render: () => (
		<div className="flex flex-wrap gap-2">
			{DESTRUCTIVE_SURFACES.map((surface) => (
				<div
					className={`${surface.className} rounded-lg p-4`}
					key={surface.name}
				>
					<Button variant="destructive">On {surface.name}</Button>
				</div>
			))}
		</div>
	),
};
