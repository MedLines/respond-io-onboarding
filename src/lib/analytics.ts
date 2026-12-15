/**
 * Prototype analytics. The event names and properties follow the PostHog plan in the README, Task 1,
 * "How to measure it in PostHog", so the same calls would work with posthog.capture().
 *
 * In this prototype, track() never sends data anywhere. It appends the event to a list kept in sessionStorage,
 * so the list and the "once per run" checks survive a page load, and dispatches a window event, so "Last events"
 * in the Prototype panel shows each call as it happens.
 *
 * Funnel: signup_completed → setup_form_completed → channel_setup_completed → channel_verified
 *         → first_conversation_opened → first_reply_sent
 */
import type { ChannelId, CustomerPlace, LifecycleStageId, TeamSize } from "@/lib/onboarding-store";

type Device = "desktop" | "mobile";

/** Every event and its properties. Snake case, like PostHog. */
/**
 * How the channel was set up. test_page: Website Chat, checked on our hosted test page.
 * whatsapp_*: the answer to "Where is this number now?". oauth: every other channel, through the provider's sign-in.
 */
export type InstallRoute = "test_page" | "whatsapp_business_app" | "whatsapp_new_number" | "whatsapp_move_number" | "oauth";

export type AnalyticsEvents = {
  /** The setup screen, the first screen after sign-up, shows. Fires once per run. */
  signup_completed: { method: "email" };
  /** A video was opened: the founder video under Home's Resources, or the Lifecycle video in a setup guide. */
  video_opened: { video: "founder"; from: "home_resources" } | { video: "lifecycle"; from: "home_guide" | "inbox_guide" };
  /** The setup screen was submitted: the first time, or again from "Edit answers". Values are summaries, never the typed text. */
  setup_answered: {
    website_source: "email_domain" | "typed" | "empty";
    customer_places: CustomerPlace[];
    team_size: TeamSize | null;
    editing: boolean;
  };
  /** Setup is done for the first time. Not sent again on edit. */
  setup_form_completed: {
    customer_places: CustomerPlace[];
    /** null when the optional team size was skipped. */
    team_size: TeamSize | null;
    recommended_channel: ChannelId;
    seconds_since_signup: number | null;
  };
  /** Home showed the recommended channel card. Fires once per run. */
  recommended_channel_shown: { channel: ChannelId; source_answer: CustomerPlace | null };
  /** "Edit answers" on Home was used. A high rate means our guesses from the email are wrong. */
  setup_change_opened: { from: "home" };
  /** "See all channels" left the recommendation. */
  channel_catalog_opened: { from: "home" };
  /** Setup saved, waiting for a message. Not "connected": nothing is verified yet. */
  channel_setup_completed: { channel: ChannelId; install_route: InstallRoute; recommended: boolean };
  /** The user opened the hosted test page from the test-message card. */
  test_page_opened: { channel: ChannelId; device: Device };
  /** First inbound message on that channel. The channel is verified. */
  channel_verified: { channel: ChannelId; is_test: boolean; seconds_since_setup: number | null };
  /** A message cannot arrive yet, and the card says why. Guardrail for the review wait. */
  channel_verification_blocked: { channel: ChannelId; reason: "account_review" };
  /** "Chat with our team" from a problem state. */
  support_chat_opened: { from: "account_review" };
  /** Inbox: the first-message banner shows. Owned by the Inbox screen. */
  first_message_banner_shown: { view_before: string; view_of_chat: string };
  /** The first chat opens. Fires once per run: check timestamps.firstConversationOpenedAt before firing. */
  first_conversation_opened: { source: "proof_card" | "banner" | "empty_state_link" | "list"; seconds_since_message: number | null };
  /** First reply delivered. Owned by the Inbox screen. It fires once for the test chat, with is_test true, and once for the first real customer, with is_test false. The main number counts only the second. */
  first_reply_sent: { is_test: boolean; seconds_since_message: number | null; seconds_since_signup: number | null };
  /** The AI Agent step in the setup guide opened for the first time. Fires once per run. */
  ai_agent_preview_shown: { channel: ChannelId; from: "home" | "inbox" };
  /** "Turn on AI Agent" in the setup guide. The Growth plan upgrade starts here. */
  ai_agent_enabled: { knowledge_source: "website"; channel: ChannelId };
  /** A prompt held back until it is useful shows. Today only "Invite your team", after the first reply, for teams of 11 or more. Fires once per run. */
  deferred_prompt_shown: { prompt: "invite"; day_of_trial: number; trigger: "first_reply" };
  /** "Invite teammates" from that prompt. */
  invite_opened: { team_size: TeamSize; from: "home" | "inbox" };
  /** A teammate's email added on Home's all-done invite card. count is how many are on the list now. */
  teammate_invited: { count: number; from: "home_all_done" | "inbox_all_done" };
  /** The test chat moved to another lifecycle stage: the guide's button, or the chat header's stage menu. Ticks the Lifecycle step. */
  lifecycle_stage_set: { stage: LifecycleStageId; from: "inbox_guide" | "chat_header" };
};

export type AnalyticsEventName = keyof AnalyticsEvents;

export type TrackedEvent<E extends AnalyticsEventName = AnalyticsEventName> = {
  event: E;
  props: AnalyticsEvents[E];
  /** Epoch milliseconds. */
  at: number;
};

/** The window event each track() call dispatches. detail is the TrackedEvent, or null after a clear. */
export const ANALYTICS_EVENT = "rio:analytics";

const STORAGE_KEY = "rio-events";
/** Enough for a full run. Older events drop off. */
const KEEP = 200;

const events: TrackedEvent[] = [];
let loaded = false;
/** Goes up on every change, so React can tell that the list changed. */
let version = 0;

/** Reads the stored list once, on first use in the browser. */
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "[]") as TrackedEvent[];
    events.push(...stored);
    if (stored.length > 0) version += 1;
  } catch {
    // Storage blocked or bad data: start with an empty list.
  }
}

function announce(detail: TrackedEvent | null) {
  version += 1;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(-KEEP)));
  } catch {
    // Storage blocked: the list still works for this page.
  }
  window.dispatchEvent(new CustomEvent(ANALYTICS_EVENT, { detail }));
}

/** For useSyncExternalStore: calls back on every tracked event and every clear. */
export function subscribeTrackedEvents(callback: () => void) {
  window.addEventListener(ANALYTICS_EVENT, callback);
  return () => window.removeEventListener(ANALYTICS_EVENT, callback);
}

/** For useSyncExternalStore: a number that changes when the list changes. */
export function trackedEventsVersion() {
  load();
  return version;
}

/** Records one event. In the prototype it stays in memory and is announced on window. Nothing is sent. */
export function track<E extends AnalyticsEventName>(event: E, props: AnalyticsEvents[E]) {
  load();
  const entry: TrackedEvent<E> = { event, props, at: Date.now() };
  events.push(entry);
  announce(entry);
}

/** Every event tracked in this run, oldest first. */
export function getTrackedEvents(): readonly TrackedEvent[] {
  load();
  return events;
}

/** Empties the list, for a prototype reset. */
export function clearTrackedEvents() {
  load();
  events.length = 0;
  announce(null);
}

/** Whole seconds between two timestamps, or null when the start is unknown. */
export function secondsSince(start: number | null, end: number = Date.now()) {
  return start === null ? null : Math.max(0, Math.round((end - start) / 1000));
}
