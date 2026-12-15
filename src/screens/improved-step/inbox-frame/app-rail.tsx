/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set. The left icon rail.
 * Two items work: the setup Home (book icon with its progress bar, as in respond.io) and Inbox, the current page.
 * The other modules are drawn for context only, so they are hidden from screen readers and take no focus.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/primitives/icon";
import { Avatar } from "./avatar";
import { useBusinessName } from "../business";
import { USER } from "../flow";

const AFTER_INBOX: IconName[] = ["custom-user-square", "ai-agent", "custom-broadcast", "workflow", "chart-2", "settings"];
const UTILITIES: IconName[] = ["search", "message-question", "notification-bing"];

const ITEM = "flex h-9 w-full items-center justify-center";
const LINK = "rounded-md outline-border-focus focus-visible:outline-2 focus-visible:-outline-offset-2";

type AppRailProps = {
  /** Setup steps done and in total, for the progress bar under the guide icon. */
  done: number;
  total: number;
};

export function AppRail({ done, total }: AppRailProps) {
  const business = useBusinessName();
  return (
    <nav aria-label="Main" className="hidden w-12 shrink-0 flex-col items-center border-e border-border-subtle bg-bg-canvas pt-4 pb-3 md:flex">
      <span className="flex size-8 items-center justify-center rounded-md border border-border-focus/60 bg-bg-raised text-label font-semibold text-info">
        <span aria-hidden>{business.charAt(0).toUpperCase()}</span>
        <span className="sr-only">{business}</span>
      </span>
      <ul className="mt-5 flex w-full flex-col items-center gap-2">
        <li className={ITEM}>
          <Link
            href="/home"
            transitionTypes={["back"]}
            aria-label={`Setup, ${done} of ${total} steps done`}
            className={cn("flex size-9 flex-col items-center justify-center gap-1 text-ai hover:bg-action-ghost-hover", LINK)}
          >
            <Icon name="book-saved" size="lg" />
            <span className="h-0.75 w-5 overflow-hidden rounded-pill bg-border-subtle">
              <span style={{ "--guide-done": `${(done / total) * 100}%` }} className="block h-full w-(--guide-done) rounded-pill bg-ai" />
            </span>
          </Link>
        </li>
        <RailIcon name="element-2" />
        <li className={cn(ITEM, "relative")}>
          <span aria-hidden className="absolute start-0 h-9 w-0.75 rounded-e-sm bg-border-focus" />
          <Link href="/improved-step" aria-current="page" aria-label="Inbox" className={cn("flex size-9 items-center justify-center text-info", LINK)}>
            <Icon name="direct-inbox" variant="bold" size="lg" />
          </Link>
        </li>
        {AFTER_INBOX.map((name) => (
          <RailIcon key={name} name={name} />
        ))}
      </ul>
      <ul aria-hidden className="mt-auto flex w-full flex-col items-center gap-2">
        {UTILITIES.map((name) => (
          <RailIcon key={name} name={name} />
        ))}
      </ul>
      <span className="mt-3 flex">
        <Avatar person="user" initials={USER.initials} online />
      </span>
      <svg aria-hidden viewBox="0 0 24 24" fill="none" className="mt-4 size-6 text-text-link">
        <path d="M2.5 12.5 7 17l9-9.5M11 15.5 12.5 17l9-9.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </nav>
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
