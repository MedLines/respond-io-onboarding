import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/primitives/button";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "ghost", "danger", "ai"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];

/**
 * The control for every action. Pick the variant by role and keep one primary per surface.
 * Not for: navigation inside a sentence (use a text link) or a status (use a status component).
 */
const meta = {
  title: "Primitives/Button",
  component: Button,
  args: { children: "Save", variant: "secondary", size: "md", onClick: fn() },
  argTypes: {
    variant: { control: "inline-radio", options: VARIANTS },
    size: { control: "inline-radio", options: SIZES },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Secondary at md, the default. */
export const Default: Story = {};

/** The main action of a surface. One per surface. */
export const Primary: Story = { args: { variant: "primary", children: "Create AI Agent" } };

/** Every action that is not the main one. */
export const Secondary: Story = { args: { variant: "secondary", children: "Cancel" } };

/** A quiet action inside a surface that already frames it. */
export const Ghost: Story = { args: { variant: "ghost", children: "Skip for now" } };

/** The confirm action of a destructive step. */
export const Danger: Story = { args: { variant: "danger", children: "Disconnect channel" } };
export const Ai: Story = { args: { variant: "ai", iconStart: "ai-agent", children: "Turn on AI Agent" } };

/** sm 28px, md 32px, lg 36px. */
export const Sizes: Story = {
  render: ({ variant }) => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map((size) => (
        <Button key={size} variant={variant} size={size} iconStart="plug">{`Size ${size}`}</Button>
      ))}
    </div>
  ),
};

/** The pointer is over the button. Point at it to see the hover fill. */
export const Hover: Story = {
  args: { variant: "primary", children: "Connect channel" },
  parameters: { pseudo: { hover: true } },
};

/** Reached with the keyboard. The ring uses the focus border token. */
export const FocusVisible: Story = {
  args: { variant: "primary", children: "Connect channel" },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button")).toHaveFocus();
  },
};

/** The mouse button is held down. Press and hold to see the pressed fill and the small scale-down. */
export const Pressed: Story = { args: { variant: "primary", children: "Connect channel" } };

/** The action is not available. The button cannot take focus or clicks. */
export const Disabled: Story = { args: { variant: "primary", children: "Save", disabled: true } };

/** Work is running. The width stays the same, aria-busy is set and clicks do nothing. */
export const Loading: Story = {
  args: { variant: "primary", children: "Connect channel", loading: true },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Connect channel" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/** An icon before the label. */
export const WithIconStart: Story = { args: { iconStart: "plug", children: "Connect channel" } };

/** An icon after the label, for actions that move forward. */
export const WithIconEnd: Story = { args: { variant: "primary", iconEnd: "arrow-right", children: "Continue" } };

/** Only an icon. The aria-label is required by the types. */
export const IconOnly: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map((size) => (
        <Button key={size} size={size} iconOnly="copy" aria-label="Copy link" />
      ))}
      <Button variant="ghost" iconOnly="close" aria-label="Close panel" />
    </div>
  ),
};

/** With href, the button renders a link with the same look. */
export const AsLink: Story = {
  render: () => (
    <Button href="https://respond.io" iconEnd="external-link" target="_blank" rel="noreferrer">
      Open help center<span className="sr-only">, opens in a new tab</span>
    </Button>
  ),
};

/** Every variant in each state it can show without a pointer, plus the sizes and icon-only squares. */
function StateGrid() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 items-center justify-items-start gap-3">
        {["Default", "With icon", "Disabled", "Loading"].map((label) => (
          <p key={label} className="text-caption text-text-secondary">{label}</p>
        ))}
        {VARIANTS.map((variant) => [
          <Button key={`${variant}-default`} variant={variant}>Save</Button>,
          <Button key={`${variant}-icon`} variant={variant} iconStart="send">Send</Button>,
          <Button key={`${variant}-disabled`} variant={variant} disabled>Save</Button>,
          <Button key={`${variant}-loading`} variant={variant} loading>Save</Button>,
        ])}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {SIZES.map((size) => (
          <Button key={size} variant="primary" size={size}>{`Size ${size}`}</Button>
        ))}
        {SIZES.map((size) => (
          <Button key={`${size}-icon`} size={size} iconOnly="copy" aria-label={`Copy link, size ${size}`} />
        ))}
      </div>
    </div>
  );
}

/** Every variant in each state it can show without a pointer. */
export const AllStates: Story = { render: () => <StateGrid /> };

/** The same set in the dark theme, the default, and in the light theme. data-theme="light" on a wrapper switches every token inside it. */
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
