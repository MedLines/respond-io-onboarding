/**
 * Home when every step is done: the confetti burst from the progress bar, played once per run.
 * The "Invite your team" card is in _shared/invite-team-card.tsx, shared with the Inbox guide.
 */
import { cn } from "@/lib/cn";

const COLOURS = ["bg-success", "bg-info", "bg-ai", "bg-warning"];

/** 20 pieces in a fan above the bar. Fixed values, so the burst looks the same on every run and render stays pure. */
const PIECES = Array.from({ length: 20 }, (_, i) => {
  const angle = (-170 + (160 / 19) * i) * (Math.PI / 180);
  const reach = 48 + ((i * 37) % 40);
  return {
    dx: `${Math.round(Math.cos(angle) * reach * 1.6)}px`,
    dy: `${Math.round(Math.sin(angle) * reach + 24)}px`,
    r: `${((i * 73) % 360) - 180}deg`,
    delay: `${(i % 5) * 20}ms`,
    colour: COLOURS[i % COLOURS.length],
    shape: i % 3 === 0 ? "size-1.5 rounded-round" : "h-1 w-2 rounded-xs",
  };
});

/** A light burst from the middle of the progress bar, about 900ms. Hidden under reduced motion. Decorative. */
export function Confetti({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute start-1/2 top-1/2">
      {PIECES.map((piece, index) => (
        <span key={index} style={{ "--dx": piece.dx, "--dy": piece.dy, "--r": piece.r, "--delay": piece.delay }} className={cn("confetti-piece", piece.colour, piece.shape)} />
      ))}
    </span>
  );
}
