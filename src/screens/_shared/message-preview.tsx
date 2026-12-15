/**
 * The test message on Home and in the Inbox guide while it is on its way, then when it is in.
 * - MessagePreview: a ghost incoming bubble, an avatar circle and two skeleton bars at the real bubble's size, with a
 *   pulsing dot and "Waiting for your test message". When the message arrives, the ghost cross-fades into the real
 *   bubble in the same box. Both layers sit in one grid cell, sized by the real text, so nothing moves.
 *   The real bubble shares its view transition name with the Inbox bubble, so "Open the chat" morphs one into the other.
 * - WaitingRow: the same ghost in one row, for the compact guide.
 * The pulse is opacity only, 1.6s, and stops under reduced motion.
 */
import { cn } from "@/lib/cn";
import { VISITOR } from "@/screens/improved-step/flow";

const BUBBLE = "rounded-md border border-border-subtle bg-bg-surface px-3 py-1.5 text-reading";
const GHOST_FILL = "bg-bg-raised-hover";

function Waiting() {
  return (
    <span className="flex items-center gap-1.5 text-caption text-text-secondary">
      <span aria-hidden className="pulse-soft size-1.5 shrink-0 rounded-round bg-border-focus" />
      Waiting for your test message
    </span>
  );
}

type MessagePreviewProps = {
  arrived: boolean;
  /** The message text. The ghost takes its size from it, so the box does not change when it arrives. */
  text: string;
  /** Time and channel under the real bubble: "10:42, WhatsApp". */
  meta: string;
};

export function MessagePreview({ arrived, text, meta }: MessagePreviewProps) {
  return (
    <div className="grid">
      <div aria-hidden={arrived} className={cn("effect-line col-start-1 row-start-1 flex items-start gap-2", arrived ? "opacity-0" : "opacity-100")}>
        <span aria-hidden className={cn("size-8 shrink-0 rounded-round", GHOST_FILL)} />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <p aria-hidden className={cn(BUBBLE, "relative")}>
            <span className="invisible">{text}</span>
            <span className="absolute inset-0 flex flex-col justify-center gap-1.5 px-3">
              <span className={cn("h-1.5 w-full rounded-sm", GHOST_FILL)} />
              <span className={cn("h-1.5 w-2/3 rounded-sm", GHOST_FILL)} />
            </span>
          </p>
          <Waiting />
        </div>
      </div>
      <div
        aria-hidden={!arrived}
        className={cn("effect-line col-start-1 row-start-1 flex items-start gap-2", arrived ? "opacity-100" : "opacity-0 motion-safe:translate-y-1")}
      >
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-round bg-avatar-lime text-label font-semibold text-on-lime">
          {VISITOR.initials}
        </span>
        <div className="flex min-w-0 flex-col items-start gap-1">
          <p style={{ "--vt": arrived ? "test-message" : "none" }} className={cn("vt-name text-text-strong", BUBBLE)}>
            <span className="sr-only">{VISITOR.name}: </span>
            {text}
          </p>
          <span className="text-caption text-text-secondary">{meta}</span>
        </div>
      </div>
    </div>
  );
}

/** The ghost in one row, for a narrow panel: a short skeleton bubble and the waiting line. */
export function WaitingRow() {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden className="flex h-6 w-10 shrink-0 items-center rounded-md border border-border-subtle bg-bg-surface px-2">
        <span className={cn("h-1.5 w-full rounded-sm", GHOST_FILL)} />
      </span>
      <span className="whitespace-nowrap">
        <Waiting />
      </span>
    </div>
  );
}
