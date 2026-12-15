import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { EmptyState, type EmptyStateSize } from "@/components/onboarding/empty-state";

const SIZES: EmptyStateSize[] = ["page", "panel"];

/**
 * What a page or panel shows when it has no content yet, and the next step to fill it.
 * Not for: an error (use StatusBanner with the danger tone) or a page that is still loading.
 */
const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  args: {
    icon: "inbox",
    title: "No messages yet",
    description: "Your channel is live. Send a test message from your phone to see how a chat arrives.",
    size: "page",
    primaryAction: { label: "Send a test message", onClick: fn() },
    secondaryAction: { label: "View channel", onClick: fn() },
  },
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Inbox after the first channel connects: the next step is a test message. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "No messages yet" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Send a test message" }));
    await expect(args.primaryAction?.onClick).toHaveBeenCalledOnce();
  },
};

/** One way forward. */
export const OneAction: Story = { args: { secondaryAction: undefined } };

/** No action. Use it when the space fills on its own, such as a list that waits for new chats. */
export const NoActions: Story = {
  args: {
    icon: "message-circle",
    title: "No open chats",
    description: "New chats show here as soon as a contact messages you.",
    primaryAction: undefined,
    secondaryAction: undefined,
  },
};

/** The main action is running. Its button shows a spinner and ignores clicks. */
export const ActionLoading: Story = {
  args: { primaryAction: { label: "Send a test message", onClick: fn(), loading: true } },
};

/** Inside a column or card. A smaller title and small buttons. */
export const Panel: Story = {
  args: {
    size: "panel",
    icon: "users",
    title: "No contacts yet",
    description: "Contacts are added when someone messages your channel.",
    primaryAction: { label: "Import contacts", onClick: fn() },
    secondaryAction: undefined,
  },
  render: (args) => (
    <div className="max-w-sm rounded-md border border-border-subtle bg-bg-surface">
      <EmptyState {...args} />
    </div>
  ),
};

/** Each size and action set, in the current theme. */
function StateGrid() {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-md border border-border-subtle">
        <EmptyState
          icon="inbox"
          title="No messages yet"
          description="Your channel is live. Send a test message from your phone to see how a chat arrives."
          primaryAction={{ label: "Send a test message", onClick: () => {} }}
          secondaryAction={{ label: "View channel", onClick: () => {} }}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-md border border-border-subtle bg-bg-surface">
          <EmptyState
            size="panel"
            icon="users"
            title="No contacts yet"
            description="Contacts are added when someone messages your channel."
            primaryAction={{ label: "Import contacts", onClick: () => {}, loading: true }}
          />
        </div>
        <div className="rounded-md border border-border-subtle bg-bg-surface">
          <EmptyState
            size="panel"
            icon="message-circle"
            title="No open chats"
            description="New chats show here as soon as a contact messages you."
          />
        </div>
      </div>
    </div>
  );
}

/** Page and panel sizes with two, one and no actions, in the current theme. */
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
