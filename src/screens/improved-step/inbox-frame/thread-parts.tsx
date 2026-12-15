/** Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set. Message bubbles, the centred system line and the lifecycle tag. */
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/primitives/icon";
import { Avatar } from "./avatar";
import { stageOf, USER, VISITOR, type StageId } from "../flow";

/** New entries fade in over 200ms. With reduced motion they appear at once. */
const ENTER = "transition-opacity duration-200 ease-out starting:opacity-0 motion-reduce:transition-none";

export function IncomingBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex max-w-md items-start gap-2 self-start">
      <Avatar person="contact" initials={VISITOR.initials} channel />
      {/* Shares its name with the test message bubble on Home, so "Open the chat" morphs one into the other. */}
      <p style={{ "--vt": "test-message" }} className="vt-name rounded-md bg-bg-raised px-3 py-1.5 text-reading text-text-strong">
        <span className="sr-only">{VISITOR.name}: </span>
        {children}
      </p>
    </div>
  );
}

/**
 * A reply the user sent, with one tick and "Delivered" under it. The test visitor never opens it, so it never shows
 * as read: the status says only what is true, as the research asked.
 */
export function OutgoingBubble({ children }: { children: ReactNode }) {
  return (
    <div className={cn("flex max-w-md items-start gap-2 self-end", ENTER)}>
      <div className="flex min-w-0 flex-col items-end gap-1">
        <p className="rounded-md bg-bg-message-outgoing px-3 py-1.5 text-reading text-pretty wrap-break-word whitespace-pre-wrap text-text-strong">
          <span className="sr-only">You: </span>
          {children}
        </p>
        <span className="flex items-center gap-1 text-caption text-text-secondary">
          <DeliveredTick />
          Delivered
        </span>
      </div>
      <Avatar person="user" initials={USER.initials} channel />
    </div>
  );
}

/** A centred line about the chat, such as who opened it. An optional icon sits before the text. */
export function SystemLine({ icon, children }: { icon?: IconName; children: ReactNode }) {
  return (
    <p className={cn("flex max-w-md items-center gap-1 self-center text-center text-body text-pretty text-text-secondary", ENTER)}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </p>
  );
}

/** A name or value inside a system line, in bold as respond.io writes it. */
export function Strong({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-text-primary">{children}</span>;
}

/** The contact's lifecycle stage, as a small dark tag with its emoji. */
export function LifecycleTag({ stage }: { stage: StageId }) {
  const { emoji, label } = stageOf(stage);
  return (
    <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-sm bg-bg-canvas px-1 text-caption text-text-primary">
      <span aria-hidden>{emoji}</span>
      {label}
    </span>
  );
}

/** One tick: delivered. Iconsax has only ticks in a circle or square, so the plain tick is drawn here. Decorative. */
function DeliveredTick() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-(--icon-size-xs)">
      <path d="M5 12.5 9.5 17 19 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
