/**
 * The onboarding checklist on Home, in respond.io's card style.
 * The steps come from guideSteps() in onboarding-rules, the same rule the Inbox guide uses. Each ticks on its own event.
 * The step to work on opens by itself. Later steps open on a click and show what they hold, with a line on when they unlock.
 */
import { useState, type ReactNode } from "react";
import { ChecklistItem } from "@/components/onboarding/checklist-item";
import { currentGuideStep, type GuideStep, type GuideStepId } from "@/lib/onboarding-rules";

/** Home's own view of the flow before the first reply. "inbox" from the store folds into received. */
export type HomePhase = "home" | "waiting" | "problem" | "received";

/** The id on the current task, so Home can move focus to its button after a state change. */
export const CURRENT_TASK_ID = "current-task";

/**
 * Which steps are open. The current step opens by itself and stays open when another row opens, so the task never
 * hides. Done steps open and close on their own. Choices reset when a new step becomes current.
 */
function useOpenSteps(current: GuideStepId | null) {
  const [choice, setChoice] = useState<{ current: GuideStepId | null; open: Partial<Record<GuideStepId, boolean>> }>({ current, open: {} });
  const choices = choice.current === current ? choice.open : {};
  const isOpen = (step: GuideStepId) => choices[step] ?? step === current;
  const toggle = (step: GuideStepId, next: boolean) => setChoice({ current, open: { ...choices, [step]: next } });
  return [isOpen, toggle] as const;
}

type SetupGuideProps = {
  steps: GuideStep[];
  /** The evidence line under each done step's title. */
  doneLines: Partial<Record<GuideStepId, string>>;
  /** The body of each step when open. */
  bodies: Record<GuideStepId, ReactNode>;
  /** The picture on the right of the current step, such as the QR code. */
  media?: ReactNode;
};

export function SetupGuide({ steps, doneLines, bodies, media }: SetupGuideProps) {
  const current = currentGuideStep(steps);
  const [isOpen, toggle] = useOpenSteps(current);

  return (
    <ol aria-label="Onboarding checklist" className="flex flex-col gap-3">
      {steps.map((step) => (
        <li key={step.id}>
          <ChecklistItem
            title={step.title}
            status={step.done ? "completed" : step.id === current ? "in-progress" : "todo"}
            description={step.done ? doneLines[step.id] : undefined}
            // A row with no body never opens, so no step opens onto an empty panel.
            expanded={bodies[step.id] ? isOpen(step.id) : false}
            onExpandedChange={(next) => toggle(step.id, next)}
            media={step.id === current ? media : undefined}
          >
            {step.id === current ? (
              <div id={CURRENT_TASK_ID} className="flex flex-col gap-4">
                {bodies[step.id]}
              </div>
            ) : (
              bodies[step.id]
            )}
          </ChecklistItem>
        </li>
      ))}
    </ol>
  );
}
