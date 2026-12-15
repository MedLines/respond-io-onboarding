import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { PlainLink, TextLink } from "@/components/primitives/text-link";
import { cn } from "@/lib/cn";

/**
 * A link inside a sentence or under a card. It navigates. It never runs an action.
 * Not for: an action, or a link that should look like a button. Use Button with `href`.
 */
const meta = {
  title: "Primitives/TextLink",
  component: TextLink,
  args: { href: "/channels", children: "See all channels", tone: "link" },
  argTypes: {
    tone: { control: "inline-radio", options: ["link", "quiet"] },
  },
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Blue and underlined, the default. For a link the user may want, such as "Edit answers". */
export const Default: Story = { args: { children: "Edit answers" } };

/** Secondary text, underlined. For a way out that should not compete with the task. */
export const Quiet: Story = { args: { tone: "quiet" } };

/** Inside running text. The link keeps the sentence's size and line height. */
export const InSentence: Story = {
  render: (args) => (
    <p className="max-w-96 text-body text-text-secondary">
      We will start you with Website Chat. <TextLink {...args}>Pick another channel</TextLink> if your customers are somewhere else.
    </p>
  ),
};

/** The pointer is over the link. The underline darkens. */
export const Hover: Story = { parameters: { pseudo: { hover: true } } };

/** Reached with the keyboard. The ring uses the focus border token. */
export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link")).toHaveFocus();
  },
};

/** PlainLink: the same look for a page outside the Next.js app, such as the static Storybook. */
export const Plain: Story = {
  render: () => (
    <PlainLink href="https://respond-io-onboarding.vercel.app/storybook/" tone="quiet">
      Open Storybook
    </PlainLink>
  ),
};

/** Both tones on the page background and on a surface. */
export const Themes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["bg-bg-canvas", "bg-bg-surface"] as const).map((bg) => (
        <div key={bg} className={cn("flex gap-4 rounded-md border border-border-subtle p-4", bg)}>
          <TextLink href="/home">Edit answers</TextLink>
          <TextLink href="/channels" tone="quiet">See all channels</TextLink>
        </div>
      ))}
    </div>
  ),
};
