import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Icon, ICON_NAMES, type IconSize } from "@/components/primitives/icon";

const SIZES: IconSize[] = ["xs", "sm", "md", "lg", "xl"];

/**
 * One icon from the closed set, drawn from Iconsax like respond.io's app. Outline by default, bold for the active or selected item.
 * Hidden from screen readers unless it has a label. Not for: a status on its own. Pair a status icon with text.
 */
const meta = {
  title: "Primitives/Icon",
  component: Icon,
  args: { name: "plug", size: "xs" },
  argTypes: {
    name: { control: "select", options: ICON_NAMES },
    size: { control: "inline-radio", options: SIZES },
    variant: { control: "inline-radio", options: ["linear", "bold"] },
    weight: { control: "inline-radio", options: ["regular", "strong"] },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One icon at xs, 16px, the size next to 14px text. */
export const Default: Story = {};

/** Every icon in the set with its name, linear then bold. */
export const AllIcons: Story = {
  render: () => (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {ICON_NAMES.map((name) => (
        <li key={name} className="flex items-center gap-3 rounded-md border border-border-subtle bg-bg-surface p-3 text-label">
          <Icon name={name} size="md" />
          <Icon name={name} size="md" variant="bold" />
          <span className="min-w-0 truncate text-text-secondary">{name}</span>
        </li>
      ))}
    </ul>
  ),
};

/** Linear is the default. Bold marks the active or selected item, as in respond.io's navigation. */
export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-6 text-label text-text-secondary">
      <span className="flex items-center gap-2">
        <Icon name="direct-inbox" size="lg" />
        Linear, not selected
      </span>
      <span className="flex items-center gap-2 text-info">
        <Icon name="direct-inbox" size="lg" variant="bold" />
        Bold, selected
      </span>
    </div>
  ),
};

/** Regular keeps Iconsax's own stroke, next to 400 weight text. Strong is heavier, next to 500 or 600 weight text. */
export const Weights: Story = {
  render: () => (
    <div className="flex items-center gap-6 text-label text-text-primary">
      <span className="flex items-center gap-2">
        <Icon name="setting-2" size="md" />
        Regular
      </span>
      <span className="flex items-center gap-2 font-semibold">
        <Icon name="setting-2" size="md" weight="strong" />
        Strong
      </span>
    </div>
  ),
};

/** xs 16px, sm 18px, md 20px, lg 22px, xl 24px. Checklist step markers use lg. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {SIZES.map((size) => (
        <Icon key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** The icon draws in the text colour of its parent or its className. Status marks: info, success, warning, danger, then AI. */
export const Colours: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Icon name="info-circle" variant="bold" className="text-info" />
      <Icon name="tick-circle" variant="bold" className="text-success" />
      <Icon name="warning-2" variant="bold" className="text-warning" />
      <Icon name="close-circle" variant="bold" className="text-danger" />
      <Icon name="ai-agent" className="text-ai" />
    </div>
  ),
};

/** With a label, the icon is an image with a name. Use it only when no text says the same thing. */
export const WithLabel: Story = { args: { name: "lock", label: "Locked" } };
