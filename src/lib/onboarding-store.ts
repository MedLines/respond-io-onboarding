/**
 * Shared onboarding state for the prototype: the setup answers, the first channel, the flow phase and the
 * timestamps of each milestone. It lives in sessionStorage, so a reload or a jump between routes keeps it,
 * and a new tab starts fresh. Screens read it with useOnboarding() and change it with updateOnboarding().
 *
 * Read by: the setup screen at /, /home, and the Inbox at /improved-step.
 * All data is fictional. Nothing leaves the browser.
 */
import { useSyncExternalStore } from "react";

/** Where the user said customers message them today. Multi-select in setup step 2. */
export type CustomerPlace = "whatsapp" | "website" | "messenger" | "instagram" | "email" | "other";

/** How many people work at the organization, in respond.io's own ranges. Decides when "Invite teammates" shows. */
export type TeamSize = "1-10" | "11-50" | "51-200" | "200-plus";

/**
 * The channel the user set up. Covers every channel the catalog can connect: the five email
 * providers share "email", and both WhatsApp kinds share "whatsapp". Older sessions saved a subset
 * of these values, so they still load unchanged.
 */
export type ChannelId = "website-chat" | "whatsapp" | "messenger" | "instagram" | "telegram" | "tiktok" | "viber" | "line" | "wechat" | "email";

/**
 * Where the new user stands.
 * - setup: still answering the setup questions.
 * - home: on Home, no channel picked yet.
 * - waiting: the channel is set up, the test message has not arrived. Nothing is verified yet.
 * - problem: the account is under review, so messages cannot arrive yet.
 * - received: the test message arrived. The channel is verified.
 * - inbox: the user opened the chat in the Inbox. The Inbox owns the phases after this.
 */
export type OnboardingPhase = "setup" | "home" | "waiting" | "problem" | "received" | "inbox";

export type OnboardingAnswers = {
  businessName: string;
  /** Prefilled from the email domain. Empty when the user clears it. */
  website: string;
  /** True while the website still holds the value we filled in from the email. */
  websiteFromEmail: boolean;
  customerPlaces: CustomerPlace[];
  /** null until the user picks one. */
  teamSize: TeamSize | null;
};

/** Milestone times, in epoch milliseconds. Analytics reads them for "seconds since" properties. */
export type OnboardingTimestamps = {
  /** "Start onboarding" on the prototype start page stands in for sign-up. */
  signedUpAt: number | null;
  setupCompletedAt: number | null;
  /** Setup saved. The channel waits for a test message. */
  channelSetupAt: number | null;
  /** The test message arrived through the channel. */
  verifiedAt: number | null;
  /** The first chat opened. Set by whichever screen opens it first, so first_conversation_opened fires once. */
  firstConversationOpenedAt: number | null;
  /** Set by the Inbox when the first reply is delivered. */
  firstReplyAt: number | null;
  /** The user turned on the AI Agent from the setup guide. */
  aiAgentOnAt?: number | null;
  /** The user first moved the test chat to another lifecycle stage, from the guide or the chat header. */
  lifecycleSetAt?: number | null;
  /** The first real visitor wrote through Website Chat on the user's own site. Simulated in the prototype. */
  websiteLiveAt?: number | null;
};

/** The test message that verified the channel. The time is fictional, so every screen shows the same one. */
export type TestMessage = { text: string; time: string; channel: ChannelId };

/** respond.io's default lifecycle stages. Cold Lead is the lost stage. Labels and emoji are in onboarding-rules. */
export type LifecycleStageId = "new-lead" | "hot-lead" | "payment" | "customer" | "cold-lead";

export type OnboardingState = {
  version: 1;
  user: { name: string; email: string };
  answers: OnboardingAnswers;
  /** The channel the user connected. null before Connect. */
  channel: ChannelId | null;
  phase: OnboardingPhase;
  testMessage: TestMessage | null;
  /** The text of the user's first reply, so the Inbox shows the same thread after the user leaves and comes back. */
  firstReplyText?: string | null;
  /** True once Home showed the all-done celebration in this run, so it plays only once. */
  allDoneCelebrated?: boolean;
  /** The test chat's lifecycle stage, so Home and the Inbox show the same one. null means New Lead, where every chat starts. */
  testStage?: LifecycleStageId | null;
  /** Where the AI Agent was turned on. A step done on Home is left out of the Inbox guide, which only lists what is left there. */
  aiAgentFrom?: "home" | "inbox" | null;
  /** How the Inbox should open. "chat-open" means: open on the view that holds the test chat, with the chat open. */
  inboxEntry: "chat-open" | null;
  timestamps: OnboardingTimestamps;
};

export const USER = { name: "Mohammed", email: "med@nilewood.com" } as const;
export const TEST_MESSAGE_TEXT = "Hi, do you deliver to Nasr City?";
export const TEST_MESSAGE_TIME = "10:42";
/** The time the prototype shows for the first reply, on Home and in the Inbox. */
export const TEST_REPLY_TIME = "10:44";

const STORAGE_KEY = "rio-onboarding";
const FREE_MAIL = new Set(["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com", "proton.me"]);

/** The organization name we can guess from a work email: med@nilewood.com gives "Nilewood". "" for free mail providers. */
export function nameFromEmail(email: string) {
  const label = websiteFromEmail(email).split(".")[0] ?? "";
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : "";
}

/** The website we can guess from a work email, or "" for free mail providers. */
export function websiteFromEmail(email: string) {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return domain && !FREE_MAIL.has(domain) ? domain : "";
}

function createInitialState(): OnboardingState {
  const website = websiteFromEmail(USER.email);
  return {
    version: 1,
    user: { ...USER },
    answers: { businessName: nameFromEmail(USER.email), website, websiteFromEmail: website !== "", customerPlaces: [], teamSize: null },
    channel: null,
    phase: "setup",
    testMessage: null,
    testStage: null,
    aiAgentFrom: null,
    inboxEntry: null,
    timestamps: {
      signedUpAt: null,
      setupCompletedAt: null,
      channelSetupAt: null,
      verifiedAt: null,
      firstConversationOpenedAt: null,
      firstReplyAt: null,
      aiAgentOnAt: null,
      lifecycleSetAt: null,
      websiteLiveAt: null,
    },
  };
}

/** The state before anything happened. Also the server snapshot, so the static HTML renders the first-visit state. */
export const INITIAL_STATE: OnboardingState = createInitialState();

let current: OnboardingState | null = null;
const listeners = new Set<() => void>();

function isState(value: unknown): value is OnboardingState {
  return typeof value === "object" && value !== null && (value as { version?: unknown }).version === 1;
}

const PLACES = new Set<string>(["whatsapp", "website", "messenger", "instagram", "email", "other"]);
/** Team sizes saved by older versions, mapped to the current ranges. */
const OLD_TEAMS: Record<string, TeamSize> = {
  "1-10": "1-10",
  "just-me": "1-10",
  "2-10": "1-10",
  "11-20": "11-50",
  "21-50": "11-50",
  "11-50": "11-50",
  "51-200": "51-200",
  "51-plus": "51-200",
  "201-1000": "200-plus",
  "1000-plus": "200-plus",
  "200-plus": "200-plus",
};

/** Sessions saved by older versions used other answer values. Keep the ones that still exist and drop the rest. */
function migrate(state: OnboardingState): OnboardingState {
  const places = state.answers.customerPlaces
    .map((place) => ((place as string) === "whatsapp-phone" ? "whatsapp" : (place as string) === "facebook-instagram" ? "messenger" : place))
    .filter((place) => PLACES.has(place));
  const teamSize = state.answers.teamSize === null ? null : (OLD_TEAMS[state.answers.teamSize] ?? null);
  return { ...state, answers: { ...state.answers, customerPlaces: places, teamSize } };
}

function read(): OnboardingState {
  if (current) return current;
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "null");
    current = isState(parsed) ? migrate(parsed) : INITIAL_STATE;
  } catch {
    current = INITIAL_STATE;
  }
  return current;
}

function write(next: OnboardingState) {
  current = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked. The in-memory copy still works for this page.
  }
  listeners.forEach((listener) => listener());
}

/** Another tab cannot share sessionStorage, but the same tab can be changed by devtools. Re-read on a storage event. */
function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  current = null;
  listeners.forEach((listener) => listener());
}

export function subscribeOnboarding(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** The current state, outside React. */
export function getOnboarding(): OnboardingState {
  return typeof window === "undefined" ? INITIAL_STATE : read();
}

/** Replaces the state with a patch or with the result of a function of the current state. */
export function updateOnboarding(change: Partial<OnboardingState> | ((state: OnboardingState) => OnboardingState)) {
  const state = read();
  write(typeof change === "function" ? change(state) : { ...state, ...change });
}

/** Merges a patch into the answers. */
export function updateAnswers(patch: Partial<OnboardingAnswers>) {
  updateOnboarding((state) => ({ ...state, answers: { ...state.answers, ...patch } }));
}

/** Merges a patch into the timestamps. */
export function stampOnboarding(patch: Partial<OnboardingTimestamps>) {
  updateOnboarding((state) => ({ ...state, timestamps: { ...state.timestamps, ...patch } }));
}

/** Back to the first visit: no answers, no channel, no milestones. Pass a sign-up time to start a new run. */
export function resetOnboarding(signedUpAt: number | null = null) {
  const fresh = createInitialState();
  write({ ...fresh, timestamps: { ...fresh.timestamps, signedUpAt } });
}

/**
 * Prototype only: undo the first reply and everything after it, so the reply can be tried again without a new run.
 * Setup, the channel and the arrived test message stay.
 */
export function resetReply() {
  updateOnboarding((state) => ({
    ...state,
    firstReplyText: null,
    testStage: null,
    aiAgentFrom: null,
    timestamps: { ...state.timestamps, firstReplyAt: null, lifecycleSetAt: null, aiAgentOnAt: null, websiteLiveAt: null },
  }));
}

/** Alias kept short for other screens: reset() clears the whole flow. */
export const reset = resetOnboarding;

const getServerSnapshot = () => INITIAL_STATE;

/** The onboarding state in a component. Re-renders when any screen changes it. */
export function useOnboarding(): OnboardingState {
  return useSyncExternalStore(subscribeOnboarding, getOnboarding, getServerSnapshot);
}
