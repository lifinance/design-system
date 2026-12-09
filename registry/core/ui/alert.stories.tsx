import { RiErrorWarningLine } from "@remixicon/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { snapshot } from "@/registry/core/lib/story-modes";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "./alert";
import { Button } from "./button";

const meta = {
	component: Alert,
	tags: ["ai-generated"],
	parameters: {
		docs: {
			description: {
				component:
					"A callout that highlights a status, warning, or error. Install with `pnpm dlx shadcn@latest add @core/alert`.",
			},
		},
		design: {
			type: "figma",
			url: "https://www.figma.com/design/RxWVNX8BNpsaE0Qn51vpwx/Shadcn-Craft---Library-?node-id=152-2375",
		},
	},
	decorators: [
		(Story) => (
			<div className="w-full max-w-lg">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<Alert>
			<AlertTitle>Your changes have been saved.</AlertTitle>
		</Alert>
	),
};

export const WithDescription: Story = {
	render: () => (
		<Alert>
			<AlertTitle>Your changes have been saved.</AlertTitle>
			<AlertDescription>
				The updated settings sync to all of your devices.
			</AlertDescription>
		</Alert>
	),
};

export const DescriptionOnly: Story = {
	render: () => (
		<Alert>
			<AlertDescription>
				Verification can take up to two business days.
			</AlertDescription>
		</Alert>
	),
};

export const WithIcon: Story = {
	render: () => (
		<Alert>
			<RiErrorWarningLine />
			<AlertTitle>Your payment method expires soon.</AlertTitle>
			<AlertDescription>
				<a href="#billing">Update your card details</a> to avoid an interruption
				in service.
			</AlertDescription>
		</Alert>
	),
};

export const Info: Story = {
	render: () => (
		<Alert variant="info">
			<RiErrorWarningLine />
			<AlertTitle>A new statement is available.</AlertTitle>
			<AlertDescription>
				Open <a href="#billing">your billing page</a> to review it.
			</AlertDescription>
		</Alert>
	),
};

export const Warning: Story = {
	render: () => (
		<Alert variant="warning">
			<RiErrorWarningLine />
			<AlertTitle>Your payment method expires soon.</AlertTitle>
			<AlertDescription>
				<a href="#billing">Update your card details</a> to avoid an interruption
				in service.
			</AlertDescription>
		</Alert>
	),
};

export const Destructive: Story = {
	render: () => (
		<Alert variant="destructive">
			<RiErrorWarningLine />
			<AlertTitle>Unable to process your payment.</AlertTitle>
			<AlertDescription>
				<p>
					Verify your <a href="#billing">billing information</a> and try again.
				</p>
				<ul className="list-inside list-disc">
					<li>Check your card details</li>
					<li>Ensure sufficient funds</li>
					<li>Verify billing address</li>
				</ul>
			</AlertDescription>
		</Alert>
	),
};

export const UnbreakableText: Story = {
	render: () => (
		<div className="w-56">
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertDescription>
					The request failed for 0x2f0b23f4c8e91a6d5b7c3a9e1d4f8b6a0c5e7d92.
				</AlertDescription>
			</Alert>
		</div>
	),
	play: async ({ canvas }) => {
		const alert = canvas.getByRole("alert");
		const description = canvas.getByText(/The request failed for/);
		await expect(getComputedStyle(description).overflowWrap).toBe("anywhere");
		await expect(alert.scrollWidth).toBeLessThanOrEqual(alert.clientWidth);
		await expect(description.scrollWidth).toBeLessThanOrEqual(
			description.clientWidth,
		);
	},
};

export const WithAction: Story = {
	render: () => (
		<Alert>
			<RiErrorWarningLine />
			<AlertTitle>The selected messages have been archived.</AlertTitle>
			<AlertAction>
				<Button size="xs">Undo</Button>
			</AlertAction>
		</Alert>
	),
};

export const Overview: Story = {
	parameters: { chromatic: snapshot },
	render: () => (
		<div className="flex flex-col gap-4">
			<Alert>
				<AlertTitle>Your changes have been saved.</AlertTitle>
			</Alert>
			<Alert>
				<AlertDescription>
					Verification can take up to two business days.
				</AlertDescription>
			</Alert>
			<Alert>
				<RiErrorWarningLine />
				<AlertTitle>Your payment method expires soon.</AlertTitle>
				<AlertDescription>
					Update your card details to avoid an interruption in service.
				</AlertDescription>
			</Alert>
			<Alert variant="info">
				<RiErrorWarningLine />
				<AlertTitle>A new statement is available.</AlertTitle>
			</Alert>
			<Alert variant="warning">
				<RiErrorWarningLine />
				<AlertTitle>Your payment method expires soon.</AlertTitle>
			</Alert>
			<Alert variant="destructive">
				<AlertTitle>Unable to process your payment.</AlertTitle>
			</Alert>
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Unable to process your payment.</AlertTitle>
				<AlertDescription>
					Verify your billing information and try again.
				</AlertDescription>
			</Alert>
			<Alert>
				<RiErrorWarningLine />
				<AlertTitle>The selected messages have been archived.</AlertTitle>
				<AlertAction>
					<Button size="xs">Undo</Button>
				</AlertAction>
			</Alert>
		</div>
	),
};
