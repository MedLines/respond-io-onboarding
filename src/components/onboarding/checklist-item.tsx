"use client";

import { Children, useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/primitives/badge";
import { Button } from "@/components/primitives/button";
import { Icon, type IconName, type IconVariant } from "@/components/primitives/icon";

/**
 * Where the step stands.
 * - todo: not started. The default.
 * - in-progress: the step the user is on now.
 * - completed: done. The app checked the result.
 * - error: the step failed. errorMessage says what to do.
 * - locked: not available yet. The description says why.
 */
export type ChecklistStatus = "todo" | "in-progress" | "completed" | "error" | "locked";

/** A button in the open step. loading shows a spinner and blocks clicks. */
export type ChecklistAction = { label: string; onClick: () => void; loading?: boolean };

/** Words for each status. They end the header's accessible name, such as "Connect a channel Completed". All but todo also show on screen. */
const STATUS_LABEL: Record<ChecklistStatus, string> = {
  todo: "Not started",
  "in-progress": "In progress",
  completed: "Completed",
  error: "Failed",
  locked: "Locked",
};

/** errorMessage is required for error. A description is required for locked, to say why. */
type StatusProps =
  | { status?: "todo" | "in-progress" | "completed"; description?: string; errorMessage?: never }
  | { status: "error"; description?: string; errorMessage: string }
  | { status: "locked"; description: string; errorMessage?: never };

/** Controlled with expanded and onExpandedChange, or uncontrolled with defaultExpanded. Closed by default. */
type ExpandProps =
  | { expanded: boolean; onExpandedChange: (expanded: boolean) => void; defaultExpanded?: never }
  | { expanded?: never; onExpandedChange?: (expanded: boolean) => void; defaultExpanded?: boolean };

export type ChecklistItemProps = StatusProps &
  ExpandProps & {
    /** The step, as a short instruction: "Connect a channel". */
    title: string;
    /** Shows an Optional badge next to the title. */
    optional?: boolean;
    /** Compact only. One muted word after the title for a step that is not counted, such as "Tip". */
    tag?: string;
    /**
     * Compact only. tip: an item that does not count toward progress. It always shows the info-circle mark, never the
     * green tick or the current mark, so a done tip never looks like a counted step. The mark takes the primary text colour when it is done.
     */
    kind?: "step" | "tip";
    /** Compact only. The current step is folded while another item is open: its title is a button that calls this to open it. */
    onOpen?: () => void;
    /** Compact only. Shows the body open whatever the status, such as a done tip opened again to watch its video. */
    bodyOpen?: boolean;
    /** Compact only. A short value, such as a time, at the end of a done step's title row. */
    aside?: string;
    /**
     * Card layout, from 768px: one muted line after the title of a step not reached yet, such as "Next, after your
     * reply", so a closed row does not look empty. Hidden while the row is open.
     */
    hint?: string;
    /** The main button in the open step. */
    action?: ChecklistAction;
    /** A second, quieter button next to the main one. */
    secondaryAction?: ChecklistAction;
    /** The body of the open step. */
    children?: ReactNode;
    /**
     * A picture on the right of the open step, as respond.io's rows put an illustration or a video there.
     * From 768px only. Below that it is hidden, so the body must make sense without it.
     */
    media?: ReactNode;
    /**
     * card: a bordered row that opens and closes, respond.io's accordion. The default.
     * compact: a row in a ChecklistGroup, joined to the next by a line. Not expandable: the current step (in progress
     * or error) shows its body and actions inline, the others show their title and description only.
     */
    layout?: "card" | "compact";
    /** Placement only: margin, width, position, grid or flex placement. */
    className?: string;
  };

/**
 * One step in an onboarding checklist: a status mark, a title and, when open, the step's body and actions.
 *
 * @import import { ChecklistItem } from "@/components/onboarding/checklist-item";
 */
export function ChecklistItem(props: ChecklistItemProps) {
  if (props.layout === "compact") return <CompactItem {...props} />;
  return <CardItem {...props} />;
}

/** True when the row has something to open: children, an action or media. */
const hasBody = (props: ChecklistItemProps) => Boolean(props.children || props.action || props.secondaryAction || props.media);

function CardItem(props: ChecklistItemProps) {
  const { title, description, errorMessage, optional = false, hint, className } = props;
  const status = props.status ?? "todo";
  const locked = status === "locked";
  /** A row with nothing inside, such as a done step with no link, does not open: no chevron and no expanded state. */
  const fixed = locked || !hasBody(props);
  const [open, toggle] = useExpanded(props, fixed);
  const id = useId();
  const ids = { panel: `${id}-panel`, description: `${id}-description`, error: `${id}-error` };

  const describedBy = [description && ids.description, errorMessage && ids.error].filter(Boolean).join(" ");
  const announcement = useStatusAnnouncement(title, status, errorMessage);

  return (
    <div data-status={status} className={cn("rounded-md border border-border-subtle bg-bg-raised", className)}>
      <button
        type="button"
        aria-describedby={describedBy || undefined}
        aria-expanded={fixed ? undefined : open}
        aria-controls={fixed ? undefined : ids.panel}
        disabled={locked}
        onClick={fixed ? undefined : toggle}
        className={cn(
          "group flex min-h-13.5 w-full flex-col gap-0.5 rounded-md px-6 py-4 text-start transition-colors",
          "enabled:hover:bg-bg-tint/50 disabled:cursor-not-allowed",
          "outline-border-focus focus-visible:outline-2 focus-visible:outline-offset-2",
          open && "rounded-b-none",
        )}
      >
        <span className="flex w-full items-start gap-2">
          <StatusMark status={status} />
          <StepTitle title={title} optional={optional} muted={locked || status === "todo"} hint={open ? undefined : hint} />
          <span className="flex h-5.5 shrink-0 items-center gap-2">
            <span className={cn("text-caption", SECONDARY_TEXT, status === "todo" && "sr-only")}>{STATUS_LABEL[status]}</span>
            {!fixed && (
              <Icon
                name="chevron-down"
                size="md"
                weight="strong"
                className={cn("text-icon-secondary transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180")}
              />
            )}
          </span>
        </span>
        <StepDetails locked={locked} description={description} errorMessage={errorMessage} ids={ids} />
      </button>
      {!fixed && <StepPanel id={ids.panel} open={open} action={props.action} secondaryAction={props.secondaryAction} media={props.media}>{props.children}</StepPanel>}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

/**
 * The compact row: the mark on a vertical line, the title, and one muted line. Only the current step shows its body.
 * Nothing toggles, so there is no button. The status word is for screen readers.
 */
function CompactItem(props: ChecklistItemProps) {
  const { title, description, errorMessage, kind = "step", onOpen, bodyOpen, className } = props;
  const status = props.status ?? "todo";
  const current = bodyOpen ?? ((status === "in-progress" || status === "error") && !onOpen);
  const announcement = useStatusAnnouncement(title, status, errorMessage);
  return (
    // items-start: the mark sits beside the title's first line, even when the current step's body opens under it.
    <div data-status={status} className={cn("relative flex items-start gap-3 group-last/step:pb-0", current ? "pb-4" : "pb-2.5", className)}>
      {/* The line to the next step. Green after a done step, so the done part of the path reads as done. */}
      <span
        aria-hidden
        className={cn(
          "absolute start-2.5 top-6.5 bottom-1 w-0.5 rounded-pill group-last/step:hidden",
          status === "completed" && kind === "step" ? "bg-success" : "bg-border-subtle",
        )}
      />
      {kind === "tip" ? (
        <Icon name="info-circle" size="lg" weight="strong" className={cn("shrink-0", status === "completed" ? "text-text-primary" : "text-icon-secondary")} />
      ) : (
        <StatusMark status={status} />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <CompactTitleRow title={title} optional={props.optional} tag={props.tag} onOpen={onOpen} aside={props.aside} status={status} current={current} />
        {/* A done step stays short: its evidence is one caption line under the full title, never cut. */}
        {description && <p className={cn("text-pretty text-text-secondary", status === "completed" ? "pt-0.5 text-caption" : "pt-1 text-body")}>{description}</p>}
        {errorMessage && <p className="pt-1 text-body text-pretty text-text-primary">{errorMessage}</p>}
        {/* The current step's body opens by height, and leaves the same way when the step ticks. Its 4px gap sits inside, so a shut body leaves no gap. */}
        <div inert={!current} className={cn("reveal", current ? "reveal-open" : "reveal-shut")}>
          <div className={cn("reveal-body flex flex-col gap-1 pt-1", current ? "reveal-body-open" : "reveal-body-shut")}>
            {current && <CompactBody action={props.action} secondaryAction={props.secondaryAction}>{props.children}</CompactBody>}
          </div>
        </div>
      </div>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

/** The compact title row: the full title, which wraps, then the chevron or the aside value, then any badges. */
type TitleRowProps = { title: string; optional?: boolean; tag?: string; onOpen?: () => void; aside?: string; status: ChecklistStatus; current: boolean };

function CompactTitleRow({ title, optional = false, tag, onOpen, aside, status, current }: TitleRowProps) {
  const quiet = status === "todo" || status === "locked" || (onOpen !== undefined && status !== "completed");
  return (
    <p className="flex min-h-5.5 min-w-0 items-center gap-2">
      <span className={cn("text-label font-semibold", quiet ? "text-text-secondary" : "text-text-strong")}>{title}</span>
      {/* One chevron opens and closes the item, in the same place: it points up while the body is open. */}
      {onOpen && (
        <span className={cn("-my-1 ms-auto transition-transform duration-200 ease-out motion-reduce:transition-none", current && "rotate-180")}>
          <Button size="sm" variant="ghost" iconOnly="chevron-down" aria-label={`${current ? "Close" : "Open"}: ${title}`} aria-expanded={current} onClick={onOpen} />
        </span>
      )}
      {aside && !onOpen && <span className="ms-auto shrink-0 text-caption text-text-secondary tabular-nums">{aside}</span>}
      {optional && <Badge tone="info">Optional</Badge>}
      {tag && <Badge>{tag}</Badge>}
      <span className="sr-only">, {STATUS_LABEL[status]}</span>
    </p>
  );
}

/** The current compact step's body and small buttons, inline under its title. */
function CompactBody({ action, secondaryAction, children }: Pick<ChecklistItemProps, "action" | "secondaryAction" | "children">) {
  return (
    <>
      {children && <div className="text-body text-pretty text-text-primary">{children}</div>}
      {(action || secondaryAction) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {action && (
            <Button size="sm" variant="primary" loading={action.loading} onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button size="sm" loading={secondaryAction.loading} onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * The container for compact steps: one list in one box, so the steps read as one path.
 * Put ChecklistItem layout="compact" children in it. It wraps each in a list item.
 */
export function ChecklistGroup({ children, className, ...rest }: { children: ReactNode; "aria-label"?: string; className?: string }) {
  return (
    <ol {...rest} className={cn("flex flex-col rounded-md border border-border-subtle bg-bg-raised p-4", className)}>
      {Children.map(children, (child) => child && <li className="group/step">{child}</li>)}
    </ol>
  );
}

/**
 * Text for the live region: empty at first, then the title, the new status and any error each time the status changes.
 * The region is always rendered, so screen readers announce the change.
 */
function useStatusAnnouncement(title: string, status: ChecklistStatus, errorMessage?: string) {
  const [lastStatus, setLastStatus] = useState(status);
  const [message, setMessage] = useState("");
  if (status !== lastStatus) {
    setLastStatus(status);
    setMessage(`${title}: ${STATUS_LABEL[status]}.${status === "error" && errorMessage ? ` ${errorMessage}` : ""}`);
  }
  return message;
}

/** Open state, controlled by expanded or kept here when expanded is left out. A locked step stays closed. */
function useExpanded({ expanded, defaultExpanded = false, onExpandedChange }: ExpandProps, locked: boolean) {
  const [uncontrolled, setUncontrolled] = useState(defaultExpanded);
  const open = !locked && (expanded ?? uncontrolled);
  function toggle() {
    if (expanded === undefined) setUncontrolled(!open);
    onExpandedChange?.(!open);
  }
  return [open, toggle] as const;
}

/** Secondary text in the header. On hover it turns primary, because secondary on the hover fill is below 4.5:1. */
const SECONDARY_TEXT = "text-text-secondary group-enabled:group-hover:text-text-primary";

/**
 * Marks drawn like respond.io's checklist: an outlined tick for a step to do, a filled tick for a done one.
 * In progress and error have their own shapes, so colour is never the only signal.
 */
const MARKS = {
  todo: { name: "tick-circle", variant: "linear", color: "text-icon-secondary" },
  "in-progress": { name: "circle-dashed", variant: "linear", color: "text-border-focus" },
  completed: { name: "tick-circle", variant: "bold", color: "text-success" },
  error: { name: "close-circle", variant: "bold", color: "text-danger" },
  locked: { name: "lock", variant: "linear", color: "text-icon-secondary" },
} satisfies Record<ChecklistStatus, { name: IconName; variant: IconVariant; color: string }>;

/** The 22px mark at the start of the header. Every mark sits in one cell, so a tick cross-fades in and the row never moves. */
function StatusMark({ status }: { status: ChecklistStatus }) {
  return (
    <span aria-hidden className="swap-stack shrink-0">
      {(Object.keys(MARKS) as ChecklistStatus[]).map((key) => {
        const mark = MARKS[key];
        return (
          <span key={key} className={cn("swap-layer flex", key === status ? "swap-in" : "swap-out")}>
            <Icon name={mark.name} variant={mark.variant} size="lg" weight="strong" className={mark.color} />
          </span>
        );
      })}
    </span>
  );
}

/** The title row: title and Optional badge. With the status word, they name the button. */
function StepTitle({ title, optional, muted, hint }: { title: string; optional: boolean; muted: boolean; hint?: string }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <span className={cn("text-reading font-semibold", muted ? SECONDARY_TEXT : "text-text-primary")}>{title}</span>
      {optional && <Badge tone="info">Optional</Badge>}
      {hint && <span className="hidden min-w-0 truncate text-caption text-text-secondary md:inline">{hint}</span>}
    </span>
  );
}

type StepDetailsProps = {
  locked: boolean;
  description?: string;
  errorMessage?: string;
  ids: { description: string; error: string };
};

/**
 * Description and error message, in a row under the title row. It starts under the title (22px mark and 8px gap)
 * and runs under the status word up to the chevron column (20px chevron and 8px gap), so long text keeps a wide measure.
 * Both are hidden from the button's name and read as its description through aria-describedby.
 */
function StepDetails({ locked, description, errorMessage, ids }: StepDetailsProps) {
  if (!description && !errorMessage) return null;
  return (
    <span className={cn("flex flex-col gap-0.5 ps-7.5", !locked && "pe-7")}>
      {description && (
        <span id={ids.description} aria-hidden className={cn("text-body text-pretty", SECONDARY_TEXT)}>
          {description}
        </span>
      )}
      {errorMessage && (
        <span id={ids.error} aria-hidden className="text-body text-pretty text-text-primary">
          {errorMessage}
        </span>
      )}
    </span>
  );
}

type StepPanelProps = { id: string; open: boolean; action?: ChecklistAction; secondaryAction?: ChecklistAction; media?: ReactNode; children?: ReactNode };

/**
 * The body under the header. Its height opens and closes by grid rows in 250ms on the drawer-height curve,
 * and its content enters with opacity and a 4px rise. It is inert while closed.
 */
function StepPanel({ id, open, action, secondaryAction, media, children }: StepPanelProps) {
  return (
    <div id={id} inert={!open} className={cn("reveal", open ? "reveal-open" : "reveal-shut")}>
      <div className={cn("reveal-body", open ? "reveal-body-open" : "reveal-body-shut")}>
        <div className="mx-6 flex gap-6 border-t border-border-subtle py-4">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
          {children && <div className={cn("text-body text-pretty text-text-primary", !media && "max-w-prose")}>{children}</div>}
          {(action || secondaryAction) && (
            <div className="flex flex-wrap gap-2">
              {action && (
                <Button variant="primary" loading={action.loading} onClick={action.onClick}>
                  {action.label}
                </Button>
              )}
              {secondaryAction && (
                <Button loading={secondaryAction.loading} onClick={secondaryAction.onClick}>
                  {secondaryAction.label}
                </Button>
              )}
            </div>
          )}
          </div>
          {media && <div className="hidden w-64 shrink-0 md:block">{media}</div>}
        </div>
      </div>
    </div>
  );
}
