import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CHANNEL_LABELS, CHANNEL_NAMES, ChannelMark } from "@/components/primitives/channel-mark";

/**
 * A channel's logo: respond.io's own files, loaded from its CDN.
 * Not for: an action or a status. Use Icon.
 */
const meta = {
  title: "Primitives/ChannelMark",
  component: ChannelMark,
  args: { channel: "whatsapp-business", size: "lg", label: "WhatsApp Business App" },
  argTypes: {
    channel: { control: "select", options: CHANNEL_NAMES },
    size: { control: "inline-radio", options: ["md", "lg"] },
  },
} satisfies Meta<typeof ChannelMark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One mark at lg, 48px, the size on a channel card. */
export const Default: Story = {};

/** Every channel, with its name next to it, so each mark is decorative. */
export const AllChannels: Story = {
  render: () => (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {CHANNEL_NAMES.map((channel) => (
        <li key={channel} className="flex items-center gap-3 rounded-md border border-border-subtle bg-bg-surface p-3 text-label text-text-primary">
          <ChannelMark channel={channel} decorative />
          {CHANNEL_LABELS[channel]}
        </li>
      ))}
    </ul>
  ),
};

/** md 32px and lg 48px. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <ChannelMark {...args} size="sm" />
      <ChannelMark {...args} size="md" />
      <ChannelMark {...args} size="lg" />
    </div>
  ),
};

/** The logos on both themes. They are the same files: respond.io draws them on a light or dark card as they are. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-3 bg-bg-canvas p-6">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <div className="flex flex-wrap items-center gap-4">
            {CHANNEL_NAMES.map((channel) => (
              <ChannelMark key={channel} channel={channel} size="lg" label={CHANNEL_LABELS[channel]} />
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};
