import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge, type BadgeTone } from "@/components/primitives/badge";

const TONES: BadgeTone[] = ["neutral", "info", "success", "warning", "danger", "ai"];

/** One example word for each tone. */
const WORDS: Record<BadgeTone, string> = {
  neutral: "Optional",
  info: "New",
  success: "Live",
  warning: "Expires soon",
  danger: "Disconnected",
  ai: "AI Agent",
};

/**
 * A short label for the status or kind of a thing. 24px tall with an 8px radius, never a pill.
 * Not for: an action (use Button) or a message with a sentence in it (use StatusBanner).
 */
const meta = {
  title: "Primitives/Badge",
  component: Badge,
  args: { children: "Optional", tone: "neutral" },
  argTypes: {
    tone: { control: "inline-radio", options: TONES },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Neutral, the default. A plain fact, such as Optional. */
export const Default: Story = {};

/** Something to know, such as New. */
export const Info: Story = { args: { tone: "info", children: "New" } };

/** A good result, such as Live. */
export const Success: Story = { args: { tone: "success", children: "Live" } };

/** Needs a look soon. */
export const Warning: Story = { args: { tone: "warning", children: "Expires soon" } };

/** Something failed. */
export const Danger: Story = { args: { tone: "danger", children: "Disconnected" } };

/** A feature that AI runs. */
export const Ai: Story = { args: { tone: "ai", children: "AI Agent", icon: "ai-agent" } };

/** An icon before the word. */
export const WithIcon: Story = { args: { tone: "success", children: "Live", icon: "tick-circle" } };

/** Every tone, with and without an icon. */
function ToneGrid() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {TONES.map((tone) => (
          <Badge key={tone} tone={tone}>{WORDS[tone]}</Badge>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge icon="lock">Locked</Badge>
        <Badge tone="info" icon="info-circle">New</Badge>
        <Badge tone="success" icon="tick-circle">Live</Badge>
        <Badge tone="warning" icon="warning-2">Expires soon</Badge>
        <Badge tone="danger" icon="close-circle">Disconnected</Badge>
        <Badge tone="ai" icon="ai-agent">AI Agent</Badge>
      </div>
    </div>
  );
}

/** Every tone, with and without an icon. */
export const AllTones: Story = { render: () => <ToneGrid /> };

/** The same set in the dark theme, the default, and in the light theme. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <ToneGrid />
        </section>
      ))}
    </div>
  ),
};
