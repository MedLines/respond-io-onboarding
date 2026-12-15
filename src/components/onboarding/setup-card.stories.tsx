import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { SetupCard, type SetupCardProps, type SetupCardTag } from "@/components/onboarding/setup-card";
import { Button } from "@/components/primitives/button";
import type { ChannelName } from "@/components/primitives/channel-mark";

const noop = () => {};

const WEBSITE_CHAT = {
  title: "Website Chat",
  description: "Add a chat widget to your website and reply to visitors from the Inbox.",
  mark: { channel: "website-chat" },
} as const;

const RECOMMENDED_REASON = "You said customers message you on your website.";

const TEST_TASK = {
  title: "Send yourself a test message",
  description: "Check that your Website Chat works before a customer writes.",
  mark: { icon: "send" },
  children: "Open the test page on your phone and send any message. It arrives in your Inbox as a test contact.",
} as const;

const RECEIVED = {
  statusText: "Your test message arrived.",
  evidence: { text: "Hi, do you deliver to Nasr City?", meta: "10:42, Website Chat" },
} as const;

const UNDER_REVIEW = {
  statusText: "We are checking your new account",
  statusDetail: "We review some new accounts before messages can arrive. This can take a while. We will email you when it is done.",
} as const;

/**
 * A card in respond.io's channel catalog style: a channel to connect, or a live setup task with a status. The buttons are its only controls.
 * Not for: a step in a sequence (use ChecklistItem) or a message about the page (use StatusBanner).
 */
const meta = {
  title: "Components/SetupCard",
  component: SetupCard,
  args: { ...WEBSITE_CHAT, secondaryAction: { label: "Connect", onClick: fn() } },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "recommended", "locked"] },
    tag: { control: "inline-radio", options: [undefined, "popular", "beta", "new"] },
    status: { control: "inline-radio", options: ["idle", "waiting", "received", "problem"] },
  },
  render: (args) => (
    <div className="max-w-sm pt-3">
      <SetupCard {...args} />
    </div>
  ),
} satisfies Meta<typeof SetupCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One channel among equals: logo, title, description and a secondary Connect in the footer. */
export const Default: Story = {};

/** A catalog tag on the top edge, half outside the card. */
export const WithTag: Story = {
  args: {
    title: "WhatsApp Business Platform (API)",
    description: "Use the official WhatsApp API to message customers at scale.",
    mark: { channel: "whatsapp-cloud" },
    tag: "popular",
  },
};

/** The channel the setup answers point to: the tag, the reason that names the answer, and the only primary button on the screen. */
export const Recommended: Story = {
  args: { variant: "recommended", reason: RECOMMENDED_REASON, primaryAction: { label: "Connect", onClick: fn() }, secondaryAction: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Recommended for you")).toBeInTheDocument();
    await expect(canvas.getByText(RECOMMENDED_REASON)).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Connect Website Chat" })).toBeInTheDocument();
  },
};

/** The plan does not include it. The types forbid a primary action and require the plan name. */
export const Locked: Story = {
  args: {
    variant: "locked",
    title: "Custom Channel",
    description: "Connect any messaging platform through our API.",
    mark: { channel: "custom-channel" },
    plan: "Advanced plan",
    secondaryAction: { label: "See plans", onClick: fn() },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: /^Connect\b/ })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: /^See plans\b/ })).toBeInTheDocument();
  },
};

/** A live task waiting for the test message. The spinner and the words say so. */
export const Waiting: Story = {
  args: {
    ...TEST_TASK,
    status: "waiting",
    statusText: "Waiting for your message…",
    primaryAction: { label: "Open the test page", onClick: fn() },
    secondaryAction: { label: "Copy link", onClick: fn() },
  },
  render: (args) => (
    <div className="max-w-xl">
      <SetupCard {...args} />
    </div>
  ),
};

/** The message arrived: "Verified." with a tick, then the user's own message as an incoming bubble, with the time and the channel. */
export const Received: Story = {
  args: { ...TEST_TASK, status: "received", ...RECEIVED, primaryAction: { label: "Open the chat", onClick: fn() }, secondaryAction: undefined },
  render: Waiting.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Verified. Your test message arrived.");
    await expect(canvas.getByRole("status")).not.toHaveTextContent("Nasr City");
    await expect(canvas.getByText("Hi, do you deliver to Nasr City?")).toBeInTheDocument();
    await expect(canvas.getByText("10:42, Website Chat")).toBeInTheDocument();
  },
};

/** It cannot work yet. The status says why, how long, and what we do next. */
export const Problem: Story = {
  args: { ...TEST_TASK, status: "problem", ...UNDER_REVIEW, secondaryAction: { label: "Chat with our team", onClick: fn() } },
  render: Waiting.render,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toHaveTextContent("Problem: We are checking your new account");
  },
};

/** The main action is running. The button shows a spinner, keeps its width and ignores clicks. */
export const Loading: Story = {
  args: {
    variant: "recommended",
    reason: RECOMMENDED_REASON,
    primaryAction: { label: "Connect", onClick: fn(), loading: true },
    secondaryAction: undefined,
  },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: /^Connect\b/ });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.primaryAction?.onClick).not.toHaveBeenCalled();
  },
};

/** The card is not clickable, so it does not change on hover. The pointer is over the button, which does. */
export const Hover: Story = {
  parameters: { pseudo: { hover: ["button"] } },
};

/** Reached with the keyboard. The button is the first stop, and the ring uses the focus border token. */
export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button", { name: /^Connect\b/ })).toHaveFocus();
  },
};

/** Three answers to one question. Each card is a choice: its action is a toggle button with aria-pressed. */
const ROUTES = [
  {
    id: "app",
    title: "In the WhatsApp Business app",
    description: "Recommended. You keep your number and your chats, and the app still works.",
    mark: { channel: "whatsapp-business" },
    tag: "beta",
    action: "Keep the app",
  },
  { id: "new", title: "Not used on WhatsApp yet", description: "A new number. There are no chats to move.", mark: { icon: "add" }, action: "Use a new number" },
  { id: "move", title: "In another provider", description: "Move the number here. Old chats stay with that provider.", mark: { icon: "arrow-down-left" }, action: "Move my number" },
] as const;

function ChoiceDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <section aria-labelledby="choice-title" className="flex max-w-4xl flex-col gap-3">
      <h2 id="choice-title" className="text-large font-semibold text-text-strong">
        Where is this number now?
      </h2>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 md:grid-cols-3">
        {ROUTES.map((route) => (
          <li key={route.id} className="flex">
            <SetupCard
              headingLevel={3}
              title={route.title}
              description={route.description}
              mark={route.mark}
              tag={"tag" in route ? route.tag : undefined}
              selected={picked === route.id}
              secondaryAction={{ label: route.action, onClick: () => setPicked(route.id) }}
              className="w-full"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * A card used as one answer in a set of choices. selected shows the selected border and a tick with "Selected".
 * The action is a toggle button: aria-pressed is true on the picked card and false on the others.
 */
export const Selected: Story = {
  render: () => <ChoiceDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const keep = canvas.getByRole("button", { name: /^Keep the app\b/ });
    const move = canvas.getByRole("button", { name: /^Move my number\b/ });
    await expect(keep).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(move);
    await expect(move).toHaveAttribute("aria-pressed", "true");
    await expect(keep).toHaveAttribute("aria-pressed", "false");
    await expect(move).toHaveAccessibleName("Move my number In another provider");
    // Every choice card keeps its "Selected" line, so the footer never reflows. Only the picked card shows it.
    await expect(canvas.getAllByText("Selected").filter((line) => line.dataset.state === "shown")).toHaveLength(1);
  },
};

/** A card the user was sent to, such as /channels?connect=messenger. The focus border only: no tick and no aria-pressed, because it is not a choice. */
export const Highlighted: Story = {
  args: { mark: { channel: "messenger" }, title: "Facebook Messenger", description: "Reply to messages sent to your Facebook Page.", tag: "popular", highlighted: true, secondaryAction: { label: "Connect", onClick: fn() } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const connect = canvas.getByRole("button", { name: /^Connect\b/ });
    await expect(connect).not.toHaveAttribute("aria-pressed");
    await expect(canvas.queryByText("Selected")).toBeNull();
  },
};

/** While another surface on the screen holds the one primary button, the recommended card's Connect is secondary. */
export const RecommendedSecondary: Story = {
  args: { variant: "recommended", mark: { channel: "website-chat" }, title: "Website Chat", description: "Add a chat widget to your website and reply to visitors from the Inbox.", reason: "You said customers message you on your website.", secondaryAction: { label: "Connect", onClick: fn() } },
};

type Channel = { channel: ChannelName; title: string; description: string } & (
  | { kind: "recommended"; reason: string }
  | { kind: "default"; tag?: SetupCardTag }
  | { kind: "locked"; plan: string }
);

/** Catalog order, with the recommended channel first. Names and tags as respond.io's catalog showed them on 14 Dec 2026. */
const CHANNELS: Channel[] = [
  { kind: "recommended", channel: "website-chat", title: "Website Chat", description: WEBSITE_CHAT.description, reason: RECOMMENDED_REASON },
  { kind: "default", channel: "whatsapp-business", title: "WhatsApp Business App", description: "Connect the WhatsApp Business App and keep using it on your phone." },
  { kind: "default", channel: "whatsapp-cloud", title: "WhatsApp Business Platform (API)", description: "Use the official WhatsApp API to message customers at scale.", tag: "popular" },
  { kind: "default", channel: "messenger", title: "Facebook Messenger", description: "Reply to messages sent to your Facebook Page.", tag: "popular" },
  { kind: "default", channel: "instagram", title: "Instagram", description: "Reply to Instagram Direct messages, story replies and mentions." },
  { kind: "default", channel: "tiktok", title: "TikTok", description: "Reply to direct messages sent to your TikTok business account.", tag: "beta" },
  { kind: "default", channel: "telegram", title: "Telegram", description: "Connect a Telegram bot to chat with customers." },
  { kind: "default", channel: "viber", title: "Viber", description: "Connect a Viber bot to message customers." },
  { kind: "default", channel: "line", title: "LINE", description: "Connect your LINE Official Account." },
  { kind: "default", channel: "wechat", title: "WeChat", description: "Connect your WeChat Official Account." },
  { kind: "default", channel: "google-workspace", title: "Google Workspace", description: "Connect a Google Workspace email address." },
  { kind: "default", channel: "gmail", title: "Gmail", description: "Connect a Gmail address with an app password." },
  { kind: "default", channel: "outlook", title: "Microsoft 365 and Outlook", description: "Connect a Microsoft 365 or Outlook email address.", tag: "new" },
  { kind: "default", channel: "yahoo", title: "Yahoo", description: "Connect a Yahoo email address with an app password." },
  { kind: "default", channel: "other-email", title: "Other Email", description: "Connect any email address through IMAP and SMTP." },
  { kind: "locked", channel: "custom-channel", title: "Custom Channel", description: "Connect any messaging platform through our API.", plan: "Advanced plan" },
];

function ChannelCard({ item, className }: { item: Channel; className?: string }) {
  const card = { title: item.title, description: item.description, mark: { channel: item.channel }, className };
  if (item.kind === "locked") {
    return <SetupCard {...card} variant="locked" plan={item.plan} secondaryAction={{ label: "See plans", onClick: noop }} />;
  }
  if (item.kind === "recommended") {
    return <SetupCard {...card} variant="recommended" reason={item.reason} primaryAction={{ label: "Connect", onClick: noop }} />;
  }
  return <SetupCard {...card} tag={item.tag} secondaryAction={{ label: "Connect", onClick: noop }} />;
}

/** The catalog: one recommended card with the only primary button, the other channels equal, one plan-locked. */
function ChannelGridDemo() {
  return (
    <section aria-labelledby="channel-grid-title" className="flex flex-col gap-5 bg-bg-canvas p-8">
      <div className="flex flex-col gap-1">
        <h2 id="channel-grid-title" className="text-title font-semibold text-text-strong">
          Pick your first channel
        </h2>
        <p className="text-body text-text-secondary">You can add more channels later.</p>
      </div>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {CHANNELS.map((item) => (
          <li key={item.channel} className="flex">
            <ChannelCard item={item} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The channel catalog. 1 column on phones, 2 on tablets, 3 on desktop, 4 on wide screens. Footers line up in each row. */
export const ChannelGrid: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <ChannelGridDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(CHANNELS.length);
    await expect(canvas.getAllByRole("button", { name: /^See plans\b/ })).toHaveLength(1);
    await expect(canvas.getAllByRole("button", { name: /^Connect\b/ })).toHaveLength(CHANNELS.length - 1);
  },
};

type TestState = "waiting" | "received" | "problem";

/** The props for each state of the live task. received carries the evidence, which the types require. */
const TEST_STATES = {
  waiting: {
    status: "waiting",
    statusText: "Waiting for your message…",
    primaryAction: { label: "Open the test page", onClick: noop },
    secondaryAction: { label: "Copy link", onClick: noop },
  },
  received: { status: "received", ...RECEIVED, primaryAction: { label: "Open the chat", onClick: noop } },
  problem: { status: "problem", ...UNDER_REVIEW, secondaryAction: { label: "Chat with our team", onClick: noop } },
} as const satisfies Record<TestState, Partial<SetupCardProps>>;

/** The live task: it waits, then the message arrives. The prototype controls under the card play the events. */
function TestMessageDemo() {
  const [state, setState] = useState<TestState>("waiting");
  const parts = TEST_STATES[state];
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <SetupCard key={state} {...TEST_TASK} {...parts} />
      <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
        <span className="text-caption text-text-secondary">Prototype controls</span>
        <Button size="sm" onClick={() => setState("received")} disabled={state === "received"}>
          Simulate message
        </Button>
        <Button size="sm" onClick={() => setState("problem")} disabled={state === "problem"}>
          Simulate account review
        </Button>
        <Button size="sm" onClick={() => setState("waiting")} disabled={state === "waiting"}>
          Reset
        </Button>
      </div>
    </div>
  );
}

/** Waiting, then received when the message arrives. The status region announces each change. */
export const TestMessage: Story = {
  render: () => <TestMessageDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Waiting for your message");
    await userEvent.click(canvas.getByRole("button", { name: "Simulate message" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Verified. Your test message arrived.");
    await expect(canvas.getByText("Hi, do you deliver to Nasr City?")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: /^Open the chat\b/ })).toBeInTheDocument();
  },
};

/** Every variant, tag, status and the selected choice in the current theme. */
function StateList() {
  return (
    <div className="flex flex-col gap-6 pt-2">
      <div className="grid grid-cols-1 gap-x-3 gap-y-6 sm:grid-cols-3">
        <SetupCard {...WEBSITE_CHAT} variant="recommended" reason={RECOMMENDED_REASON} primaryAction={{ label: "Connect", onClick: noop }} />
        <SetupCard
          title="WhatsApp Business Platform (API)"
          description="Use the official WhatsApp API to message customers at scale."
          mark={{ channel: "whatsapp-cloud" }}
          tag="popular"
          secondaryAction={{ label: "Connect", onClick: noop }}
        />
        <SetupCard
          variant="locked"
          title="Custom Channel"
          description="Connect any messaging platform through our API."
          mark={{ channel: "custom-channel" }}
          plan="Advanced plan"
          secondaryAction={{ label: "See plans", onClick: noop }}
        />
        <SetupCard
          title="TikTok"
          description="Reply to direct messages sent to your TikTok business account."
          mark={{ channel: "tiktok" }}
          tag="beta"
          secondaryAction={{ label: "Connect", onClick: noop }}
        />
        <SetupCard
          title="Microsoft 365 and Outlook"
          description="Connect a Microsoft 365 or Outlook email address."
          mark={{ channel: "outlook" }}
          tag="new"
          secondaryAction={{ label: "Connect", onClick: noop }}
        />
        <SetupCard
          title="Not used on WhatsApp yet"
          description="A new number. There are no chats to move."
          mark={{ icon: "add" }}
          selected
          secondaryAction={{ label: "Use a new number", onClick: noop }}
        />
      </div>
      <SetupCard {...TEST_TASK} {...TEST_STATES.waiting} />
      <SetupCard {...TEST_TASK} {...TEST_STATES.received} />
      <SetupCard {...TEST_TASK} {...TEST_STATES.problem} />
    </div>
  );
}

/** Every variant, tag and status in the current theme. */
export const AllStates: Story = {
  render: () => (
    <div className="max-w-4xl">
      <StateList />
    </div>
  ),
};

/** The same set in the dark theme, the default, and in the light theme. The wash is the same 8% tint on both. */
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
