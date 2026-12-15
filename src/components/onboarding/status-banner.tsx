import { useId } from "react";
import { cn } from "@/lib/cn";
import { Button, type ButtonVariant } from "@/components/primitives/button";
import { Icon, type IconName } from "@/components/primitives/icon";
import { Spinner } from "@/components/primitives/spinner";

/**
 * What the message is about. Each tone has its own icon, so colour is never the only signal.
 * - info: something to know. No action is needed.
 * - success: a step worked, such as a connected channel.
 * - warning: something needs attention soon, but work can go on.
 * - danger: something failed and needs a fix.
 */
export type StatusBannerTone = "info" | "success" | "warning" | "danger";

/**
 * Where the banner sits.
 * - inline: a block inside page content, with rounded corners and a border.
 * - page: the full-width bar at the top of the app, with square corners.
 */
export type StatusBannerLayout = "inline" | "page";

export type StatusBannerAction = {
  /** Say what happens: "Request a new code", not "OK". */
  label: string;
  onClick: () => void;
};

/**
 * Only danger interrupts a screen reader. The other tones wait until it is free.
 * The word is read before the title, so screen reader users get the tone that the icon shows.
 */
const TONES: Record<StatusBannerTone, { icon: IconName; iconColor: string; background: string; role: "status" | "alert"; word: string }> = {
  info: { icon: "info-circle", iconColor: "text-info", background: "bg-info-bg", role: "status", word: "Information" },
  success: { icon: "tick-circle", iconColor: "text-success", background: "bg-success-bg", role: "status", word: "Success" },
  warning: { icon: "warning-2", iconColor: "text-warning", background: "bg-warning-bg", role: "status", word: "Warning" },
  danger: { icon: "close-circle", iconColor: "text-danger", background: "bg-danger-bg", role: "alert", word: "Error" },
};

/**
 * Per layout: the box, the icon row (one title line tall, so the icon centres on the first line),
 * the text column, the title and description, and the variants of the two actions.
 */
const LAYOUTS: Record<
  StatusBannerLayout,
  { box: string; icon: string; body: string; text: string; actions?: string; dismiss?: string; main: ButtonVariant; second: ButtonVariant }
> = {
  inline: {
    box: "items-start gap-3 rounded-md border border-border-subtle px-4 py-3",
    icon: "h-5.5",
    body: "flex-col",
    text: "flex flex-col gap-0.5",
    actions: "mt-3",
    dismiss: "-my-0.75 -me-2",
    main: "secondary",
    second: "ghost",
  },
  page: {
    box: "min-h-13 w-full items-start gap-3 p-3",
    icon: "h-7",
    body: "flex-wrap items-center justify-between gap-x-4 gap-y-2",
    text: "flex flex-wrap items-baseline gap-x-2 py-0.75",
    main: "primary",
    second: "secondary",
  },
};

type CommonProps = {
  /** Defaults to inline. */
  layout?: StatusBannerLayout;
  /** Required, so a banner can never show up blank. One short sentence that names the cause. */
  title: string;
  /** More detail under the title, or after it in the page layout. */
  description?: string;
  /** The main action. Primary in the page layout. Secondary inline, because the page already has its own primary. */
  action?: StatusBannerAction;
  /** A second action, one step quieter: secondary in the page layout, ghost inline. It sits before the main action. */
  secondaryAction?: StatusBannerAction;
  /** Shows a spinner in place of the tone icon, for work that is running, such as "Checking connection". */
  loading?: boolean;
  /** Placement only: margin, width, position, grid or flex placement. */
  className?: string;
};

type DismissibleTone = {
  /** Defaults to info. */
  tone?: "info" | "success";
  /** Shows a close button. The banner does not hide itself: the parent removes it. */
  onDismiss?: () => void;
};

type PersistentTone = {
  /** Warning and danger stay until the problem is fixed, so they cannot be dismissed. */
  tone: "warning" | "danger";
  onDismiss?: never;
};

export type StatusBannerProps = CommonProps & (DismissibleTone | PersistentTone);

/**
 * A short message about the current page or step, with an optional action.
 *
 * @import import { StatusBanner } from "@/components/onboarding/status-banner";
 */
export function StatusBanner({
  tone = "info",
  layout = "inline",
  title,
  description,
  action,
  secondaryAction,
  onDismiss,
  loading = false,
  className,
}: StatusBannerProps) {
  const titleId = useId();
  const toneParts = TONES[tone];
  const parts = LAYOUTS[layout];

  return (
    <div className={cn("flex text-text-primary", toneParts.background, parts.box, className)}>
      <span className={cn("flex shrink-0 items-center", parts.icon, toneParts.iconColor)}>
        {loading ? <Spinner size="sm" /> : <Icon name={toneParts.icon} variant="bold" size="sm" />}
      </span>
      <div className={cn("flex min-w-0 flex-1", parts.body)}>
        {/* The live region holds only the message, so an announcement never reads the button labels. */}
        <p role={toneParts.role} className={parts.text}>
          <span className="sr-only">{`${toneParts.word}: `}</span>
          <span id={titleId} className="text-reading font-semibold text-pretty text-text-strong">
            {title}
          </span>
          {description && <span className="text-body text-pretty">{description}</span>}
        </p>
        {(action || secondaryAction) && (
          <div className={cn("flex min-w-0 flex-wrap items-center gap-2", parts.actions)}>
            {secondaryAction && <ActionButton action={secondaryAction} variant={parts.second} />}
            {action && <ActionButton action={action} variant={parts.main} />}
          </div>
        )}
      </div>
      {onDismiss && (
        <Button
          variant="ghost"
          size="sm"
          iconOnly="close"
          aria-label="Dismiss"
          aria-describedby={titleId}
          onClick={onDismiss}
          className={parts.dismiss}
        />
      )}
    </div>
  );
}

function ActionButton({ action, variant }: { action: StatusBannerAction; variant: ButtonVariant }) {
  return (
    <Button size="sm" variant={variant} onClick={action.onClick}>
      {action.label}
    </Button>
  );
}
