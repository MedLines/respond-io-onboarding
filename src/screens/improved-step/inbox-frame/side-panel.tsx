/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set.
 * The side panel and the vertical tab strip at the right edge, from 1280px. respond.io switches Contact details, Calls,
 * Channels and History here. The setup guide is one more tab. Setup guide and Contact details are real tabs:
 * arrow keys move between them. Calls, Channels, History and the plus are drawn for context, hidden and take no focus.
 */
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/primitives/button";
import { Icon, type IconName } from "@/components/primitives/icon";
import type { SidePanel as Panel } from "../flow";

type Tab = { id: Exclude<Panel, null>; label: string; icon: IconName };

const GUIDE_TAB: Tab = { id: "guide", label: "Setup guide", icon: "book-saved" };
const CONTACT_TAB: Tab = { id: "contact", label: "Contact details", icon: "custom-user-square" };
const CONTEXT_TABS: IconName[] = ["call", "attach-circle", "clock"];

export const sideTabId = (id: Exclude<Panel, null>) => `side-tab-${id}`;
const panelId = (id: Exclude<Panel, null>) => `side-panel-${id}`;

type SidePanelProps = {
  /** The open panel. null shows the tab strip only. */
  panel: Panel;
  /** Contact details exists only while a chat is open. */
  chatOpen: boolean;
  /** Setup steps done and in total, for the bar under the guide tab. */
  done: number;
  total: number;
  guide: ReactNode;
  contact: ReactNode;
  onSelect: (panel: Exclude<Panel, null>) => void;
};

export function SidePanel({ panel, chatOpen, done, total, guide, contact, onSelect }: SidePanelProps) {
  const tabs = chatOpen ? [GUIDE_TAB, CONTACT_TAB] : [GUIDE_TAB];
  const focusable = tabs.some((tab) => tab.id === panel) ? panel : tabs[0].id;

  /** Arrow keys, Home and End move between the tabs and open the one they reach. */
  function move(event: KeyboardEvent<HTMLElement>, index: number) {
    const keys: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
    onSelect(next.id);
    document.getElementById(sideTabId(next.id))?.focus();
  }

  return (
    <div className="hidden min-h-0 shrink-0 xl:flex">
      {panel && (
        <div
          role="tabpanel"
          id={panelId(panel)}
          aria-labelledby={sideTabId(panel)}
          tabIndex={panel === "contact" ? 0 : undefined}
          className="flex w-90 flex-col border-s border-border-subtle bg-bg-surface outline-border-focus focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          {panel === "guide" ? guide : contact}
        </div>
      )}
      <div className="flex w-11 flex-col items-center gap-3 border-s border-border-subtle bg-bg-surface py-3">
        <div role="tablist" aria-label="Side panel" aria-orientation="vertical" className="flex flex-col items-center gap-3">
          {tabs.map((tab, index) => (
            <div key={tab.id} role="none" className="flex flex-col items-center gap-1">
              <Button
                id={sideTabId(tab.id)}
                role="tab"
                aria-selected={panel === tab.id}
                aria-controls={panel === tab.id ? panelId(tab.id) : undefined}
                aria-label={tab.id === "guide" ? `${tab.label}, ${done} of ${total} steps done` : tab.label}
                tabIndex={focusable === tab.id ? 0 : -1}
                variant={panel === tab.id ? "primary" : "secondary"}
                iconOnly={tab.icon}
                onClick={() => onSelect(tab.id)}
                onKeyDown={(event) => move(event, index)}
              />
              {tab.id === "guide" && <ProgressBar done={done} total={total} />}
            </div>
          ))}
        </div>
        {chatOpen && (
          <div aria-hidden className="flex flex-col items-center gap-3">
            {CONTEXT_TABS.map((name) => (
              <ContextTab key={name} name={name} />
            ))}
            <span className="h-px w-6 bg-border-subtle" />
            <ContextTab name="add" />
          </div>
        )}
      </div>
    </div>
  );
}

/** The same 4px bar respond.io shows under its guide icon in the rail. */
function ProgressBar({ done, total }: { done: number; total: number }) {
  return (
    <span aria-hidden className="h-0.75 w-5 overflow-hidden rounded-pill bg-border-subtle">
      <span style={{ "--guide-done": `${(done / total) * 100}%` }} className="block h-full w-(--guide-done) rounded-pill bg-ai" />
    </span>
  );
}

function ContextTab({ name }: { name: IconName }) {
  return (
    <span className={cn("flex size-8 items-center justify-center rounded-md border border-border-subtle text-text-primary")}>
      <Icon name={name} size="xs" />
    </span>
  );
}
