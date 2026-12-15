/**
 * "Last events" in the Prototype panel: the last 8 track() calls, newest first, with the time.
 * It updates live from the rio:analytics window event, so a reviewer can watch the funnel fire.
 */
import { useSyncExternalStore } from "react";
import { getTrackedEvents, subscribeTrackedEvents, trackedEventsVersion } from "@/lib/analytics";

const SHOWN = 8;
const TIME = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function LastEvents() {
  // The version changes on every track() and clear, which re-renders this list. The server has no events.
  const version = useSyncExternalStore(subscribeTrackedEvents, trackedEventsVersion, () => 0);
  const last = version === 0 ? [] : getTrackedEvents().slice(-SHOWN).reverse();
  return (
    <section aria-label="Last events" className="flex flex-col gap-1.5 border-t border-border-subtle pt-2">
      <h2 className="text-caption font-semibold text-text-strong">Last events</h2>
      {last.length === 0 ? (
        <p className="text-caption text-text-secondary">No events yet.</p>
      ) : (
        <ol className="flex max-h-40 flex-col gap-1 scroll-stable">
          {last.map((entry, index) => (
            <li key={`${entry.at}-${entry.event}-${index}`} className="flex items-baseline justify-between gap-2 text-caption">
              <span className="min-w-0 truncate text-text-primary">{entry.event}</span>
              <time dateTime={new Date(entry.at).toISOString()} className="shrink-0 text-text-secondary tabular-nums">
                {TIME.format(entry.at)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
