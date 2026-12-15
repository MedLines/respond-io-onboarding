import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { StatusBanner, type StatusBannerLayout, type StatusBannerTone } from "@/components/onboarding/status-banner";

const TONES: StatusBannerTone[] = ["info", "success", "warning", "danger"];
const LAYOUTS: StatusBannerLayout[] = ["inline", "page"];

/**
 * A short message about the current page or step. Danger interrupts the screen reader. The other tones wait until it is free.
 * Not for: a message that must stop the user (use a dialog) or an error on one form field (show it under the field).
 */
const meta = {
  title: "Components/StatusBanner",
  component: StatusBanner,
  args: {
    tone: "info",
    layout: "inline",
    title: "New messages can take a minute to arrive",
    description: "Your channel syncs in the background. You can keep working.",
  },
  argTypes: {
    tone: { control: "inline-radio", options: TONES },
    layout: { control: "inline-radio", options: LAYOUTS },
    loading: { control: "boolean" },
  },
  render: (args) => (
    <div className="max-w-xl">
      <StatusBanner {...args} />
    </div>
  ),
} satisfies Meta<typeof StatusBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Info, the default. Something to know, with no action needed. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toHaveTextContent("New messages can take a minute to arrive");
  },
};

/** A step worked. */
export const Success: Story = {
  args: { tone: "success", title: "WhatsApp is connected", description: "Messages to your number now arrive in the Inbox." },
};

/** Something needs attention soon, but work can go on. It has no close button: it stays until the problem is fixed. */
export const Warning: Story = {
  args: {
    tone: "warning",
    title: "Your number is not verified yet",
    description: "Meta reviews new numbers. You can send test messages while you wait.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  },
};

/** Something failed. The title names the cause, the description and the action say how to fix it. Screen readers announce it right away. */
export const Danger: Story = {
  args: {
    tone: "danger",
    title: "WhatsApp did not connect",
    description: "The code from Meta has expired. Request a new code and try again.",
    action: { label: "Request a new code", onClick: fn() },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toHaveTextContent("WhatsApp did not connect");
  },
};

/** Work is running. A spinner takes the place of the tone icon. */
export const Loading: Story = {
  args: { loading: true, title: "Checking connection", description: "This takes a few seconds." },
};

/** One action, or a main action and a second one. Inline, they sit under the text. */
export const WithAction: Story = {
  args: {
    tone: "warning",
    title: "Your number is not verified yet",
    description: "Meta reviews new numbers. You can send test messages while you wait.",
    action: { label: "Check status", onClick: fn() },
    secondaryAction: { label: "Read about verification", onClick: fn() },
  },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Check status" }));
    await expect(args.action?.onClick).toHaveBeenCalledOnce();
  },
};

/** With onDismiss, a close button shows. Only info and success can be dismissed. The parent removes the banner. */
export const Dismissible: Story = {
  args: { tone: "success", title: "WhatsApp is connected", onDismiss: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Dismiss" });
    await expect(button).toHaveAccessibleDescription("WhatsApp is connected");
    await userEvent.click(button);
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

/** No description. The title alone carries the message. */
export const TitleOnly: Story = { args: { tone: "success", title: "Test message received", description: undefined } };

/** The full-width bar at the top of the app: square corners, 52px tall, actions on the right. */
export const PageLayout: Story = {
  parameters: { layout: "fullscreen" },
  render: (args) => <StatusBanner {...args} />,
  args: {
    layout: "page",
    title: "Your trial ends in 7 days, on 21 December",
    description: undefined,
    action: { label: "Upgrade now", onClick: fn() },
    secondaryAction: { label: "Onboarding checklist", onClick: fn() },
  },
};

/** Every tone inline, a loading banner and every tone in the page layout. */
function StateGrid() {
  return (
    <div className="flex flex-col gap-3">
      <StatusBanner title="New messages can take a minute to arrive" description="Your channel syncs in the background." />
      <StatusBanner tone="success" title="WhatsApp is connected" onDismiss={() => {}} />
      <StatusBanner
        tone="warning"
        title="Your number is not verified yet"
        description="You can send test messages while you wait."
        action={{ label: "Check status", onClick: () => {} }}
      />
      <StatusBanner
        tone="danger"
        title="WhatsApp did not connect"
        description="The code from Meta has expired."
        action={{ label: "Request a new code", onClick: () => {} }}
        secondaryAction={{ label: "Get help", onClick: () => {} }}
      />
      <StatusBanner loading title="Checking connection" description="This takes a few seconds." />
      <StatusBanner
        layout="page"
        title="Your trial ends in 7 days, on 21 December"
        action={{ label: "Upgrade now", onClick: () => {} }}
        secondaryAction={{ label: "Onboarding checklist", onClick: () => {} }}
      />
      <StatusBanner layout="page" tone="success" title="Your plan is active until 21 December 2027" onDismiss={() => {}} />
      <StatusBanner
        layout="page"
        tone="warning"
        title="Your trial ends tomorrow"
        description="Upgrade to keep your channels connected."
        action={{ label: "Upgrade now", onClick: () => {} }}
      />
      <StatusBanner
        layout="page"
        tone="danger"
        title="Your last payment did not go through"
        action={{ label: "Update payment method", onClick: () => {} }}
      />
    </div>
  );
}

/** Every tone and layout, in the current theme. */
export const AllStates: Story = {
  render: () => (
    <div className="max-w-3xl">
      <StateGrid />
    </div>
  ),
};

/** The same set in the dark theme, the default, and in the light theme. data-theme="light" on a wrapper switches every token inside it. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex min-w-0 flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <StateGrid />
        </section>
      ))}
    </div>
  ),
};
