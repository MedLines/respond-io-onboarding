/**
 * The body of the Lifecycle step, shared by Home and the Inbox guide: one line, the stages as radio chips with the
 * test chat's stage checked, and respond.io's 1:27 Lifecycle video. Picking a chip is the action: it moves the chat
 * and ticks the step. Screen-level, from tokens and the set. This is the only place the Lifecycle content lives.
 * Shown only in the Inbox guide, beside the chat it moves. Home's step links here.
 */
import { track } from "@/lib/analytics";
import { LIFECYCLE_STAGES, LIFECYCLE_STEP } from "@/lib/onboarding-rules";
import { getOnboarding, updateOnboarding, type LifecycleStageId } from "@/lib/onboarding-store";
import { Button } from "@/components/primitives/button";
import { ChoiceGroup } from "@/components/primitives/choice-group";
import { VideoCard, type Video } from "./video-card";

/** respond.io's own thumbnail for the Lifecycle video in its setup guide, 2x the largest size shown. */
const LIFECYCLE_VIDEO: Video = {
  image: "/media/lifecycle-thumb.webp",
  width: 704,
  height: 396,
  title: LIFECYCLE_STEP.video.title,
  meta: LIFECYCLE_STEP.video.length,
  href: "https://www.youtube.com/@respondio",
};

/**
 * Moves the test chat to a stage in the store, so Home and the Inbox agree. The first move ticks the Lifecycle step,
 * and the step never goes back. Every move is tracked.
 */
export function moveTestStage(stage: LifecycleStageId, from: "inbox_guide" | "chat_header") {
  const { timestamps, testStage } = getOnboarding();
  if (stage === (testStage ?? "new-lead")) return;
  updateOnboarding((s) => ({ ...s, testStage: stage, timestamps: { ...s.timestamps, lifecycleSetAt: timestamps.lifecycleSetAt ?? Date.now() } }));
  track("lifecycle_stage_set", { stage, from });
}

type LifecycleStepProps = {
  /** The test chat's stage now. */
  stage: LifecycleStageId;
  /** Which guide shows it, for the video analytics. */
  from: "home_guide" | "inbox_guide";
  /** A chip was picked. The screen moves the chat with moveTestStage. */
  onPick: (stage: LifecycleStageId) => void;
  /** "Skip tip": folds the tip without setting a stage. Left out for a done tip opened again: its chevron closes it. */
  onSkip?: () => void;
};

/** One radio group across every stage, so arrow keys move through all of them. Cold Lead carries the "Lost" tag. */
const OPTIONS = LIFECYCLE_STAGES.map((item) => ({
  value: item.id,
  label: item.label,
  media: <span aria-hidden>{item.emoji}</span>,
  tag: "lost" in item ? "Lost" : undefined,
}));

export function LifecycleStep({ stage, from, onPick, onSkip }: LifecycleStepProps) {
  return (
    <div className="flex flex-col">
      <p className="text-body text-pretty text-text-secondary">{LIFECYCLE_STEP.line}</p>
      <ChoiceGroup
        type="radio"
        layout="chips"
        size="sm"
        legend={LIFECYCLE_STEP.question}
        value={stage}
        onChange={onPick}
        options={OPTIONS}
        className="mt-2"
      />
      {/* The hint and "Skip tip" share one row, so the tip stays short enough to fit the guide without a scroll. */}
      {(stage === "new-lead" || onSkip) && (
        <div className="mt-1 flex min-h-8 flex-wrap items-center justify-between gap-x-3">
          {stage === "new-lead" && <p className="text-body text-text-secondary">{LIFECYCLE_STEP.hint}</p>}
          {onSkip && (
            <Button size="sm" variant="ghost" onClick={onSkip} className="-me-3.5 ms-auto">
              Skip tip
            </Button>
          )}
        </div>
      )}
      <VideoCard video={LIFECYCLE_VIDEO} layout="overlay" className="mt-2" onPlay={() => track("video_opened", { video: "lifecycle", from })} />
    </div>
  );
}
