/** The setup guide: a tab of the side panel right of the chat from 1280px, a folded bar above the Inbox under 1280px. */
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/primitives/button";
import { Icon } from "@/components/primitives/icon";
import { ChecklistGroup, ChecklistItem, type ChecklistAction, type ChecklistStatus } from "@/components/onboarding/checklist-item";
import { ProgressIndicator } from "@/components/onboarding/progress-indicator";
import { StatusBanner } from "@/components/onboarding/status-banner";
import { ACCOUNT_REVIEW, AI_AGENT, currentGuideStep, LIFECYCLE_STEP, WEBSITE_STEP, type GuideStep, type GuideStepId } from "@/lib/onboarding-rules";
import { AiAgentStep } from "../_shared/ai-agent-step";
import { LifecycleStep } from "../_shared/lifecycle-step";
import { WaitingRow } from "@/screens/_shared/message-preview";
import { PrototypeNote, type NotePlace } from "../_shared/prototype-note";
import { InviteTeamCard } from "../_shared/invite-team-card";
import { TextLink } from "@/components/primitives/text-link";
import { useInboxChannel, type InboxChannel } from "./inbox-frame/channel";
import { TIMES, type FlowState } from "./flow";

export type GuideHandlers = {
  /** Website Chat's step: get the website code. Shows a prototype note. */
  onShare: () => void;
  /** The AI Agent step's button. */
  onTurnOnAiAgent: () => void;
  /** A stage chip in the Lifecycle step: moves the test chat to that stage. */
  onMoveStage: (stage: FlowState["stage"]) => void;
  /** Folds the Lifecycle tip and opens the current step: "Skip tip", or a click on the folded current step. */
  onFoldTip: () => void;
  /** Opens the folded Lifecycle tip again, and folds the current step. */
  onOpenTip: () => void;
  /** Opens the done tip again, to watch the video or change the stage. */
  onReopenTip: () => void;
  onChatWithTeam: () => void;
  /** "Invite teammates" in the invite line. */
  onInvite: () => void;
  /** The prototype note for a place, shown under the button that asked for it. */
  noteAt: (at: NotePlace) => string;
};

type Step = {
  /** A counted step, or the uncounted Lifecycle tip. */
  id: GuideStepId | "lifecycle";
  title: string;
  status: Exclude<ChecklistStatus, "error" | "locked">;
  description?: string;
  action?: ChecklistAction;
  body?: ReactNode;
  /** Set on the current step while the tip is open: it shows folded, and a click opens it. */
  onOpen?: () => void;
  /** Forces the body open: the done tip, opened again. */
  expanded?: boolean;
};

/** A done step whose evidence is only a time, "10:42": the time sits at the end of the title row, saving a line. */
const TIME_ONLY = /^\d{1,2}:\d{2}$/;

/** The id of the bar's Show steps button, so the rail can move focus to it. */
export const GUIDE_BAR_TOGGLE = "guide-bar-toggle";

type SetupGuideProps = GuideHandlers & {
  state: FlowState;
  /** From the setup answers, for the website and AI Agent steps. */
  website: string;
  /** The steps from guideSteps(), shared with Home. */
  steps: GuideStep[];
  /** Steps finished on Home. They count in the progress but are left off this list. */
  doneElsewhere?: readonly GuideStepId[];
  /** The invite line for teams of 11 or more after the first reply, from inviteNudge(). Not a counted step. */
  invite: { line: string; action: string } | null;
  /** The Lifecycle tip, not counted: shown after the reply, or when "Show stages" asks for it. done: a stage was set. folded: skipped or set aside. */
  tip: { shown: boolean; done: boolean; folded: boolean; reopened: boolean };
} & (
    | {
        /** dock: the guide tab of the side panel, from 1280px. */
        layout: "dock";
        /** Hides the guide. The panel switches to Contact details, or closes when no chat is open. */
        onHide: () => void;
        open?: never;
        onOpenChange?: never;
      }
    | {
        /** bar: a folded bar above the Inbox, under 1280px. */
        layout: "bar";
        /** The bar's steps are showing. */
        open: boolean;
        onOpenChange: (open: boolean) => void;
        onHide?: never;
      }
  );

/** Both layouts render in source order where they show, so the reading order matches the screen. CSS shows one at a time. */
export function SetupGuide({ state, website, steps, doneElsewhere = [], invite, tip, layout, open = false, onOpenChange, onHide, ...handlers }: SetupGuideProps) {
  const id = useId();
  const channel = useInboxChannel();
  const ids = { title: `${id}-title`, body: `${id}-body` };
  const done = steps.filter((step) => step.done).length;
  const progress = `${done} of ${steps.length}`;
  const replied = state.phase === "replied";
  const bar = layout === "bar";
  return (
    <section
      aria-labelledby={ids.title}
      className={cn("flex-col bg-bg-surface", bar ? "flex shrink-0 border-b border-border-subtle xl:hidden" : "flex min-h-0 flex-1")}
    >
      <GuideHeader bar={bar} progress={progress} open={open} onOpenChange={onOpenChange} onHide={onHide} bodyId={ids.body} titleId={ids.title} />
      {/* The dock body reserves the scrollbar gutter, so a scrollbar appearing never shifts the layout. Its end padding is 4px because the 15px gutter already gives room. From 1280px the Prototype pill sits bottom left, so nothing here needs room for it, and a guide that fits never scrolls. */}
      <div id={ids.body} className={cn("flex-col gap-3", bar ? "px-4 pt-2 pb-4" : "min-h-0 flex-1 scroll-stable py-4 ps-4 pe-1", !bar || open ? "flex" : "hidden")}>
        <ProgressIndicator
          value={done}
          max={steps.length}
          label={replied ? doneLabel(done, steps.length) : progress}
          aria-label="Setup progress"
        />
        <ChecklistGroup aria-label="Setup steps">
          {withTip(buildSteps({ phase: state.phase, stage: state.stage, chatOpen: state.chatOpen, steps, channel, website, handlers }).filter((step) => !(doneElsewhere as readonly string[]).includes(step.id)), tip, state.stage, handlers).map((step) => (
            // data-guide-step lets "Show stages" in the chat find the visible guide's Lifecycle tip.
            <div key={step.id} data-guide-step={step.id} className="scroll-mt-4">
              <ChecklistItem
                layout="compact"
                title={step.title}
                status={step.status}
                description={TIME_ONLY.test(step.description ?? "") ? undefined : step.description}
                aside={TIME_ONLY.test(step.description ?? "") ? step.description : undefined}
                action={step.action}
                kind={step.id === "lifecycle" ? "tip" : "step"}
                tag={step.id === "lifecycle" ? "Tip" : undefined}
                onOpen={step.onOpen}
                bodyOpen={step.expanded}
              >
                {step.body}
              </ChecklistItem>
            </div>
          ))}
        </ChecklistGroup>
        {/* All done: the setup ends with the next useful thing, inviting the team, and a way back to Home. */}
        {done === steps.length && (
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-label font-semibold text-text-strong">You&rsquo;re all set 🎉</p>
              <p className="text-caption text-text-secondary">Customers can write to you now. Next, bring in your team.</p>
            </div>
            <InviteTeamCard domain={website || "yourshop.com"} from="inbox_all_done" compact />
            <TextLink tone="quiet" href="/home">
              Back to Home
            </TextLink>
          </div>
        )}
        {invite && done !== steps.length && (
          <div className="flex flex-col items-start gap-2 border-t border-border-subtle pt-3">
            <p className="text-body text-pretty text-text-secondary">{invite.line}</p>
            <Button size="sm" onClick={handlers.onInvite}>
              {invite.action}
            </Button>
            <PrototypeNote text={handlers.noteAt("invite")} className="w-full" />
          </div>
        )}
      </div>
    </section>
  );
}

type GuideHeaderProps = {
  bar: boolean;
  progress: string;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onHide?: () => void;
  bodyId: string;
  /** The guide's heading, which names the section. */
  titleId: string;
};

/** bar: the folded bar with its Show steps toggle. dock: the panel header with Hide guide. */
function GuideHeader({ bar, progress, open, onOpenChange, onHide, bodyId, titleId }: GuideHeaderProps) {
  if (bar) {
    return (
      <div className="flex items-center gap-3 px-4 py-2">
        <h2 id={titleId} className="flex-1 text-label font-semibold text-text-strong">
          Setup guide, {progress}
        </h2>
        <Button
          id={GUIDE_BAR_TOGGLE}
          size="sm"
          variant="ghost"
          iconEnd={open ? "chevron-down" : "chevron-right"}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => onOpenChange?.(!open)}
        >
          {open ? "Hide steps" : "Show steps"}
        </Button>
      </div>
    );
  }
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border-subtle ps-3 pe-2">
      <Icon name="book-saved" size="md" className="text-ai" />
      <h2 id={titleId} className="flex-1 text-large font-semibold text-text-strong">
        Setup guide
      </h2>
      <Button size="sm" variant="ghost" onClick={onHide}>
        Hide guide
      </Button>
    </div>
  );
}

/**
 * "2 of 4 done", or "All done". No minutes: a time counted from sign-up includes every pause, so it can only make a
 * careful user feel slow. Time to first reply is measured in analytics, not shown.
 */
function doneLabel(done: number, total: number) {
  return done === total ? "All done" : `${done} of ${total} done`;
}

type BuildInput = {
  phase: FlowState["phase"];
  /** The test chat's lifecycle stage, marked in the Lifecycle step. */
  stage: FlowState["stage"];
  /** The test chat is open, so the reply box is on screen. */
  chatOpen: boolean;
  /** The one step in progress, from currentGuideStep(). Every other step not done is to do. */
  current?: GuideStepId | null;
  steps: GuideStep[];
  channel: InboxChannel;
  website: string;
  handlers: GuideHandlers;
};

/**
 * The steps from guideSteps(), drawn compact. Done steps show their evidence, the step being worked on its body.
 * Connect and Reply come from this screen's flow. Website and AI Agent open after the first reply.
 */
function buildSteps(input: BuildInput): Step[] {
  const current = currentGuideStep(input.steps);
  return input.steps.map((step) => STEP_BUILDERS[step.id](step, { ...input, current }));
}

const doneStep = (step: GuideStep, description: string): Step => ({ id: step.id, title: step.title, status: "completed", description });
const todoStep = (step: GuideStep): Step => ({ id: step.id, title: step.title, status: "todo" });

function connectStep(step: GuideStep, { phase, handlers }: BuildInput): Step {
  if (step.done) return doneStep(step, TIMES.message);
  const body =
    phase === "review" ? (
      <>
        <StatusBanner
          tone="warning"
          title="Your account is under review"
          description={ACCOUNT_REVIEW}
          action={{ label: "Chat with our team", onClick: handlers.onChatWithTeam }}
        />
        <PrototypeNote text={handlers.noteAt("task")} />
      </>
    ) : (
      <WaitingRow />
    );
  return { id: step.id, title: step.title, status: "in-progress", body };
}

function replyStep(step: GuideStep, { current, chatOpen }: BuildInput): Step {
  if (step.done) return doneStep(step, TIMES.reply);
  if (current !== step.id) return todoStep(step);
  return { id: step.id, title: step.title, status: "in-progress", body: chatOpen ? "Type below and press Enter." : "Open the chat in Unassigned to reply." };
}

/**
 * The Lifecycle tip goes right after Reply. It is not a counted step and never blocks the next one: it stays open until
 * a stage is set, then folds to its one line.
 */
function withTip(built: Step[], tip: SetupGuideProps["tip"], stage: FlowState["stage"], handlers: GuideHandlers): Step[] {
  if (!tip.shown) return built;
  // One open item at a time. While the tip is open, the current step shows folded, one click away.
  // A done tip folds to its result line. Its chevron opens it again, with a Close button, for the video or another stage.
  const open = tip.done ? tip.reopened : !tip.folded;
  const title = LIFECYCLE_STEP.title;
  // A reopened done tip closes from the same chevron that opened it, so it has no Skip button.
  const body = (skippable = true) => (
    <LifecycleStep stage={stage} from="inbox_guide" onPick={handlers.onMoveStage} onSkip={skippable ? handlers.onFoldTip : undefined} />
  );
  const item: Step = tip.done
    ? tip.reopened
      ? { id: "lifecycle", title, status: "completed", description: LIFECYCLE_STEP.done(stage), expanded: true, onOpen: handlers.onFoldTip, body: body(false) }
      : { id: "lifecycle", title, status: "completed", description: LIFECYCLE_STEP.done(stage), onOpen: handlers.onReopenTip }
    : open
      ? { id: "lifecycle", title, status: "in-progress", body: body() }
      : { id: "lifecycle", title, status: "in-progress", onOpen: handlers.onOpenTip };
  const steps = open ? built.map((step) => (step.status === "in-progress" ? { ...step, onOpen: handlers.onFoldTip } : step)) : built;
  const at = steps.findIndex((step) => step.id === "reply") + 1;
  return [...steps.slice(0, at), item, ...steps.slice(at)];
}

function websiteStep(step: GuideStep, { current, website, handlers }: BuildInput): Step {
  if (step.done) return doneStep(step, `A visitor wrote on ${website}.`);
  if (current !== step.id) return todoStep(step);
  return {
    id: step.id,
    title: step.title,
    status: "in-progress",
    body: (
      <div className="flex flex-col items-start gap-2">
        <p>{WEBSITE_STEP.line}</p>
        <Button size="sm" variant="primary" onClick={handlers.onShare}>
          {WEBSITE_STEP.action}
        </Button>
        <PrototypeNote text={handlers.noteAt("website")} className="w-full" />
      </div>
    ),
  };
}

function aiAgentStep(step: GuideStep, { current, website, handlers }: BuildInput): Step {
  if (step.done) return doneStep(step, AI_AGENT.done(website));
  if (current !== step.id) return todoStep(step);
  return {
    id: step.id,
    title: step.title,
    status: "in-progress",
    body: (
      <AiAgentStep
        website={website}
        action={
          <Button size="sm" variant="ai" iconStart="ai-agent" onClick={handlers.onTurnOnAiAgent}>
            {AI_AGENT.action}
          </Button>
        }
        note={<PrototypeNote text={handlers.noteAt("ai")} className="w-full" />}
      />
    ),
  };
}

const STEP_BUILDERS: Record<GuideStepId, (step: GuideStep, input: BuildInput) => Step> = {
  connect: connectStep,
  reply: replyStep,
  website: websiteStep,
  "ai-agent": aiAgentStep,
};
