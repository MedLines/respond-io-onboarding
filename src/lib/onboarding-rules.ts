/**
 * How each setup answer changes what the user sees. One place, so setup and Home agree,
 * and so every personalised line can name the answer it came from.
 */
import type { ChannelId, CustomerPlace, LifecycleStageId, OnboardingAnswers, TeamSize } from "@/lib/onboarding-store";

/** respond.io's own options for "Where do your customers message you today?". */
export const PLACE_LABELS: Record<CustomerPlace, string> = {
  whatsapp: "WhatsApp",
  website: "Website",
  messenger: "Messenger",
  instagram: "Instagram",
  email: "Email",
  other: "Other",
};

/** Team size ranges, short enough for one segmented row. */
export const TEAM_LABELS: Record<TeamSize, string> = {
  "1-10": "1-10",
  "11-50": "11-50",
  "51-200": "51-200",
  "200-plus": "200+",
};

export const CHANNEL_LABELS: Record<ChannelId, string> = {
  "website-chat": "Website Chat",
  whatsapp: "WhatsApp",
  messenger: "Messenger",
  instagram: "Instagram",
  telegram: "Telegram",
  tiktok: "TikTok",
  viber: "Viber",
  line: "LINE",
  wechat: "WeChat",
  email: "Email",
};

/** Where Connect goes from Home. WhatsApp has its own focused screen; the others open the channel list on their card: /channels?connect=messenger. */
export function connectHref(channel: ChannelId) {
  return channel === "whatsapp" ? "/channels/whatsapp?from=home" : `/channels?connect=${channel}`;
}

export type TestMessageCopy = {
  /** One line on how to send the test message. */
  line: string;
  /** The button that sends it, or opens the app that sends it. */
  action: string;
  /** What the button does in the product. The prototype shows it as a note. */
  note: string;
};

/** How to send yourself a test message on each channel. One place, so Home and the Inbox say the same. */
export function testMessageCopy(channel: ChannelId, device: "desktop" | "mobile"): TestMessageCopy {
  switch (channel) {
    case "website-chat":
      return {
        line: device === "desktop" ? "Scan the code with your phone, or open the page here." : "Send any message from our test page.",
        action: "Open the test page",
        note: "In the product, the test page opens in a new tab. Here, the message arrives by itself.",
      };
    case "whatsapp":
      return {
        line: "Send any WhatsApp message to your business number from another phone.",
        action: "Open WhatsApp",
        note: "In the product, this opens a WhatsApp chat with your number. Here, the message arrives by itself.",
      };
    case "messenger":
      return { line: "Send a message to your Facebook Page.", action: "Open Messenger", note: "In the product, this opens your Page in Messenger. Here, the message arrives by itself." };
    case "instagram":
      return { line: "Send a DM to your Instagram account.", action: "Open Instagram", note: "In the product, this opens your account in Instagram. Here, the message arrives by itself." };
    case "email":
      return { line: "Send an email to your connected address.", action: "Write a test email", note: "In the product, this opens a new email to your address. Here, the message arrives by itself." };
    default:
      return { line: "Send a message to your new channel.", action: `Open ${CHANNEL_LABELS[channel]}`, note: "Here, the message arrives by itself." };
  }
}

/** The QR code helps only where a phone sends the message: the test page and WhatsApp. */
export function testMessageHasQr(channel: ChannelId) {
  return channel === "website-chat" || channel === "whatsapp";
}

/** The setup guide's steps. Website Chat adds "Put the chat on {website}", because the test page is not the real site. */
export type GuideStepId = "connect" | "reply" | "website" | "ai-agent";

/** What has happened so far, read from the store by Home and from the flow by the Inbox. */
export type GuideFacts = {
  channel: ChannelId;
  website: string;
  messageArrived: boolean;
  replied: boolean;
  /** The first real visitor wrote on the user's own site. Website Chat only. */
  websiteLive: boolean;
  aiAgentOn: boolean;
};

export type GuideStep = { id: GuideStepId; title: string; done: boolean };

/**
 * The steps for a channel, in order, with what ticks each one. One rule for Home and the Inbox, so both count the same.
 * Every channel: Connect, Reply, AI Agent. Website Chat adds "Put the chat on {website}" last.
 * Lifecycle is not a counted step: the Inbox guide shows it as an uncounted tip after the reply, beside the chat it moves.
 * The AI Agent is a one-click win after the reply. The website code often needs a developer and takes days.
 */
export function guideSteps(facts: GuideFacts): GuideStep[] {
  const steps: GuideStep[] = [
    { id: "connect", title: "Connect your first channel", done: facts.messageArrived },
    { id: "reply", title: "Reply to your first customer", done: facts.replied },
  ];
  steps.push({ id: "ai-agent", title: AI_AGENT.title, done: facts.aiAgentOn });
  if (facts.channel === "website-chat") {
    steps.push({ id: "website", title: `Put the chat on ${facts.website || "your website"}`, done: facts.websiteLive });
  }
  return steps;
}

/** The step to work on: the first one not done, or null when all are done. Only this step shows as in progress. */
export function currentGuideStep(steps: GuideStep[]): GuideStepId | null {
  return steps.find((step) => !step.done)?.id ?? null;
}

/** "2 of 4", or "All done". No minutes: time from sign-up includes every pause. It is measured in analytics instead. */
export function guideProgressLabel(steps: GuideStep[]) {
  const done = steps.filter((step) => step.done).length;
  return done === steps.length ? "All done" : `${done} of ${steps.length}`;
}

/** respond.io's default lifecycle stages, with the emoji the app uses. Cold Lead sits under Lost. */
export const LIFECYCLE_STAGES = [
  { id: "new-lead", emoji: "🆕", label: "New Lead" },
  { id: "hot-lead", emoji: "🔥", label: "Hot Lead" },
  { id: "payment", emoji: "💵", label: "Payment" },
  { id: "customer", emoji: "🤩", label: "Customer" },
  { id: "cold-lead", emoji: "🧊", label: "Cold Lead", lost: true },
] as const satisfies readonly { id: LifecycleStageId; emoji: string; label: string; lost?: boolean }[];

export const stageLabel = (id: LifecycleStageId) => LIFECYCLE_STAGES.find((stage) => stage.id === id)?.label ?? "New Lead";

/**
 * The Lifecycle tip, in the Inbox guide only and not counted. respond.io's own step ticks when it opens and counts
 * nothing. This tip ticks when the user moves the test chat to another stage, from its chips or the chat header's menu.
 */
export const LIFECYCLE_STEP = {
  title: "Track this customer's stage",
  line: "Every chat has a stage. Move this customer along as the sale moves.",
  question: "Which stage is Test visitor in?",
  hint: "Try it: move Test visitor to Hot Lead.",
  done: (stage: LifecycleStageId) => `Test visitor is now ${stageLabel(stage)}.`,
  video: { title: "How Lifecycle works", length: "1:27" },
};

/** Step 4 on Website Chat: the code for the real site. */
export const WEBSITE_STEP = {
  line: "Your test worked on our page. Add the chat to your site so real customers can write.",
  action: "Get the website code",
  note: "In the product, this shows the code to paste on your site.",
};

/**
 * The AI Agent step. AI Agents are a Growth plan feature, the upgrade respond.io sells in the trial.
 * respond.io's own step leaves "<your company name>" in the template and never ticks. This one shows an answer
 * to the user's own test question, from their own site, and ticks when they turn it on.
 */
export const AI_AGENT = {
  title: "Let AI answer questions like this one",
  tag: "Growth plan, in your trial",
  /** Home's one line. The detail and the switch are in the Inbox guide, next to the chat. */
  homeLine: "Let AI answer common questions, like your test message.",
  answer: "Yes, we deliver to Nasr City. Orders arrive in 1 to 2 days.",
  source: (website: string) => `From ${website || "your website"}/delivery`,
  action: "Turn on AI Agent",
  done: (website: string) => `AI Agent is on. It answers from ${website || "your website"}.`,
  note: "the answer is set here. The product reads your site first.",
};

/**
 * The first channel to recommend. The goal of day 1 is a verified channel and a first reply in one sitting,
 * so the channel that can be proven fastest goes first: Website Chat works on our hosted test page in about 2 minutes.
 * The others are set up from the channel list.
 */
const PRIORITY: { place: CustomerPlace; channel: ChannelId; label: string }[] = [
  { place: "website", channel: "website-chat", label: "Website Chat" },
  { place: "whatsapp", channel: "whatsapp", label: "WhatsApp" },
  { place: "messenger", channel: "messenger", label: "Messenger" },
  { place: "instagram", channel: "instagram", label: "Instagram" },
  { place: "email", channel: "email", label: "Email" },
];

const PLACE_PHRASES: Record<CustomerPlace, string> = {
  whatsapp: "on WhatsApp",
  website: "on your website",
  messenger: "on Messenger",
  instagram: "on Instagram",
  email: "by email",
  other: "",
};

export type Recommendation = {
  channel: ChannelId;
  /** The channel name on screen. */
  label: string;
  /** True for Website Chat: it connects here, on Home. Every other channel opens the channel list. */
  direct: boolean;
  /** The answer that decided it, or null when the user picked no place we can connect. */
  source: CustomerPlace | null;
  /** One line that names the answer. */
  reason: string;
  /** A channel they also named, to connect after the first reply. */
  later: string | null;
};

/** The recommended first channel and the one line that says why. */
export function recommendChannel({ customerPlaces }: Pick<OnboardingAnswers, "customerPlaces">): Recommendation {
  const picked = PRIORITY.filter(({ place }) => customerPlaces.includes(place));
  const first = picked[0];
  if (!first) {
    return { channel: "website-chat", label: "Website Chat", direct: true, source: null, reason: "Start with Website Chat. It takes about 2 minutes.", later: null };
  }
  const direct = first.channel === "website-chat";
  const reason = `You said customers message you ${PLACE_PHRASES[first.place]}, so start with ${first.label}.${direct ? " It takes about 2 minutes." : ""}`;
  return { channel: first.channel, label: first.label, direct, source: first.place, reason, later: picked[1]?.label ?? null };
}

/** The line setup shows as soon as a channel is picked: the immediate effect of the answer. */
export function startLine(recommendation: Recommendation) {
  return recommendation.direct
    ? `We will start you with ${recommendation.label}. It takes about 2 minutes.`
    : `We will start you with ${recommendation.label}.`;
}

/**
 * The team size answer at work. A team of 11 or more gets one quiet line after the first reply, when chats start
 * to come in and should not wait on one person. Not a counted step. Teams of 1 to 10, or no answer, see nothing.
 */
export function inviteNudge(teamSize: TeamSize | null, replied: boolean) {
  if (!replied || teamSize === null || teamSize === "1-10") return null;
  return { teamSize, line: "Invite your team so chats do not wait on you.", action: "Invite teammates", note: "In the product, this opens the invite form." };
}

/** Account review copy. Two accounts are not enough to promise a time, so it says who reviews (respond.io) and promises no time. */
export const ACCOUNT_REVIEW = "We review some new accounts before messages can arrive. This can take a while.";

/** The trial strip on Home and in the Inbox. Day 1 of the trial, so it says the days left, with no warning. */
export const TRIAL = { line: "7 days left in your Growth trial.", plans: "See plans", plansNote: "In the product, this opens the plans page." };
