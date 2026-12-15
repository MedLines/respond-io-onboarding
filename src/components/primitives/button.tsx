import Link from "next/link";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "@/components/primitives/icon";
import { Spinner } from "@/components/primitives/spinner";

/**
 * Visual role. Pick it by what the action does, not by how loud it should look.
 * - primary: the main action of a surface. One per surface.
 * - secondary: every other action. The default.
 * - ghost: a quiet action inside a surface that already frames it, such as a toolbar or a card footer.
 * - danger: the confirm action of a destructive step, such as Disconnect channel.
 * - ai: the action that turns on an AI Agent, in respond.io's violet. Use it with iconStart="ai-agent", once per surface, in place of primary.
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "ai";

/** Heights from the control tokens: sm 28px, md 32px, lg 36px. */
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md border text-label font-medium select-none touch-manipulation " +
  "transition ease-out before:absolute outline-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:cursor-not-allowed aria-busy:cursor-wait";

/** The press: a small scale-down, skipped with reduced motion, when disabled and while loading. Icon-only squares scale more, so the change shows. */
const PRESS = { text: "motion-safe:not-disabled:not-aria-busy:active:scale-96", square: "motion-safe:not-disabled:not-aria-busy:active:scale-93" };

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-action-primary text-text-on-action hover:bg-action-primary-hover active:bg-action-primary-pressed " +
    "disabled:bg-action-disabled disabled:text-text-disabled",
  secondary:
    "border-border-subtle bg-action-secondary text-text-primary hover:bg-action-ghost-hover active:bg-action-ghost-pressed " +
    "disabled:border-border-subtle disabled:bg-transparent disabled:text-text-disabled",
  ghost:
    "border-transparent bg-transparent text-text-primary hover:bg-action-ghost-hover active:bg-action-ghost-pressed " +
    "disabled:bg-transparent disabled:text-text-disabled",
  danger:
    "border-transparent bg-action-danger text-text-on-action hover:bg-action-danger-hover active:bg-action-danger-pressed " +
    "disabled:bg-action-disabled disabled:text-text-disabled",
  ai:
    "border-transparent bg-ai-fill text-text-on-ai hover:bg-ai-fill-hover active:bg-ai-fill-pressed " +
    "disabled:bg-action-disabled disabled:text-text-disabled",
};

/**
 * Per size: the text button height, the icon-only square, the hit area and the icon size.
 * The hit area is a pseudo-element: at least 32px tall with a mouse and exactly 44px with touch.
 * At 44px, two buttons 8px apart share only the gap, so a tap on one never reaches the other.
 */
const SIZE_CLASSES: Record<ButtonSize, { text: string; square: string; hitText: string; hitSquare: string; icon: IconSize }> = {
  sm: {
    text: "h-(--control-height-sm)",
    square: "size-(--control-height-sm)",
    hitText: "before:inset-x-0 before:-inset-y-1 pointer-coarse:before:-inset-y-2",
    hitSquare: "before:-inset-1 pointer-coarse:before:-inset-2",
    icon: "xs",
  },
  md: {
    text: "h-(--control-height-md)",
    square: "size-(--control-height-md)",
    hitText: "before:inset-0 pointer-coarse:before:-inset-y-1.5",
    hitSquare: "before:inset-0 pointer-coarse:before:-inset-1.5",
    icon: "xs",
  },
  lg: {
    text: "h-(--control-height-lg)",
    square: "size-(--control-height-lg)",
    hitText: "before:inset-0 pointer-coarse:before:-inset-y-1",
    hitSquare: "before:inset-0 pointer-coarse:before:-inset-1",
    icon: "sm",
  },
};

/** Text buttons pad 14px, and 12px on a side that holds an icon, so the icon and the label look evenly inset. */
function textPadding(iconStart?: IconName, iconEnd?: IconName) {
  return cn(iconStart ? "ps-3" : "ps-3.5", iconEnd ? "pe-3" : "pe-3.5");
}

type StyleProps = {
  /** Defaults to secondary. */
  variant?: ButtonVariant;
  /** Defaults to md (32px). */
  size?: ButtonSize;
  /** Placement only: margin, width, position, grid or flex placement. */
  className?: string;
};

type TextContent = {
  /** The label. Say what happens: "Connect channel", not "OK". */
  children: ReactNode;
  iconStart?: IconName;
  iconEnd?: IconName;
  iconOnly?: never;
  "aria-label"?: string;
};

type IconOnlyContent = {
  /** The only thing the button shows. Use it only when the icon alone makes the action clear. */
  iconOnly: IconName;
  /** Required: names the action for screen readers. */
  "aria-label": string;
  children?: never;
  iconStart?: never;
  iconEnd?: never;
};

type NativeButton = Omit<ComponentProps<"button">, "type" | "children" | "className" | "aria-label" | "aria-busy"> & {
  /** Defaults to button. */
  type?: "button" | "submit";
  /** Shows a spinner, keeps the width, sets aria-busy and ignores clicks. */
  loading?: boolean;
  href?: never;
};

type NativeLink = Omit<ComponentProps<"a">, "href" | "children" | "className" | "aria-label"> & {
  /** Renders a link with the same look. Links cannot be loading or disabled. */
  href: string;
  /** View transition types for the navigation, such as ["back"] for a link that goes back. */
  transitionTypes?: string[];
  type?: never;
  loading?: never;
  disabled?: never;
};

export type ButtonProps = StyleProps & (TextContent | IconOnlyContent) & (NativeButton | NativeLink);

function blockClick(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

/**
 * The control for every action and for links that look like actions. Pick the variant by role, one primary per surface.
 *
 * @import import { Button } from "@/components/primitives/button";
 */
export function Button(props: ButtonProps) {
  const { variant = "secondary", size = "md", className, children, iconStart, iconEnd, iconOnly, ...rest } = props;
  const sizes = SIZE_CLASSES[size];
  const shape = iconOnly
    ? cn(sizes.square, sizes.hitSquare, PRESS.square)
    : cn(sizes.text, sizes.hitText, PRESS.text, textPadding(iconStart, iconEnd));
  const classes = cn(BASE, VARIANT_CLASSES[variant], shape, className);

  if (rest.href !== undefined) {
    const { href, ...anchor } = rest;
    return (
      <Link href={href} className={classes} {...anchor}>
        <span className="inline-flex items-center gap-2">
          {renderContent({ iconOnly, iconStart, iconEnd, children, iconSize: sizes.icon })}
        </span>
      </Link>
    );
  }

  const { type = "button", loading = false, onClick, ...native } = rest;
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? blockClick : onClick}
      className={classes}
      {...native}
    >
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>
        {renderContent({ iconOnly, iconStart, iconEnd, children, iconSize: sizes.icon })}
      </span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner size={sizes.icon} />
        </span>
      )}
    </button>
  );
}

type ContentParts = { iconOnly?: IconName; iconStart?: IconName; iconEnd?: IconName; children?: ReactNode; iconSize: IconSize };

function renderContent({ iconOnly, iconStart, iconEnd, children, iconSize }: ContentParts) {
  if (iconOnly) return <Icon name={iconOnly} size={iconSize} weight="strong" />;
  return (
    <>
      {iconStart && <Icon name={iconStart} size={iconSize} weight="strong" />}
      {children}
      {iconEnd && <Icon name={iconEnd} size={iconSize} weight="strong" />}
    </>
  );
}
