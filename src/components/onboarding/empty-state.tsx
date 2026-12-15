import { cn } from "@/lib/cn";
import { Button, type ButtonSize } from "@/components/primitives/button";
import { Icon, type IconName } from "@/components/primitives/icon";

/**
 * How much room the empty state fills.
 * - page: the main area of a page, such as an empty Inbox.
 * - panel: a column or card inside a page, such as an empty contact list.
 */
export type EmptyStateSize = "page" | "panel";

export type EmptyStateAction = {
  /** Say what happens: "Send a test message", not "Start". */
  label: string;
  onClick: () => void;
  /** Shows a spinner on the button while the action runs. */
  loading?: boolean;
};

const SIZES: Record<EmptyStateSize, { box: string; title: string; button: ButtonSize; heading: "h2" | "h3" }> = {
  page: { box: "px-6 py-12", title: "text-title", button: "md", heading: "h2" },
  panel: { box: "p-6", title: "text-large", button: "sm", heading: "h3" },
};

export type EmptyStateProps = {
  /** A plain picture of what will fill the space, such as "inbox". */
  icon: IconName;
  /** Required. Say what is empty: "No messages yet". */
  title: string;
  /** Required. Say why it is empty and what fills it. */
  description: string;
  /** The next step that fills the space. */
  primaryAction?: EmptyStateAction;
  /** Another way forward, such as a link to settings. */
  secondaryAction?: EmptyStateAction;
  /** Defaults to page. Page uses an h2 title, panel an h3. */
  size?: EmptyStateSize;
  /** Placement only: margin, width, position, grid or flex placement. */
  className?: string;
};

/**
 * What a page or panel shows when it has no content yet, and the next step to fill it.
 *
 * @import import { EmptyState } from "@/components/onboarding/empty-state";
 */
export function EmptyState({ icon, title, description, primaryAction, secondaryAction, size = "page", className }: EmptyStateProps) {
  const sizes = SIZES[size];
  const Heading = sizes.heading;

  return (
    <div className={cn("flex flex-col items-center gap-4 text-center", sizes.box, className)}>
      <span className="flex size-12 items-center justify-center rounded-md bg-bg-raised text-icon-secondary">
        <Icon name={icon} size="xl" />
      </span>
      <div className="flex max-w-90 flex-col gap-2.5">
        <Heading className={cn("font-semibold text-text-primary text-balance", sizes.title)}>{title}</Heading>
        <p className="text-body text-text-secondary text-pretty">{description}</p>
      </div>
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {primaryAction && (
            <Button variant="primary" size={sizes.button} loading={primaryAction.loading} onClick={primaryAction.onClick}>
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button size={sizes.button} loading={secondaryAction.loading} onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
