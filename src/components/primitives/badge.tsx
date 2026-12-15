import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/primitives/icon";

/**
 * Meaning of the badge. Pick it by what the word says, not by the colour you want.
 * - neutral: a plain fact, such as Optional or Inactive. The default.
 * - info: something to know, such as New.
 * - success: a good result, such as Live.
 * - warning: needs a look soon, such as Expires soon.
 * - danger: something failed, such as Disconnected.
 * - ai: a feature that AI runs, such as AI Agent.
 */
export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "ai";

/** Fill per tone. Text stays a text token, so every tone passes 4.5:1 in both themes. The icon carries the tone colour. */
const TONE_CLASSES: Record<BadgeTone, { box: string; icon: string }> = {
  neutral: { box: "bg-bg-raised text-text-secondary", icon: "text-icon-secondary" },
  info: { box: "bg-info-bg text-text-primary", icon: "text-info" },
  success: { box: "bg-success-bg text-text-primary", icon: "text-success" },
  warning: { box: "bg-warning-bg text-text-primary", icon: "text-warning" },
  danger: { box: "bg-danger-bg text-text-primary", icon: "text-danger" },
  ai: { box: "bg-ai-bg text-text-primary", icon: "text-ai" },
};

export type BadgeProps = {
  /** Defaults to neutral. */
  tone?: BadgeTone;
  /** One or two words. The badge never wraps. */
  children: string;
  /** An icon before the word. */
  icon?: IconName;
  /** Placement only: margin, position, grid or flex placement. */
  className?: string;
};

/**
 * A short label for the status or kind of a thing, such as Optional or Live. 24px tall, 8px radius, never a pill.
 *
 * @import import { Badge } from "@/components/primitives/badge";
 */
export function Badge({ tone = "neutral", children, icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-caption font-semibold whitespace-nowrap",
        TONE_CLASSES[tone].box,
        className,
      )}
    >
      {icon && <Icon name={icon} weight="strong" className={TONE_CLASSES[tone].icon} />}
      {children}
    </span>
  );
}
