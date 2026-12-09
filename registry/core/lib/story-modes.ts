// Chromatic opt-in for a story: one frame in light and dark. A story sets it as
// its `chromatic` parameter; a Storybook without Chromatic ignores it.
export const snapshot = {
	disableSnapshot: false,
	modes: { light: { mode: "light" }, dark: { mode: "dark" } },
};
