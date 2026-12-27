import type { Preview } from "@storybook/react";

const preview: Preview = {
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/,
            },
        },
        options: {
            storySort: {
                order: [
                    "Showcase",
                    ["Introduction", "MangaScene"],
                    "Effects",
                    "Manpu",
                    "Layout",
                    "Transitions",
                    "Hooks",
                ],
            },
        },
    },
};

export default preview;
