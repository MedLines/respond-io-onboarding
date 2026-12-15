import { cn } from "@/lib/cn";

/**
 * Shape of the indicator.
 * - bar: one continuous bar. The default.
 * - steps: one segment per step, for short sets where each step counts.
 */
export type ProgressVariant = "bar" | "steps";

/**
 * Fill colour.
 * - default: blue, while steps are left.
 * - success: green, when every step is done.
 */
export type ProgressTone = "default" | "success";

const FILL: Record<ProgressTone, string> = {
  default: "bg-border-focus",
  success: "bg-success",
};

/** Forced colours drop background colours but keep borders, so the track draws a 1px border and the fill a solid 2px one. */
const TRACK = "h-1 rounded-sm bg-border-subtle forced-colors:border";
const FORCED_FILL = "forced-colors:border-2";
const MOTION = "duration-200 ease-out motion-reduce:transition-none";

export type ProgressIndicatorProps = {
  /** Steps done. Clamped to 0 and max. */
  value: number;
  /** Steps in total. */
  max: number;
  /** Names the progress for screen readers, such as "Setup progress". */
  "aria-label": string;
  /** Visible text right of the bar. Defaults to "1 of 4", or "Loading" while indeterminate. */
  label?: string;
  /** Defaults to bar. */
  variant?: ProgressVariant;
  /** Defaults to success when value equals max, otherwise default. */
  tone?: ProgressTone;
  /** The amount left is not known yet. The fill pulses and value is not announced. */
  indeterminate?: boolean;
  /** Placement only: margin, width, position, grid or flex placement. */
  className?: string;
};

/**
 * How far the user is through a fixed set of steps, as a 4px bar or segments with a count on the right.
 *
 * @import import { ProgressIndicator } from "@/components/onboarding/progress-indicator";
 */
export function ProgressIndicator({
  value,
  max,
  "aria-label": ariaLabel,
  label,
  variant = "bar",
  tone,
  indeterminate = false,
  className,
}: ProgressIndicatorProps) {
  const done = Math.min(Math.max(value, 0), max);
  const text = label ?? (indeterminate ? "Loading" : `${done} of ${max}`);
  const ratio = max > 0 ? done / max : 0;
  const fill = FILL[tone ?? (done === max ? "success" : "default")];

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : done}
      aria-valuetext={indeterminate ? undefined : text}
      className={cn("flex items-center gap-2", className)}
    >
      {variant === "steps" ? (
        <div className="flex flex-1 gap-1">
          {Array.from({ length: max }, (_, step) => (
            <div
              key={step}
              className={cn(
                TRACK,
                "flex-1",
                "transition-colors",
                MOTION,
                (indeterminate || step < done) && [fill, FORCED_FILL],
                indeterminate && "motion-safe:animate-pulse",
              )}
            />
          ))}
        </div>
      ) : (
        <div className={cn(TRACK, "flex-1 overflow-hidden")}>
          <div
            style={{ "--progress": indeterminate ? 1 : ratio }}
            className={cn(
              "size-full origin-left scale-x-(--progress) transition-transform",
              fill,
              FORCED_FILL,
              MOTION,
              indeterminate && "motion-safe:animate-pulse",
            )}
          />
        </div>
      )}
      <span className="shrink-0 text-caption text-text-secondary tabular-nums">{text}</span>
    </div>
  );
}
