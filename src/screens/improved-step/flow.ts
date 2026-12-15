/** State machine for the first-message screen: phases, Inbox views, open chat, banner and checklist steps. */
import { TEST_MESSAGE_TIME, TEST_REPLY_TIME } from "@/lib/onboarding-store";
import { LIFECYCLE_STAGES } from "@/lib/onboarding-rules";

export type View = "all" | "mine" | "unassigned";

/**
 * Where the new user stands.
 * - waiting: the channel is set up, no message yet.
 * - review: the account is under review, so messages cannot arrive.
 * - arrived: the first message is in Unassigned.
 * - replied: the user replied, so the chat is assigned to them.
 */
export type Phase = "waiting" | "review" | "arrived" | "replied";

/** respond.io's default lifecycle stages, shared with Home through onboarding-rules. */
export const STAGES = LIFECYCLE_STAGES;

export type StageId = (typeof STAGES)[number]["id"];

export const stageOf = (id: StageId) => STAGES.find((stage) => stage.id === id) ?? STAGES[0];

/** The panel right of the chat, picked from the tab strip. null when the user hides it. */
export type SidePanel = "guide" | "contact" | null;

export type FlowState = {
  phase: Phase;
  view: View;
  /** True once the user picks a view. Until then the empty Inbox shows the first-run text. */
  viewPicked: boolean;
  chatOpen: boolean;
  /** The test page is open and the message is on its way. */
  sending: boolean;
  replies: string[];
  banner: "arrived" | "replied" | null;
  /** The setup guide on the first visit. Contact details after the first reply. */
  panel: SidePanel;
  /** When the first reply went out, in epoch milliseconds. The guide shows the time from sign-up. */
  repliedAt: number | null;
  /** The test contact's lifecycle stage. Every new chat starts as New Lead. */
  stage: StageId;
  /** Each stage change, with the number of replies sent before it, so the thread shows it in order. */
  stageLog: { stage: StageId; after: number }[];
  /** The user closed the lifecycle note under the first system line. */
  stageNoteDismissed: boolean;
  /** How this visit started: direct, or from Home with the chat open. Reset goes back to it. */
  entry: "direct" | "home";
  /** Text for the screen reader live region. */
  announcement: string;
};

export type FlowAction =
  | { type: "testPageOpened" }
  | { type: "messageArrived" }
  | { type: "reviewStarted" }
  | { type: "replySent"; text: string; at: number }
  | { type: "enteredFromHome" }
  /**
   * The message arrived earlier, and the user came another way, such as the rail's Inbox icon. The Inbox opens
   * as it would for any new chat: Mine, the arrival banner, and Mine pointing to Unassigned.
   */
  | { type: "arrivalRestored" }
  /** The user replied on an earlier visit. The store keeps the reply, so the thread and the steps come back as they were. */
  | { type: "replyRestored"; text: string; at: number; fromHome: boolean }
  /** Prototype only: back to the arrived message with the chat open and no reply, to try the reply again. */
  | { type: "replyReset" }
  | { type: "viewSelected"; view: View }
  | { type: "chatOpened" }
  | { type: "bannerDismissed" }
  | { type: "panelSelected"; panel: SidePanel }
  | { type: "stagePicked"; stage: StageId }
  | { type: "stageNoteDismissed" }
  /** Back to how this visit started: the arrived chat when Home sent the user, the waiting Inbox otherwise. */
  | { type: "reset" };

export const VISITOR = { name: "Test visitor", initials: "TV", message: "Hi, do you deliver to Nasr City?" } as const;
export const USER = { name: "Mohammed", initials: "M" } as const;
export const TIMES = { message: TEST_MESSAGE_TIME, reply: TEST_REPLY_TIME } as const;
export const TEST_PAGE_URL = "https://nilewood-home.example/test-chat";
/** Contact details for the test visitor. Fictional. */
export const CONTACT = { id: "100245", country: "Egypt", countryCode: "EG", language: "English" } as const;

export const VIEWS: { id: View; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mine", label: "Mine" },
  { id: "unassigned", label: "Unassigned" },
];

export const initialState: FlowState = {
  phase: "waiting",
  view: "mine",
  viewPicked: false,
  chatOpen: false,
  sending: false,
  replies: [],
  banner: null,
  panel: "guide",
  repliedAt: null,
  stage: "new-lead",
  stageLog: [],
  stageNoteDismissed: false,
  entry: "direct",
  announcement: "",
};

const hasMessage = (phase: Phase) => phase === "arrived" || phase === "replied";

/** Chats per view. The one test chat sits in Unassigned until the user replies, then in Mine. */
export function viewCounts(phase: Phase): Record<View, number> {
  if (phase === "arrived") return { all: 1, mine: 0, unassigned: 1 };
  if (phase === "replied") return { all: 1, mine: 1, unassigned: 0 };
  return { all: 0, mine: 0, unassigned: 0 };
}

/**
 * True when the test chat moved to Mine while the user looked at Unassigned. The row stays in Unassigned for
 * the session with a "Moved to Mine" note, so nothing leaves the screen under the cursor.
 */
export const movedToMine = ({ phase, view }: Pick<FlowState, "phase" | "view">) => phase === "replied" && view === "unassigned";

/** True when the current view lists the test chat. */
export function listsChat(state: Pick<FlowState, "phase" | "view">) {
  return viewCounts(state.phase)[state.view] > 0 || movedToMine(state);
}

/**
 * The state when Home sends the user here with the chat open. Home already showed "Verified", so there is
 * no waiting phase and no banner. Unassigned is selected, because that view holds the chat.
 */
export const homeEntryState: FlowState = {
  ...initialState,
  phase: "arrived",
  view: "unassigned",
  viewPicked: true,
  chatOpen: true,
  entry: "home",
};

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "testPageOpened":
      return state.phase === "waiting" ? { ...state, sending: true } : state;
    case "messageArrived":
      return arrive(state);
    case "reviewStarted":
      return startReview(state);
    case "replySent":
      return replySent(state, action.text, action.at);
    case "enteredFromHome":
    case "arrivalRestored":
    case "replyRestored":
      return restore(action);
    case "viewSelected":
      return selectView(state, action.view);
    case "chatOpened":
      return openChat(state);
    case "stagePicked":
      return pickStage(state, action.stage);
    case "reset":
      return state.entry === "home" ? homeEntryState : initialState;
    case "replyReset":
      return { ...homeEntryState, entry: state.entry, panel: state.panel, announcement: "The reply is reset. Reply to the test message again." };
    default:
      return layoutChange(state, action);
  }
}

/** How the screen starts when something already happened on an earlier visit or on Home. */
function restore(action: Extract<FlowAction, { type: "enteredFromHome" | "arrivalRestored" | "replyRestored" }>): FlowState {
  if (action.type === "enteredFromHome") return homeEntryState;
  if (action.type === "arrivalRestored") return arrive(initialState);
  return {
    ...homeEntryState,
    phase: "replied",
    view: "mine",
    replies: [action.text],
    repliedAt: action.at,
    entry: action.fromHome ? "home" : "direct",
  };
}

/** Actions that only open, close or dismiss a part of the screen. */
function layoutChange(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "bannerDismissed":
      return { ...state, banner: null };
    case "panelSelected":
      return { ...state, panel: action.panel };
    case "stageNoteDismissed":
      return { ...state, stageNoteDismissed: true };
    default:
      return state;
  }
}

/** The test message arrives. The view and the open chat stay as they are: nothing moves under the cursor. */
function arrive(state: FlowState): FlowState {
  if (state.phase !== "waiting") return state;
  return {
    ...state,
    phase: "arrived",
    sending: false,
    banner: "arrived",
    announcement: `Your first message is here, from ${VISITOR.name}. It is waiting in Unassigned.`,
  };
}

function startReview(state: FlowState): FlowState {
  if (state.phase !== "waiting") return state;
  return { ...state, phase: "review", sending: false, announcement: "Your account is under review. Messages cannot arrive yet." };
}

/** A new stage updates the chip and adds a system line to the thread. The same stage changes nothing. */
function pickStage(state: FlowState, stage: StageId): FlowState {
  if (stage === state.stage) return state;
  return {
    ...state,
    stage,
    stageLog: [...state.stageLog, { stage, after: state.replies.length }],
    announcement: `Lifecycle Stage changed to ${stageOf(stage).label}.`,
  };
}

/** Opening the chat is the user's own action, so it may change the view. It also settles the arrival banner. */
function openChat(state: FlowState): FlowState {
  if (!hasMessage(state.phase)) return state;
  const view = listsChat(state) ? state.view : homeView(state.phase);
  return { ...state, chatOpen: true, view, viewPicked: true, banner: state.banner === "arrived" ? null : state.banner };
}

/** The view the test chat lives in. */
const homeView = (phase: Phase): View => (phase === "replied" ? "mine" : "unassigned");

/**
 * The first reply. The view does not change: the chat stays open where the user replied, and the counts move.
 * The guide tab stays selected for the success moment, unless the user had hidden the panel.
 */
function replySent(state: FlowState, text: string, at: number): FlowState {
  if (!hasMessage(state.phase)) return state;
  const replies = [...state.replies, text];
  if (state.phase === "replied") return { ...state, replies };
  return {
    ...state,
    phase: "replied",
    replies,
    chatOpen: true,
    banner: "replied",
    panel: state.panel === null ? null : "guide",
    repliedAt: at,
    announcement: "Reply sent. The chat is assigned to you, so it is now in Mine.",
  };
}

function selectView(state: FlowState, view: View): FlowState {
  const next = { ...state, view, viewPicked: true };
  return { ...next, chatOpen: state.chatOpen && listsChat(next) };
}
