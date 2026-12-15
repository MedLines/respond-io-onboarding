import type { Preview } from "@storybook/nextjs-vite";
import { rioTheme } from "./theme";
import "../src/tokens/tokens.css";

const preview: Preview = {
  parameters: {
    layout: "padded",
    controls: { matchers: { color: /(background|color)$/i } },
    a11y: { test: "error" },
    docs: { theme: rioTheme },
    options: { storySort: { order: ["Introduction", "Foundations", "Primitives", "Components", "Screens"] } },
  },
  decorators: [
    (Story) => (
      <div className="bg-bg-canvas p-6 font-sans text-text-primary antialiased">
        <Story />
      </div>
    ),
  ],
  tags: ["autodocs"],
};

export default preview;
