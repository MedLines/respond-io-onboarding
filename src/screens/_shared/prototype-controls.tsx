"use client";

/**
 * Prototype controls: simulate events, reset, start over, reviewer links, the last tracked events and the theme.
 * Not part of the product.
 * On every route and width it starts as a small pill at the bottom right: "Prototype" and a chevron.
 * It opens upward from the pill, so the toggle stays where it was. The open or closed choice is kept in
 * sessionStorage, so it survives route changes. Shared by the onboarding screens and the Inbox.
 */
import { useEffect, useId, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { clearTrackedEvents } from "@/lib/analytics";
import { withBase } from "@/lib/base-path";
import { resetOnboarding } from "@/lib/onboarding-store";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/primitives/badge";
import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/primitives/button";
import { LastEvents } from "./last-events";
import { PrototypeNote } from "./prototype-note";
import { PlainLink, TextLink } from "@/components/primitives/text-link";
import { applyTheme, restoreTheme, useTheme } from "./theme";

export type PrototypeAction = { label: string; onClick: () => void };

/**
 * Bottom padding for a screen that shows the folded pill: its 12px offset and 38px height, plus 16px, rounded up to 68px.
 * The last content of the screen can then always scroll clear of the pill, at every width.
 */
export const PILL_CLEARANCE = "pb-17";

type PrototypeControlsProps = {
  /** The simulate buttons for this screen, in order. Reset goes last, as a ghost button. */
  actions?: PrototypeAction[];
  onReset?: () => void;
  /** A note from one of the panel's buttons, such as "Reset first to run this again." It shows inside the panel. */
  note?: string;
  /** "inbox": from 1280px the pill sits bottom left, past the rail, over the empty foot of the views list, so it never covers the setup guide on the right. */
  place?: "end" | "inbox";
};

/** Storybook runs on its own port in local dev, and under /storybook/ on the deployed site. */
const STORYBOOK_URL = process.env.NODE_ENV === "development" ? "http://localhost:6006/" : withBase("/storybook/");

const KEY = "rio-prototype-panel";
const EVENT = "rio:prototype-panel";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

function readOpen() {
  try {
    return window.sessionStorage.getItem(KEY) === "open";
  } catch {
    return false;
  }
}

function writeOpen(open: boolean) {
  try {
    window.sessionStorage.setItem(KEY, open ? "open" : "closed");
  } catch {
    // Storage blocked: the panel still toggles for this page through the event below.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function PrototypeControls({ actions = [], onReset, note = "", place = "end" }: PrototypeControlsProps) {
  const open = useSyncExternalStore(subscribe, readOpen, () => false);
  const theme = useTheme();
  const bodyId = useId();
  const router = useRouter();

  /** A new run from sign-up: empty answers, no channel, then setup step 1. */
  function startOver() {
    clearTrackedEvents();
    resetOnboarding(Date.now());
    router.push("/");
  }

  useEffect(restoreTheme, []);

  return (
    <aside
      aria-label="Prototype controls"
      className={cn(
        "fixed end-3 bottom-3 z-20 flex flex-col",
        // In the Inbox on phones, the bottom corner holds the reply box's Summarize, so the pill sits in the empty end of the top bar.
        place === "inbox" && "max-md:top-1.5 max-md:bottom-auto xl:start-15 xl:end-auto",
        " border border-dashed border-border-strong bg-bg-raised shadow-popover",
        open ? "w-64 gap-3 rounded-md p-3" : "rounded-pill py-1 ps-2 pe-1",
      )}
    >
      <div id={bodyId} className={cn("flex-col gap-2", open ? "flex" : "hidden")}>
        {actions.map((action) => (
          <Button key={action.label} size="sm" onClick={action.onClick} className="w-full">
            {action.label}
          </Button>
        ))}
        {onReset && (
          <Button size="sm" variant="ghost" onClick={onReset} className="w-full">
            Reset
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={startOver} className="w-full">
          Start over
        </Button>
        <ul className="flex flex-col gap-1.5 border-t border-border-subtle pt-2 text-caption">
          <li>
            <TextLink tone="quiet" href="/improved-step">
              Jump to the first-message step
            </TextLink>
          </li>
          <li>
            <PlainLink tone="quiet" href={STORYBOOK_URL}>
              Component library
            </PlainLink>
          </li>
        </ul>
        <PrototypeNote text={note} />
        <LastEvents />
        <div role="group" aria-label="Theme" className="flex gap-1 rounded-md bg-bg-canvas p-1">
          {(["dark", "light"] as const).map((value) => (
            <Button
              key={value}
              size="sm"
              variant={theme === value ? "secondary" : "ghost"}
              aria-pressed={theme === value}
              onClick={() => applyTheme(value)}
              className="flex-1"
            >
              {value === "dark" ? "Dark" : "Light"}
            </Button>
          ))}
        </div>
      </div>
      <div className={cn("flex items-center gap-2", open && "border-t border-border-subtle pt-2")}>
        {/* Folded on a phone, the pill shows only its icon, so it covers as little of the screen as it can. */}
        <span className={cn(!open && "max-sm:hidden")}>
          <Badge tone="warning" icon="info">
            Prototype
          </Badge>
        </span>
        {!open && (
          <span className="flex items-center ps-1 text-warning sm:hidden">
            <Icon name="info" size="sm" weight="strong" />
            <span className="sr-only">Prototype</span>
          </span>
        )}
        {open && <span className="flex-1 text-caption text-text-secondary">Not part of the product</span>}
        <Button
          size="sm"
          variant="ghost"
          iconOnly={open ? "chevron-down" : "arrow-up"}
          aria-label={open ? "Hide prototype controls" : "Show prototype controls"}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => writeOpen(!open)}
        />
      </div>
    </aside>
  );
}
