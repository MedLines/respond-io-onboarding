import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProgressIndicator, type ProgressTone, type ProgressVariant } from "@/components/onboarding/progress-indicator";

const VARIANTS: ProgressVariant[] = ["bar", "steps"];
const TONES: ProgressTone[] = ["default", "success"];

/**
 * How far the user is through a fixed set of steps. A 4px bar with the count on the right.
 * Not for: an upload or a wait with no known end. Use Spinner, or Button with loading.
 */
const meta = {
  title: "Components/ProgressIndicator",
  component: ProgressIndicator,
  args: { value: 1, max: 4, "aria-label": "Setup progress", variant: "bar" },
  argTypes: {
    variant: { control: "inline-radio", options: VARIANTS },
    tone: { control: "inline-radio", options: TONES },
    indeterminate: { control: "boolean" },
  },
  render: (args) => (
    <div className="w-60">
      <ProgressIndicator {...args} />
    </div>
  ),
} satisfies Meta<typeof ProgressIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One of four steps done. */
export const Default: Story = {};

/** No step done yet. The track shows with no fill. */
export const Empty: Story = { args: { value: 0 } };

/** Some steps done. The fill is blue. */
export const Partial: Story = { args: { value: 2 } };

/** Every step done. The fill turns green. */
export const Completed: Story = { args: { value: 4 } };

/** One segment per step, for short sets where each step counts. */
export const Steps: Story = { args: { variant: "steps", value: 2 } };

/** Every segment done. */
export const StepsCompleted: Story = { args: { variant: "steps", value: 4 } };

/** The amount left is not known yet. The fill pulses, or stays still with reduced motion. */
export const Indeterminate: Story = { args: { indeterminate: true, label: "Checking" } };

/** A label that replaces the count. */
export const CustomLabel: Story = { args: { value: 3, label: "3 of 4 done" } };

/** Every state of both variants. */
function StateGrid() {
  return (
    <div className="grid w-60 gap-4">
      <ProgressIndicator value={0} max={4} aria-label="Empty" />
      <ProgressIndicator value={2} max={4} aria-label="Partial" />
      <ProgressIndicator value={4} max={4} aria-label="Completed" />
      <ProgressIndicator value={0} max={4} aria-label="Checking" indeterminate label="Checking" />
      <ProgressIndicator variant="steps" value={0} max={4} aria-label="Steps empty" />
      <ProgressIndicator variant="steps" value={2} max={4} aria-label="Steps partial" />
      <ProgressIndicator variant="steps" value={4} max={4} aria-label="Steps completed" />
    </div>
  );
}

/** Every state of both variants. */
export const AllStates: Story = { render: () => <StateGrid /> };

/** The same set in the dark theme, the default, and in the light theme. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <StateGrid />
        </section>
      ))}
    </div>
  ),
};
