/**
 * Foundations: every token in src/tokens/tokens.css, drawn with the class a screen uses. One story per group:
 * colour, type, spacing, radius and sizes, and motion. Switch the theme in the toolbar to see the light values.
 */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Class names are written out in full, so Tailwind generates each one. */
const COLOUR_GROUPS: { name: string; note: string; swatches: { cls: string; label: string }[] }[] = [
  {
    name: "Surfaces",
    note: "Canvas is the page. Surface holds panels. Raised holds cards and fields.",
    swatches: [
      { cls: "bg-bg-canvas", label: "bg-canvas" },
      { cls: "bg-bg-surface", label: "bg-surface" },
      { cls: "bg-bg-raised", label: "bg-raised" },
      { cls: "bg-bg-raised-hover", label: "bg-raised-hover" },
      { cls: "bg-bg-selected", label: "bg-selected" },
      { cls: "bg-bg-tint", label: "bg-tint" },
      { cls: "bg-bg-overlay", label: "bg-overlay" },
    ],
  },
  {
    name: "Text and icons",
    note: "Muted and disabled are below 4.5:1, so never for text people must read.",
    swatches: [
      { cls: "bg-text-strong", label: "text-strong" },
      { cls: "bg-text-primary", label: "text-primary" },
      { cls: "bg-text-secondary", label: "text-secondary" },
      { cls: "bg-text-muted", label: "text-muted" },
      { cls: "bg-text-disabled", label: "text-disabled" },
      { cls: "bg-text-link", label: "text-link" },
      { cls: "bg-icon-secondary", label: "icon-secondary" },
    ],
  },
  {
    name: "Borders",
    note: "Subtle divides. Strong outlines fields. Focus is the keyboard ring.",
    swatches: [
      { cls: "bg-border-subtle", label: "border-subtle" },
      { cls: "bg-border-strong", label: "border-strong" },
      { cls: "bg-border-focus", label: "border-focus" },
    ],
  },
  {
    name: "Actions",
    note: "Button fills, by variant and state.",
    swatches: [
      { cls: "bg-action-primary", label: "action-primary" },
      { cls: "bg-action-primary-hover", label: "action-primary-hover" },
      { cls: "bg-action-primary-pressed", label: "action-primary-pressed" },
      { cls: "bg-action-secondary", label: "action-secondary" },
      { cls: "bg-action-ghost-hover", label: "action-ghost-hover" },
      { cls: "bg-action-danger", label: "action-danger" },
      { cls: "bg-action-disabled", label: "action-disabled" },
    ],
  },
  {
    name: "Status",
    note: "Each status has a mark colour and a soft background.",
    swatches: [
      { cls: "bg-success", label: "success" },
      { cls: "bg-success-bg", label: "success-bg" },
      { cls: "bg-info", label: "info" },
      { cls: "bg-info-bg", label: "info-bg" },
      { cls: "bg-warning", label: "warning" },
      { cls: "bg-warning-bg", label: "warning-bg" },
      { cls: "bg-danger", label: "danger" },
      { cls: "bg-danger-bg", label: "danger-bg" },
    ],
  },
  {
    name: "AI",
    note: "respond.io's violet, only for AI features: the AI Agent button, its tiles and its reply bubble.",
    swatches: [
      { cls: "bg-ai", label: "ai" },
      { cls: "bg-ai-bg", label: "ai-bg" },
      { cls: "bg-ai-fill", label: "ai-fill" },
      { cls: "bg-ai-tile", label: "ai-tile" },
      { cls: "bg-ai-icon", label: "ai-icon" },
    ],
  },
  {
    name: "Inbox",
    note: "The outgoing message bubble and the contact avatars.",
    swatches: [
      { cls: "bg-bg-message-outgoing", label: "bg-message-outgoing" },
      { cls: "bg-avatar-lime", label: "avatar-lime" },
      { cls: "bg-avatar-violet", label: "avatar-violet" },
      { cls: "bg-avatar-red", label: "avatar-red" },
    ],
  },
];

const TYPE = [
  { cls: "text-display font-semibold", name: "display", value: "32 / 38, semibold", use: "Docs pages only, never in the app" },
  { cls: "text-title font-semibold", name: "title", value: "20 / 24, semibold", use: "Page titles" },
  { cls: "text-large font-semibold", name: "large", value: "16 / 20, semibold", use: "Card and section titles" },
  { cls: "text-reading", name: "reading", value: "14 / 22", use: "Message bubbles" },
  { cls: "text-body", name: "body", value: "14 / 20", use: "Running text and descriptions" },
  { cls: "text-label font-medium", name: "label", value: "14 / 16, medium", use: "Buttons, field labels, step titles" },
  { cls: "text-caption", name: "caption", value: "12 / 16", use: "Times, sources, hints" },
];

/** The spacing steps from docs/components.md, on the 4px base (--spacing). */
const SPACING = [
  { step: "1", px: 4, bar: "w-1", use: "Inside a control" },
  { step: "1.5", px: 6, bar: "w-1.5", use: "Compact rows only" },
  { step: "2", px: 8, bar: "w-2", use: "Between related items" },
  { step: "2.5", px: 10, bar: "w-2.5", use: "Compact rows only" },
  { step: "3", px: 12, bar: "w-3", use: "Between rows of a group" },
  { step: "4", px: 16, bar: "w-4", use: "Panel padding, between groups" },
  { step: "6", px: 24, bar: "w-6", use: "Card padding" },
  { step: "8", px: 32, bar: "w-8", use: "Between page sections" },
];

const RADII = [
  { cls: "rounded-sm", name: "radius-sm", value: "4px", use: "Small marks, tags" },
  { cls: "rounded-md", name: "radius-md", value: "8px", use: "Cards, fields, buttons, bubbles" },
  { cls: "rounded-pill", name: "radius-pill", value: "9999px", use: "Chips, the Prototype pill" },
  { cls: "rounded-round", name: "radius-round", value: "50%", use: "Avatars, status marks" },
];

const SIZES = [
  { cls: "h-(--control-height-sm)", name: "control-height-sm", value: "28px" },
  { cls: "h-(--control-height-md)", name: "control-height-md", value: "32px" },
  { cls: "h-(--control-height-lg)", name: "control-height-lg", value: "36px" },
];

const MOTION = [
  { name: "ease-swap", value: "cubic-bezier(0.2, 0, 0, 1)", use: "Icon and label cross-fades, 300ms" },
  { name: "ease-drawer-height", value: "cubic-bezier(0.25, 1, 0.5, 1)", use: "Step bodies opening by height, 250ms. Effect lines, 200ms." },
  { name: "press", value: "scale 0.96, 150ms ease-out", use: "Every enabled button" },
  { name: "reduced motion", value: "opacity only", use: "Movement, scale and confetti are removed. Fades stay." },
];

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-large font-semibold text-text-strong">{title}</h2>
        <p className="text-body text-text-secondary">{note}</p>
      </div>
      {children}
    </section>
  );
}

function Colours() {
  return (
    <div className="flex flex-col gap-8">
      {COLOUR_GROUPS.map((group) => (
        <Section key={group.name} title={group.name} note={group.note}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {group.swatches.map((swatch) => (
              <li key={swatch.label} className="flex flex-col gap-1.5">
                <span aria-hidden className={cn("h-12 rounded-md border border-border-subtle", swatch.cls)} />
                <code className="text-caption text-text-primary">{swatch.label}</code>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </div>
  );
}

function Type() {
  return (
    <Section title="Type" note="Inter. Six sizes, each with its own line height. Size and line height in px.">
      <ul className="flex flex-col divide-y divide-border-subtle rounded-md border border-border-subtle">
        {TYPE.map((row) => (
          <li key={row.name} className="grid grid-cols-1 gap-1 p-4 sm:grid-cols-3 sm:items-baseline sm:gap-4">
            <span className={cn("text-text-strong", row.cls)}>Reply to your first customer</span>
            <code className="text-caption text-text-primary">
              text-{row.name}, {row.value}
            </code>
            <span className="text-caption text-text-secondary">{row.use}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Spacing() {
  return (
    <Section title="Spacing" note="One 4px base, --spacing. Every padding, margin, gap and size class is a multiple of it. One-off values fail the lint.">
      <ul className="flex flex-col gap-2">
        {SPACING.map((row) => (
          <li key={row.step} className="flex items-center gap-4">
            <code className="w-10 text-caption text-text-primary">{row.step}</code>
            <span className="flex w-24 items-center gap-2">
              <span aria-hidden className={cn("h-4 rounded-sm bg-action-primary", row.bar)} />
              <span className="text-caption text-text-secondary tabular-nums">{row.px}px</span>
            </span>
            <span className="text-caption text-text-secondary">{row.use}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function RadiusAndSizes() {
  return (
    <div className="flex flex-col gap-8">
      <Section title="Radius" note="Four radii. Nested surfaces add the padding to the outer radius.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {RADII.map((row) => (
            <li key={row.name} className="flex flex-col gap-1.5">
              <span aria-hidden className={cn("size-16 border border-border-strong bg-bg-raised", row.cls)} />
              <code className="text-caption text-text-primary">
                {row.name}, {row.value}
              </code>
              <span className="text-caption text-text-secondary">{row.use}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Control heights" note="Buttons, fields and chips share three heights, so a row of controls lines up.">
        <ul className="flex flex-wrap items-end gap-6">
          {SIZES.map((row) => (
            <li key={row.name} className="flex flex-col gap-1.5">
              <span aria-hidden className={cn("w-16 rounded-md bg-action-secondary", row.cls)} />
              <code className="text-caption text-text-primary">
                {row.name}, {row.value}
              </code>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function Motion() {
  return (
    <Section title="Motion" note="Curves and rules from tokens.css. Every animation has a reduced-motion version.">
      <ul className="flex flex-col divide-y divide-border-subtle rounded-md border border-border-subtle">
        {MOTION.map((row) => (
          <li key={row.name} className="grid grid-cols-1 gap-1 p-4 sm:grid-cols-3 sm:gap-4">
            <code className="text-caption text-text-strong">{row.name}</code>
            <code className="text-caption text-text-primary">{row.value}</code>
            <span className="text-caption text-text-secondary">{row.use}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const meta = { title: "Foundations/Tokens", tags: ["!autodocs"], parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Colour: Story = { render: () => <Colours /> };
export const Typography: Story = { render: () => <Type /> };
export const SpacingScale: Story = { name: "Spacing", render: () => <Spacing /> };
export const Radius: Story = { name: "Radius and sizes", render: () => <RadiusAndSizes /> };
export const MotionTokens: Story = { name: "Motion", render: () => <Motion /> };
