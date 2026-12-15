import { cn } from "@/lib/cn";
import { ICON_SIZE_CLASSES, type IconSize } from "@/components/primitives/icon";

/** Spinner sizes are the icon sizes, so a spinner can take an icon's place: xs 16px up to xl 24px. */
export type SpinnerSize = IconSize;

export type SpinnerProps = {
  /** Defaults to xs (16px). */
  size?: SpinnerSize;
  /** Text for screen readers, such as "Connecting channel". Leave it out when the parent already says it is busy. */
  label?: string;
  /** A text colour token or placement. The spinner draws in currentColor. */
  className?: string;
};

/**
 * Shows that work is in progress. With reduced motion it pulses slowly in place of a spin.
 *
 * @import import { Spinner } from "@/components/primitives/spinner";
 */
export function Spinner({ size = "xs", label, className }: SpinnerProps) {
  const svg = (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={cn("shrink-0 motion-safe:animate-spin motion-reduce:animate-pulse", ICON_SIZE_CLASSES[size], !label && className)}
    >
      <circle cx="8" cy="8" r="6.5" className="stroke-current opacity-25" strokeWidth="2" />
      <path d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5" className="stroke-current" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
  if (!label) return svg;
  return (
    <span role="status" className={cn("inline-flex", className)}>
      {svg}
      <span className="sr-only">{label}</span>
    </span>
  );
}
