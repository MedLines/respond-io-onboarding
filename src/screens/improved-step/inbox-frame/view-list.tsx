/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set.
 * The Inbox column: views with counts, then the Lifecycle, Team Inbox and Custom Inbox sections. A row of views on phones.
 * All, Mine and Unassigned work. The rest is drawn for context, hidden from screen readers and takes no focus.
 */
import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/primitives/icon";
import { STAGES, type StageId, type View } from "../flow";

type Row = { label: string; icon: IconName; view?: View; bold?: IconName };

/** The views in respond.io's order, as seen in the app. Rows with a view are links. Bold marks the selected view. */
const ROWS: Row[] = [
  { label: "All", icon: "direct-inbox", view: "all" },
  { label: "Mine", icon: "user-tag", view: "mine" },
  { label: "Collaborations", icon: "people" },
  { label: "Unassigned", icon: "user-minus", view: "unassigned" },
  { label: "Incoming Calls", icon: "call" },
];

/** The sidebar lists the four open stages. Lost stages are not listed. */
const LIFECYCLE = STAGES.filter((stage) => !("lost" in stage));

const ROW = "flex h-8 items-center gap-2 rounded-md px-2 text-label";

type ViewListProps = {
  view: View;
  counts: Record<View, number>;
  onSelect: (view: View) => void;
  /** The test contact's stage, for the count next to it. */
  stage: StageId;
};

export function ViewList({ view, counts, onSelect, stage }: ViewListProps) {
  return (
    <div className="flex shrink-0 flex-col border-border-subtle bg-bg-surface pb-3 max-md:border-b md:w-44 md:scroll-stable md:border-e xl:w-54">
      <div className="flex h-12 shrink-0 items-center gap-3 px-4">
        <h1 className="flex-1 text-large font-bold text-text-strong">Inbox</h1>
        <span aria-hidden className="hidden items-center gap-3 text-text-primary md:flex">
          <Icon name="search-normal" size="md" />
          <Icon name="sidebar-left" size="md" />
        </span>
      </div>
      <nav aria-label="Inbox views" className="px-2">
        <ul className="flex gap-1 md:flex-col md:gap-0.5">
          {ROWS.map((row) =>
            row.view ? (
              <li key={row.label} className="flex-1 md:flex-none">
                <ViewLink id={row.view} label={row.label} icon={row.icon} count={counts[row.view]} current={row.view === view} onSelect={onSelect} />
              </li>
            ) : (
              <li key={row.label} aria-hidden className={cn(ROW, "hidden text-text-primary md:flex")}>
                <Icon name={row.icon} size="md" className="text-icon-secondary" />
                <span className="truncate">{row.label}</span>
              </li>
            ),
          )}
        </ul>
      </nav>
      <div aria-hidden className="mt-4 hidden flex-col gap-4 md:flex">
        <Section title="Lifecycle">
          <ul className="flex flex-col gap-0.5 px-2">
            {LIFECYCLE.map((item) => (
              <li key={item.id} className={cn(ROW, "text-text-primary")}>
                <span className="flex w-5 justify-center text-large">{item.emoji}</span>
                <span className="flex-1 truncate">{item.label}</span>
                {item.id === stage && counts.all > 0 && <span className="tabular-nums">{counts.all}</span>}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Team Inbox" canAdd>
          <p className="px-4 text-caption font-semibold text-text-secondary">No inboxes created</p>
        </Section>
        <Section title="Custom Inbox" canAdd>
          <p className="px-4 text-caption font-semibold text-text-secondary">No inboxes created</p>
        </Section>
      </div>
    </div>
  );
}

/** A section with its title row: a plus to add one, where respond.io has it, and a chevron to fold it. */
function Section({ title, canAdd = false, children }: { title: string; canAdd?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-3 ps-4 pe-5 text-caption font-semibold text-text-secondary">
        <span className="flex-1 truncate">{title}</span>
        {canAdd && <Icon name="add" size="xs" />}
        <Icon name="arrow-up" size="xs" />
      </p>
      {children}
    </div>
  );
}

type ViewLinkProps = { id: View; label: string; icon: IconName; count: number; current: boolean; onSelect: (view: View) => void };

/** Each view is a URL in the product. Here the link switches the view in place, like a client-side route. */
function ViewLink({ id, label, icon, count, current, onSelect }: ViewLinkProps) {
  function select(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onSelect(id);
  }
  return (
    <a
      href={`#${id}`}
      aria-current={current ? "page" : undefined}
      onClick={select}
      className={cn(
        ROW,
        // On phones the three views share one row, so the label and its count sit together in the middle of each tab.
        "max-md:justify-center",
        "transition-colors duration-150 ease-out motion-reduce:transition-none",
        "outline-border-focus focus-visible:outline-2 focus-visible:-outline-offset-2",
        current ? "bg-bg-selected font-semibold text-text-strong" : "text-text-primary hover:bg-action-ghost-hover",
      )}
    >
      <Icon name={icon} size="md" variant={current ? "bold" : "linear"} className={cn("hidden sm:block", current ? "text-text-strong" : "text-icon-secondary")} />
      <span className="truncate md:flex-1">{label}</span>
      {count > 0 && (
        <span className="tabular-nums">
          {count}
          <span className="sr-only"> {count === 1 ? "chat" : "chats"}</span>
        </span>
      )}
    </a>
  );
}
