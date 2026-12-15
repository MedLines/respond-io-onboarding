import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Spinner, type SpinnerSize } from "@/components/primitives/spinner";

const SIZES: SpinnerSize[] = ["xs", "sm", "md", "lg", "xl"];

/**
 * Shows that work is in progress. With reduced motion it pulses slowly in place of a spin.
 * Not for: a step that has a known amount left (use a progress component).
 */
const meta = {
  title: "Primitives/Spinner",
  component: Spinner,
  args: { size: "xs" },
  argTypes: { size: { control: "inline-radio", options: SIZES } },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Decorative, at xs (16px). Use it inside a parent that already says it is busy. */
export const Default: Story = {};

/** xs 16px, sm 18px, md 20px, lg 22px, xl 24px. The same steps as Icon. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {SIZES.map((size) => (
        <Spinner key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** With a label, the spinner is a status region and screen readers say the label. Use it when no visible text says it. */
export const WithLabel: Story = { args: { label: "Loading checklist" } };

/** The spinner draws in the text colour of its parent or its className. */
export const Colours: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="text-action-primary" />
      <Spinner className="text-text-secondary" />
      <Spinner className="text-ai" />
    </div>
  ),
};
