"use client";

/** The improved first-message step: the Inbox first run with the setup guide, driven by the flow reducer. */
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { StatusBanner } from "@/components/onboarding/status-banner";
import { cn } from "@/lib/cn";
import { Button } from "@/components/primitives/button";
import { getTrackedEvents, secondsSince, track, type AnalyticsEvents } from "@/lib/analytics";
import { getOnboarding, resetReply, stampOnboarding, updateOnboarding, useOnboarding, type ChannelId, type OnboardingState } from "@/lib/onboarding-store";
import { InboxEmpty, inboxEmptyKey } from "./inbox-empty";
import { ChannelProvider, describeChannel } from "./inbox-frame/channel";
import { AI_AGENT, currentGuideStep, guideSteps, WEBSITE_STEP } from "@/lib/onboarding-rules";
import {
  flowReducer,
  initialState,
  listsChat,
  TEST_PAGE_URL,
  TIMES,
  viewCounts,
  VISITOR,
  type FlowState,
  type SidePanel as Panel,
  type View,
} from "./flow";
import { AppRail } from "./inbox-frame/app-rail";
import { ChatList } from "./inbox-frame/chat-list";
import { ContactPanel } from "./inbox-frame/contact-panel";
import { Conversation } from "./inbox-frame/conversation";
import { SidePanel, sideTabId } from "./inbox-frame/side-panel";
import { ViewList } from "./inbox-frame/view-list";
import { PILL_CLEARANCE, PrototypeControls } from "../_shared/prototype-controls";
import { useNote, type NotePlace } from "../_shared/prototype-note";
import { TrialBanner } from "../_shared/trial-banner";
import { useInviteNudge } from "../_shared/use-invite-nudge";
import { moveTestStage } from "../_shared/lifecycle-step";
import { SetupGuide } from "./setup-guide";

/** The first match that is on screen. Both guide layouts render, and CSS shows one, so a plain query can find the hidden one. */
function visible<T extends HTMLElement = HTMLElement>(selector: string) {
  return [...document.querySelectorAll<T>(selector)].find((element) => element.offsetParent !== null) ?? null;
}

/** How long the simulated visitor takes to send the test message after the test page opens. */
const SEND_DELAY_MS = 1200;

/** The line under the filter row. It explains assignment where the chat waits and where it lands. */
function viewHint({ phase, view }: FlowState) {
  if (phase === "arrived" && view === "unassigned") return "New chats wait in Unassigned until someone replies.";
  return null;
}

type OpenSource = AnalyticsEvents["first_conversation_opened"]["source"];

type TopStripProps = {
  banner: FlowState["banner"];
  onOpenChat: () => void;
  onDismiss: () => void;
  onChecklist: () => void;
  onNote: (text: string, at: NotePlace) => void;
  note: string;
};

/**
 * The row at the top of the Inbox. It holds the trial strip, and the first-message and first-reply banners take its place.
 * All three sit in one grid cell from the first paint, and only one is visible, so the row is always as tall as the
 * tallest of them at every width. A banner coming or going never moves the Inbox under the cursor.
 */
function TopStrip({ banner, onOpenChat, onDismiss, onChecklist, onNote, note }: TopStripProps) {
  const layer = (shown: boolean) => cn("col-start-1 row-start-1 grid", shown ? "visible" : "invisible");
  return (
    <div className="grid shrink-0">
      <div className={layer(banner === null)} aria-hidden={banner !== null}>
        <TrialBanner onChecklist={onChecklist} onNote={onNote} note={note} />
      </div>
      <div className={layer(banner === "arrived")} aria-hidden={banner !== "arrived"}>
        <StatusBanner
          layout="page"
          tone="success"
          title="Your first message is here"
          description={`From ${VISITOR.name}, ${TIMES.message}`}
          secondaryAction={{ label: "Open it", onClick: onOpenChat }}
        />
      </div>
      <div className={layer(banner === "replied")} aria-hidden={banner !== "replied"}>
        <StatusBanner layout="page" tone="success" title="You replied to your first customer" onDismiss={onDismiss} />
      </div>
    </div>
  );
}

/**
 * The guide's steps, from the same rule as Home. Steps 1 and 2 tick from this screen's flow, the rest from the store.
 * The AI Agent step opens after the first reply. Its first showing is tracked once per run, with the prototype note.
 */
function useGuideSteps(state: FlowState, onboarding: OnboardingState, channel: ChannelId, showNote: (text: string, at: NotePlace) => void) {
  const aiAgentOn = (onboarding.timestamps.aiAgentOnAt ?? null) !== null;
  const steps = guideSteps({
    channel,
    website: onboarding.answers.website,
    messageArrived: state.phase === "arrived" || state.phase === "replied" || onboarding.timestamps.firstReplyAt !== null,
    replied: state.phase === "replied" || onboarding.timestamps.firstReplyAt !== null,
    websiteLive: (onboarding.timestamps.websiteLiveAt ?? null) !== null,
    aiAgentOn,
  });
  const aiShown = state.phase === "replied" && currentGuideStep(steps) === "ai-agent";
  useEffect(() => {
    if (!aiShown || getTrackedEvents().some((entry) => entry.event === "ai_agent_preview_shown")) return;
    track("ai_agent_preview_shown", { channel, from: "inbox" });
    showNote(AI_AGENT.note, "ai");
  }, [aiShown, channel, showNote]);
  return { steps, stepsDoneCount: steps.filter((step) => step.done).length };
}

export function ImprovedStep() {
  const [state, dispatch] = useReducer(flowReducer, initialState);
  const [, showNote, noteAt] = useNote();
  const [barOpen, setBarOpen] = useState(false);
  /** "Show stages" asked for the Lifecycle tip before the reply, which otherwise opens it. */
  const [tipAsked, setTipAsked] = useState(false);
  /** The tip was skipped or set aside for the current step. Picking a stage also folds it, as done. */
  const [tipFolded, setTipFolded] = useState(false);
  /** The done tip was opened again from its chevron or "Show stages". It stays open until Close. */
  const [tipReopened, setTipReopened] = useState(false);
  const onboarding = useOnboarding();
  /** The channel picked on /channels. Read only. A direct visit has none, so the Inbox shows Website Chat. */
  const channel = describeChannel(onboarding.channel);
  const { steps, stepsDoneCount } = useGuideSteps(state, onboarding, channel.id, showNote);
  const router = useRouter();
  const replied = state.phase === "replied" || onboarding.timestamps.firstReplyAt !== null;
  const { invite, onInvite } = useInviteNudge(onboarding.answers.teamSize, replied, "inbox", showNote);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const sendTimer = useRef<number | undefined>(undefined);
  /** The timer that delivers the message reads the view at that moment, not when the test page opened. */
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });
  /** When the message arrived on a direct visit. Home visits use timestamps.verifiedAt from the store. */
  const arrivedAt = useRef<number | null>(null);
  const hasChat = listsChat(state);

  /**
   * Restores what already happened, before the first paint, so the waiting Inbox never flashes.
   * From "Open the chat" on Home: Unassigned with the chat open. Any other way in after the message: Mine with the arrival banner.
   */
  useLayoutEffect(() => {
    const stored = getOnboarding();
    const { firstReplyAt } = stored.timestamps;
    if (firstReplyAt !== null) {
      const text = stored.firstReplyText ?? "Thanks for your message.";
      dispatch({ type: "replyRestored", text, at: firstReplyAt, fromHome: stored.inboxEntry === "chat-open" });
      return;
    }
    if (stored.inboxEntry !== "chat-open") {
      if (stored.timestamps.verifiedAt !== null) dispatch({ type: "arrivalRestored" });
      return;
    }
    dispatch({ type: "enteredFromHome" });
    if (stored.timestamps.firstConversationOpenedAt === null) markChatOpened("proof_card");
  }, []);

  /** The test chat's stage from the store, after the entry above: Home's guide may have moved it already. */
  useLayoutEffect(() => {
    const { testStage } = getOnboarding();
    if (testStage && testStage !== "new-lead") dispatch({ type: "stagePicked", stage: testStage });
  }, []);

  /** Home's AI Agent step sends ?step=ai-agent: open the guide on that step once the chat is in place, then drop the query. */
  useEffect(() => {
    const url = new URL(window.location.href);
    const step = url.searchParams.get("step");
    if (step !== "ai-agent") return;
    url.searchParams.delete("step");
    const frame = window.requestAnimationFrame(() => {
      window.history.replaceState(window.history.state, "", url);
      showGuideStep(step);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  /** A stage change from the chat header or the guide. The store keeps it for Home, and the first one ticks the Lifecycle step. */
  function pickStage(stage: FlowState["stage"], from: "inbox_guide" | "chat_header") {
    flushSync(() => {
      dispatch({ type: "stagePicked", stage });
      moveTestStage(stage, from);
    });
  }

  /** A stage chip in the guide. The step ticks and closes, so focus moves to the next step's button in the visible guide. */
  function moveStageFromGuide(stage: FlowState["stage"]) {
    pickStage(stage, "inbox_guide");
    visible("[data-guide-step] button")?.focus();
  }

  /** "Show stages" in the chat: shows the Lifecycle tip, even before the reply, and brings it into view with focus on it. */
  function showStages() {
    flushSync(() => {
      setTipAsked(true);
      setTipFolded(false);
      setTipReopened(true);
    });
    showGuideStep("lifecycle");
  }

  /** Opens the guide and brings one step into view, with focus on its first button. */
  function showGuideStep(id: "lifecycle" | "ai-agent") {
    flushSync(() => {
      dispatch({ type: "panelSelected", panel: "guide" });
      setBarOpen(true);
    });
    const step = visible<HTMLElement>(`[data-guide-step="${id}"]`);
    step?.scrollIntoView({ block: "nearest" });
    (step?.querySelector<HTMLElement>("input:checked") ?? step?.querySelector<HTMLElement>("button") ?? step)?.focus({ preventScroll: true });
  }

  const messageTime = () => getOnboarding().timestamps.verifiedAt ?? arrivedAt.current;

  /** first_conversation_opened fires once per run, so it checks the store first. */
  function markChatOpened(source: OpenSource) {
    if (getOnboarding().timestamps.firstConversationOpenedAt !== null) return;
    track("first_conversation_opened", { source, seconds_since_message: secondsSince(messageTime()) });
    stampOnboarding({ firstConversationOpenedAt: Date.now() });
  }

  /**
   * Prototype only: undo the reply and what came after it, keep the arrived message, and put focus in the empty reply
   * box, so the reply can be tried again. No analytics: it is not a user event in the product.
   */
  function resetTheReply() {
    resetReply();
    flushSync(() => dispatch({ type: "replyReset" }));
    replyRef.current?.focus();
  }

  /** Opens the test chat, a user action, so it may select Unassigned. Focus goes to the reply box, the next thing to do. */
  function openChat(source: OpenSource) {
    flushSync(() => dispatch({ type: "chatOpened" }));
    markChatOpened(source);
    replyRef.current?.focus();
  }

  /** The message arrives. Nothing on screen moves: the banner and the counts tell the user where it is. */
  function messageArrives() {
    window.clearTimeout(sendTimer.current);
    if (stateRef.current.phase !== "waiting") return;
    arrivedAt.current = Date.now();
    dispatch({ type: "messageArrived" });
    track("first_message_banner_shown", { view_before: stateRef.current.view, view_of_chat: "unassigned" });
  }

  /**
   * Sends a reply. On phones the page scrolls, and the success banner that appears above would push the reply box
   * down. Scrolling back by the same amount keeps the box where the user is typing.
   */
  function sendReply(text: string) {
    const at = Date.now();
    const first = state.phase === "arrived";
    const before = replyRef.current?.getBoundingClientRect().top ?? 0;
    flushSync(() => dispatch({ type: "replySent", text, at }));
    const shift = (replyRef.current?.getBoundingClientRect().top ?? 0) - before;
    if (shift !== 0) window.scrollBy({ top: shift, behavior: "instant" });
    if (!first) return;
    const { signedUpAt } = getOnboarding().timestamps;
    track("first_reply_sent", { is_test: true, seconds_since_message: secondsSince(messageTime(), at), seconds_since_signup: secondsSince(signedUpAt, at) });
    updateOnboarding((s) => ({ ...s, firstReplyText: text, timestamps: { ...s.timestamps, firstReplyAt: at } }));
  }

  /** The prototype buttons stay enabled, so keyboard focus is never lost. Out of order, they explain why nothing happens. */
  function simulateMessage() {
    if (state.phase !== "waiting") return showNote("Reset first to run this again.");
    messageArrives();
  }

  /** Stands in for the visitor: the test message arrives a moment after the test page opens. */
  function openTestPage() {
    if (state.phase === "review") {
      showNote("Your account is under review. Messages arrive when it is done.", "empty");
      return;
    }
    dispatch({ type: "testPageOpened" });
    sendTimer.current = window.setTimeout(messageArrives, SEND_DELAY_MS);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(TEST_PAGE_URL);
      showNote("Link to the test page copied.", "empty");
    } catch {
      showNote(`Copy this link: ${TEST_PAGE_URL}`, "empty");
    }
  }

  function startReview() {
    if (state.phase !== "waiting") return showNote("Reset first to run this again.");
    window.clearTimeout(sendTimer.current);
    dispatch({ type: "reviewStarted" });
  }

  /** Back to how this visit started. Clears the reply stamp, and on a direct visit the open stamp too, so the events fire again. */
  function reset() {
    window.clearTimeout(sendTimer.current);
    arrivedAt.current = null;
    showNote("");
    dispatch({ type: "reset" });
    const cleared = { firstReplyAt: null, lifecycleSetAt: null, aiAgentOnAt: null, websiteLiveAt: null };
    stampOnboarding(state.entry === "home" ? cleared : { ...cleared, firstConversationOpenedAt: null });
    updateOnboarding((s) => ({ ...s, testStage: null }));
  }

  const selectView = (view: View) => dispatch({ type: "viewSelected", view });

  /** Contact details needs an open chat. Without one, the panel stays closed. */
  const panel: Panel = state.panel === "contact" && !state.chatOpen ? null : state.panel;

  /** Opens a panel, or closes it with null, then moves focus to the tab that now stands for it. */
  function selectPanel(next: Panel, focusTab = false) {
    flushSync(() => dispatch({ type: "panelSelected", panel: next }));
    if (focusTab) document.getElementById(sideTabId(next ?? "guide"))?.focus();
  }

  const hideGuide = () => selectPanel(state.chatOpen ? "contact" : null, true);
  const guide = {
    state,
    website: onboarding.answers.website,
    steps,
    // Steps finished on Home stay off this list: it shows what is left to do here. Progress still counts them.
    doneElsewhere: [
      ...(onboarding.aiAgentFrom === "home" ? (["ai-agent"] as const) : []),
      ...((onboarding.timestamps.websiteLiveAt ?? null) !== null ? (["website"] as const) : []),
    ],
    onShare: () => showNote(WEBSITE_STEP.note, "website"),
    noteAt,
    onTurnOnAiAgent: () => {
      updateOnboarding((s) => ({ ...s, aiAgentFrom: "inbox", timestamps: { ...s.timestamps, aiAgentOnAt: Date.now() } }));
      track("ai_agent_enabled", { knowledge_source: "website", channel: channel.id });
    },
    onMoveStage: moveStageFromGuide,
    tip: {
      shown: replied || tipAsked,
      done: (onboarding.timestamps.lifecycleSetAt ?? null) !== null,
      folded: tipFolded,
      reopened: tipReopened,
    },
    onFoldTip: () => {
      // The control that was clicked goes away, so focus moves into the step that opens.
      flushSync(() => {
        setTipFolded(true);
        setTipReopened(false);
      });
      visible('[data-guide-step]:not([data-guide-step="lifecycle"]) button')?.focus();
    },
    onOpenTip: () => setTipFolded(false),
    onReopenTip: () => setTipReopened(true),
    onChatWithTeam: () => showNote("In the product, this opens a chat with our support team.", "task"),
    invite,
    onInvite,
  };

  return (
    <ChannelProvider value={channel}>
      <div className="flex min-h-dvh md:h-dvh md:overflow-hidden">
        <AppRail done={stepsDoneCount} total={steps.length} />
        {/* Under 768px the page scrolls, and the bottom room keeps the reply box clear of the folded prototype controls. From 768px the panes fill the screen and the pill sits in the side panel's empty foot. */}
        <main className={cn("flex min-w-0 flex-1 flex-col", PILL_CLEARANCE, "md:pb-0")}>
          {/* Below 768px the rail is hidden, so this bar is the way back to Home. From 768px the rail's Setup link does it. */}
          <div className="flex border-b border-border-subtle px-4 py-2 md:hidden">
            <Button href="/home" transitionTypes={["back"]} variant="ghost" size="sm" iconStart="arrow-left" className="-ms-3">
              Back to Home
            </Button>
          </div>
          <TopStrip
            banner={state.banner}
            onOpenChat={() => openChat("banner")}
            onDismiss={() => dispatch({ type: "bannerDismissed" })}
            onChecklist={() => router.push("/home")}
            onNote={showNote}
            note={noteAt("trial")}
          />
          <SetupGuide layout="bar" open={barOpen} onOpenChange={setBarOpen} {...guide} />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row">
            <ViewList view={state.view} counts={viewCounts(state.phase)} onSelect={selectView} stage={state.stage} />
            <ChatList state={state} hasChat={hasChat} hint={viewHint(state)} onOpenChat={() => openChat("list")} />
            <Conversation
              chatOpen={state.chatOpen}
              assigned={state.phase === "replied"}
              replies={state.replies}
              empty={
                <InboxEmpty
                  state={state}
                  hasChat={hasChat}
                  onOpenTestPage={openTestPage}
                  onCopyLink={copyLink}
                  onSelectView={selectView}
                  onOpenChat={() => openChat("empty_state_link")}
                  note={noteAt("empty")}
                />
              }
              emptyKey={inboxEmptyKey({ state, hasChat })}
              side={
                <SidePanel
                  panel={panel}
                  chatOpen={state.chatOpen}
                  done={stepsDoneCount}
                  total={steps.length}
                  guide={<SetupGuide layout="dock" onHide={hideGuide} {...guide} />}
                  contact={<ContactPanel onHide={() => selectPanel(null, true)} />}
                  onSelect={(next) => dispatch({ type: "panelSelected", panel: next })}
                />
              }
              replyRef={replyRef}
              onSend={sendReply}
              lifecycle={{
                stage: state.stage,
                stageLog: state.stageLog,
                showNote: !state.stageNoteDismissed,
                onPick: (stage) => pickStage(stage, "chat_header"),
                onDismissNote: () => dispatch({ type: "stageNoteDismissed" }),
                onShowStages: showStages,
              }}
            />
          </div>
          <p role="status" className="sr-only">
            {state.announcement}
          </p>
        </main>
        <PrototypeControls
          place="inbox"
          actions={[
            // On a Home visit the message already arrived, so there is nothing to simulate.
            ...(state.entry === "home"
              ? []
              : [
                  { label: "Simulate first message", onClick: simulateMessage },
                  { label: "Simulate account review", onClick: startReview },
                ]),
            // Only when there is a reply to undo.
            ...(replied ? [{ label: "Reset the reply", onClick: resetTheReply }] : []),
          ]}
          onReset={reset}
        note={noteAt("controls")}
        />
      </div>
    </ChannelProvider>
  );
}
