import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ChecklistGroup, ChecklistItem } from "@/components/onboarding/checklist-item";
import { ProgressIndicator } from "@/components/onboarding/progress-indicator";

const STATUSES = ["todo", "in-progress", "completed", "error", "locked"] as const;

const BODY = "Send a test message from your phone to the channel you connected. It shows up in your Inbox.";

/**
 * One step in an onboarding checklist. The header opens and closes the step. The body holds what to do and the step's actions.
 * Not for: a list of choices, such as channels to connect, or a page with nothing in it.
 */
const meta = {
  title: "Components/ChecklistItem",
  component: ChecklistItem,
  args: { title: "Reply to it", onExpandedChange: fn() },
  argTypes: {
    status: { control: "inline-radio", options: STATUSES },
    optional: { control: "boolean" },
  },
  render: (args) => (
    <div className="max-w-3xl">
      <ChecklistItem {...args} />
    </div>
  ),
} satisfies Meta<typeof ChecklistItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Not started and closed, the default. */
export const Default: Story = {};

/** The pointer is over the header. The header fill turns one step lighter. */
export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
};

/** Reached with the keyboard. The ring uses the focus border token. */
export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button")).toHaveFocus();
  },
};

/** Enter and Space open and close the step from the keyboard. */
export const KeyboardToggle: Story = {
  args: { title: "Get your first message", status: "in-progress", children: BODY, action: { label: "Send a test message", onClick: fn() } },
  play: async ({ canvasElement, args }) => {
    const header = within(canvasElement).getByRole("button", { name: "Get your first message In progress" });
    await userEvent.tab();
    await expect(header).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(header).toHaveAttribute("aria-expanded", "true");
    await expect(args.onExpandedChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(" ");
    await expect(header).toHaveAttribute("aria-expanded", "false");
  },
};

/** Open. The body and the actions show under a divider. */
export const Expanded: Story = {
  args: {
    title: "Get your first message",
    defaultExpanded: true,
    children: BODY,
    action: { label: "Send a test message", onClick: fn() },
  },
};

/** Open, with a picture on the right, as respond.io's rows show an illustration or a video. From 768px only. */
export const WithMedia: Story = {
  args: {
    title: "Connect your first channel",
    defaultExpanded: true,
    children: "You said customers message you on your website, so start with Website Chat. It takes about 2 minutes.",
    action: { label: "Connect Website Chat", onClick: fn() },
    media: <div aria-hidden className="aspect-square w-full rounded-md bg-ai-bg" />,
  },
};

/** The step the user is on now. */
export const InProgress: Story = {
  args: {
    title: "Get your first message",
    status: "in-progress",
    defaultExpanded: true,
    children: BODY,
    action: { label: "Send a test message", onClick: fn() },
  },
};

/** The action is running. The button shows a spinner and ignores clicks. */
export const ActionLoading: Story = {
  args: {
    title: "Get your first message",
    status: "in-progress",
    defaultExpanded: true,
    children: BODY,
    action: { label: "Send a test message", onClick: fn(), loading: true },
  },
};

/** A main action and a quieter second one. */
export const WithSecondaryAction: Story = {
  args: {
    title: "Get your first message",
    status: "in-progress",
    defaultExpanded: true,
    children: BODY,
    action: { label: "Send a test message", onClick: fn() },
    secondaryAction: { label: "Copy chat link", onClick: fn() },
  },
};

/** Done. The app checked the result. */
export const Completed: Story = { args: { title: "Connect a channel", status: "completed" } };

/** The step failed. errorMessage is required by the types and says what to do. */
export const ErrorState: Story = {
  name: "Error",
  args: {
    title: "Get your first message",
    status: "error",
    errorMessage: "No message arrived in 10 minutes. Check that the channel is connected, then send another one.",
    defaultExpanded: true,
    children: BODY,
    action: { label: "Send a test message", onClick: fn() },
  },
};

/** Not available yet. The header is disabled, and the description is required by the types to say why. */
export const Locked: Story = {
  args: { title: "Reply to it", status: "locked", description: "Opens when your first message arrives." },
};

/** A step the user may skip. The badge says so. */
export const Optional: Story = {
  args: { title: "Let an AI Agent answer", optional: true, description: "Takes about 2 minutes. Ticks when the agent is live." },
};

/** Every status, closed, with one open step. */
function StateList() {
  return (
    <div className="flex flex-col gap-3">
      <ChecklistItem title="Connect a channel" status="completed" />
      <ChecklistItem title="Get your first message" status="in-progress" defaultExpanded action={{ label: "Send a test message", onClick: () => {} }}>
        {BODY}
      </ChecklistItem>
      <ChecklistItem title="Reply to it" />
      <ChecklistItem title="Let an AI Agent answer" optional description="Takes about 2 minutes. Ticks when the agent is live." />
      <ChecklistItem title="Invite your team" status="locked" description="Opens when your first message arrives." />
      <ChecklistItem title="Get your first message" status="error" errorMessage="No message arrived in 10 minutes. Send another one." />
    </div>
  );
}

/** Every status in the current theme. */
export const AllStates: Story = {
  render: () => (
    <div className="max-w-3xl">
      <StateList />
    </div>
  ),
};

/** The same set in the dark theme, the default, and in the light theme. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <StateList />
        </section>
      ))}
    </div>
  ),
};

/** The redesigned checklist: four steps under one progress bar. Each step opens on its own, so two can be open to compare. */
function ChecklistDemo() {
  return (
    <div className="flex max-w-3xl flex-col gap-3">
      <div className="flex justify-end">
        <div className="w-60">
          <ProgressIndicator value={1} max={4} aria-label="Setup progress" />
        </div>
      </div>
      <ChecklistItem title="Connect a channel" status="completed" />
      <ChecklistItem
        title="Get your first message"
        status="in-progress"
        defaultExpanded
        action={{ label: "Send a test message", onClick: () => {} }}
      >
        {BODY}
      </ChecklistItem>
      <ChecklistItem title="Reply to it" />
      <ChecklistItem title="Let an AI Agent answer" optional description="Takes about 2 minutes. Ticks when the agent is live." />
    </div>
  );
}

/** The redesigned checklist: four steps under one progress bar. */
export const Checklist: Story = { render: () => <ChecklistDemo /> };

/** Controlled: the parent owns the open state through expanded and onExpandedChange. */
function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex max-w-3xl flex-col gap-3">
      <ChecklistItem title="Get your first message" status="in-progress" expanded={open} onExpandedChange={setOpen}>
        {BODY}
      </ChecklistItem>
      <p className="text-caption text-text-secondary">{open ? "Open" : "Closed"}</p>
    </div>
  );
}

/** Controlled: the parent owns the open state through expanded and onExpandedChange. */
export const Controlled: Story = { render: () => <ControlledDemo /> };

/** A compact row alone in a ChecklistGroup, as the side guide shows it. */
const compact = (args: Parameters<typeof ChecklistItem>[0]) => (
  <div className="max-w-sm">
    <ChecklistGroup aria-label="Setup steps">
      <ChecklistItem {...args} layout="compact" />
    </ChecklistGroup>
  </div>
);

/** Compact, to do: a muted title only. */
export const CompactTodo: Story = { args: { title: "Put the chat on your site" }, render: compact };

/** Compact, in progress: the body and the action show inline, with no card and no divider. */
export const CompactInProgress: Story = {
  args: { title: "Reply to your first customer", status: "in-progress", children: "Type below and press Enter." },
  render: compact,
};

/** Compact, in progress with an action. */
export const CompactWithAction: Story = {
  args: {
    title: "Put the chat on nilewood.com",
    status: "in-progress",
    children: "Your test worked on our page. Add the chat to your site so real customers can write.",
    action: { label: "Get the website code", onClick: fn() },
  },
  render: compact,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Get the website code" }));
    await expect(args.action?.onClick).toHaveBeenCalled();
  },
};

/** Compact, done: the tick, the title and its evidence on one muted line. */
export const CompactCompleted: Story = {
  args: { title: "Connect your first channel", status: "completed", description: "Website Chat works. 10:42" },
  render: compact,
};

/** Compact, done with a time: the time sits at the end of the title row. */
export const CompactCompletedWithTime: Story = {
  args: { title: "Reply to your first customer", status: "completed", aside: "10:44" },
  render: compact,
};

/** Compact, a done tip reopened: the body shows again, and the same chevron, now pointing up, closes it. */
export const CompactReopened: Story = {
  args: { title: "Track this customer's stage", status: "completed", kind: "tip", description: "Test visitor is now Hot Lead.", bodyOpen: true, onOpen: fn(), children: "The stage chips and the video show here." },
  render: compact,
};

/** Compact, error: the message and the action show, like the current step. */
export const CompactError: Story = {
  args: {
    title: "Connect your first channel",
    status: "error",
    errorMessage: "No message arrived in 10 minutes. Send another one.",
    action: { label: "Open the test page", onClick: fn() },
  },
  render: compact,
};

/** Compact, locked: a muted title and the reason. */
export const CompactLocked: Story = {
  args: { title: "Invite your team", status: "locked", description: "Opens when your first message arrives." },
  render: compact,
};

function CompactList() {
  return (
    <ChecklistGroup aria-label="Setup steps">
      <ChecklistItem layout="compact" title="Connect your first channel" status="completed" description="Website Chat works. 10:42" />
      <ChecklistItem layout="compact" title="Reply to your first customer" status="in-progress">
        Type below and press Enter.
      </ChecklistItem>
      <ChecklistItem layout="compact" title="Put the chat on nilewood.com" />
    </ChecklistGroup>
  );
}

/** The side guide: three compact steps in one ChecklistGroup, joined by a line that is green up to the current step. */
export const CompactChecklist: Story = {
  render: () => (
    <div className="max-w-sm">
      <CompactList />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.queryByRole("button", { name: /Connect your first channel/ })).toBeNull();
  },
};

/** The compact list in the dark and light themes. */
export const CompactThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <CompactList />
        </section>
      ))}
    </div>
  ),
};
