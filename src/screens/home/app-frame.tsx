/**
 * Stand-in for respond.io's app chrome around Home, drawn from tokens. Not part of the component set.
 * From 768px: the left icon rail, with the onboarding page as the current item, as in respond.io.
 * Below 768px: a top bar with the workspace name.
 * Across the top of the content: the shared trial banner, with "Onboarding checklist" and "See plans".
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/primitives/icon";
import type { NotePlace } from "../_shared/prototype-note";
import { TrialBanner } from "../_shared/trial-banner";

const AFTER_INBOX: IconName[] = ["custom-user-square", "ai-agent", "custom-broadcast", "workflow", "chart-2", "settings"];
const BOTTOM: IconName[] = ["search", "message-question", "notification-bing"];
const ITEM = "flex h-9 w-full items-center justify-center";
const LINK = "rounded-md outline-border-focus focus-visible:outline-2 focus-visible:-outline-offset-2";

type AppFrameProps = {
  workspace: string;
  /** The trial banner buttons lead outside this prototype, so the screen shows a note. */
  onNote: (text: string, at: NotePlace) => void;
  /** The note for the trial strip's buttons. */
  trialNote: string;
  children: ReactNode;
};

export function AppFrame({ workspace, onNote, trialNote, children }: AppFrameProps) {
  const initial = workspace.charAt(0).toUpperCase();
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <nav aria-label="Main" className="hidden w-12 shrink-0 flex-col items-center border-e border-border-subtle bg-bg-canvas pt-3 pb-3 md:sticky md:top-0 md:flex md:h-dvh">
        <WorkspaceTile initial={initial} workspace={workspace} />
        <ul className="mt-4 flex w-full flex-col items-center gap-2">
          <li className={cn(ITEM, "relative")}>
            <span aria-hidden className="absolute start-0 h-6 w-0.75 rounded-e-sm bg-ai" />
            <Link href="/home" aria-current="page" aria-label="Onboarding" className={cn("flex size-9 items-center justify-center text-ai", LINK)}>
              <Icon name="book-saved" variant="bold" size="lg" />
            </Link>
          </li>
          <RailIcon name="element-2" />
          <li className={ITEM}>
            <Link href="/improved-step" aria-label="Inbox" className={cn("flex size-9 items-center justify-center text-text-primary hover:bg-action-ghost-hover", LINK)}>
              <Icon name="direct-inbox" size="lg" />
            </Link>
          </li>
          {AFTER_INBOX.map((name) => (
            <RailIcon key={name} name={name} />
          ))}
        </ul>
        <ul className="mt-auto flex w-full flex-col items-center gap-2">
          {BOTTOM.map((name) => (
            <RailIcon key={name} name={name} />
          ))}
          <li aria-hidden className={ITEM}>
            <span className="flex size-7 items-center justify-center rounded-round bg-bg-raised-hover text-caption font-semibold text-text-strong">M</span>
          </li>
        </ul>
      </nav>
      <header className="flex items-center gap-3 border-b border-border-subtle px-4 py-3 md:hidden">
        <WorkspaceTile initial={initial} workspace={workspace} />
        <p aria-hidden className="flex-1 truncate text-label font-semibold text-text-strong">
          {workspace}
        </p>
      </header>
      <div className="flex min-w-0 flex-1 flex-col">
        <TrialBanner note={trialNote} onNote={onNote} onChecklist={() => onNote("You are on the onboarding checklist now.", "trial")} />
        {children}
      </div>
    </div>
  );
}

function WorkspaceTile({ initial, workspace }: { initial: string; workspace: string }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border-strong bg-bg-raised text-label font-semibold text-text-strong">
      <span aria-hidden>{initial}</span>
      <span className="sr-only">{workspace}</span>
    </span>
  );
}

/** A module drawn for context. Not a link in this prototype. */
function RailIcon({ name }: { name: IconName }) {
  return (
    <li aria-hidden className={cn(ITEM, "text-text-primary")}>
      <Icon name={name} size="lg" />
    </li>
  );
}
