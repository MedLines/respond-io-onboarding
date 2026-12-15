"use client";

/**
 * Home on day 1, in respond.io's onboarding layout: the trial banner, "Hello, Mohammed! Let's get started." with the
 * progress bar, the checklist, and Resources and the setup answers on the right. The channel is proven with a test
 * message inside step 1, step 2 shows that message with "Open the chat", and step 3 puts the chat on the real site.
 */
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import Link from "next/link";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { clearTrackedEvents, getTrackedEvents, secondsSince, track } from "@/lib/analytics";
import {
  ACCOUNT_REVIEW,
  AI_AGENT,
  CHANNEL_LABELS,
  connectHref,
  currentGuideStep,
  guideProgressLabel,
  guideSteps,
  recommendChannel,
  testMessageCopy,
  testMessageHasQr,
  WEBSITE_STEP,
  type GuideStepId,
  type Recommendation,
} from "@/lib/onboarding-rules";
import {
  getOnboarding,
  resetReply,
  TEST_MESSAGE_TEXT,
  TEST_MESSAGE_TIME,
  TEST_REPLY_TIME,
  updateOnboarding,
  useOnboarding,
  type ChannelId,
  type OnboardingAnswers,
  type TestMessage,
  type OnboardingState,
} from "@/lib/onboarding-store";
import { ProgressIndicator } from "@/components/onboarding/progress-indicator";
import { SetupCard } from "@/components/onboarding/setup-card";
import { Button } from "@/components/primitives/button";
import { ChannelMark, type ChannelName } from "@/components/primitives/channel-mark";
import { Icon, type IconName } from "@/components/primitives/icon";
import { AiAgentFeatures } from "../_shared/ai-agent-step";
import { useInviteNudge } from "../_shared/use-invite-nudge";
import { PILL_CLEARANCE, PrototypeControls } from "../_shared/prototype-controls";
import { cn } from "@/lib/cn";
import { MessagePreview } from "@/screens/_shared/message-preview";
import { Confetti } from "./all-done";
import { InviteTeamCard } from "../_shared/invite-team-card";
import { PrototypeNote, useNote, type NotePlace } from "../_shared/prototype-note";
import { TextLink } from "@/components/primitives/text-link";
import { useFocusHeading } from "../_shared/use-focus-heading";
import { useMediaQuery, WIDE } from "../_shared/use-media-query";
import { AppFrame } from "./app-frame";
import { Resources } from "./resources";
import { SetupAnswers } from "./setup-answers";
import { CURRENT_TASK_ID, SetupGuide, type HomePhase } from "./setup-guide";

/** respond.io's logo for each channel. */
const CHANNEL_MARKS: Record<ChannelId, ChannelName> = {
  "website-chat": "website-chat",
  whatsapp: "whatsapp-business",
  messenger: "messenger",
  instagram: "instagram",
  telegram: "telegram",
  tiktok: "tiktok",
  viber: "viber",
  line: "line",
  wechat: "wechat",
  email: "other-email",
};

/** "Or pick another": the channels respond.io's catalog lists first. Each opens the channel list on that channel. */
const OTHERS: ChannelId[] = ["website-chat", "whatsapp", "messenger", "instagram", "telegram", "email"];

const LOGO_LINK =
  "flex rounded-round transition-transform duration-150 ease-out hover:scale-105 motion-reduce:transition-none " +
  "outline-border-focus focus-visible:outline-2 focus-visible:outline-offset-2";
import { TestQr } from "./test-qr";

/** Stands in for the setup save and for the visitor typing on the test page. */
const CONNECT_MS = 600;
const SEND_MS = 1200;

/** A visit to /home without the setup questions shows the persona's answers, so the page is never blank. */
const DEMO_ANSWERS: OnboardingAnswers = {
  businessName: "Nilewood",
  website: "nilewood.com",
  websiteFromEmail: true,
  customerPlaces: ["website", "whatsapp"],
  teamSize: "1-10",
};

function homePhase(state: OnboardingState): HomePhase {
  const { phase } = state;
  if (phase === "waiting" || phase === "problem" || phase === "received") return phase;
  if (phase === "inbox") return "received";
  return "home";
}

/** The guide's steps from the store, with the shared rule, and the progress numbers. */
function homeGuide(state: OnboardingState, phase: HomePhase, channel: ChannelId, website: string) {
  const { timestamps } = state;
  const replied = timestamps.firstReplyAt !== null;
  const messageArrived = phase === "received" || replied;
  const aiAgentOn = (timestamps.aiAgentOnAt ?? null) !== null;
  const steps = guideSteps({ channel, website, messageArrived, replied, websiteLive: (timestamps.websiteLiveAt ?? null) !== null, aiAgentOn });
  return {
    replied,
    messageArrived,
    aiAgentOn,
    steps,
    done: steps.filter((step) => step.done).length,
    allDone: currentGuideStep(steps) === null,
    lastAt: Math.max(timestamps.firstReplyAt ?? 0, timestamps.aiAgentOnAt ?? 0, timestamps.websiteLiveAt ?? 0) || null,
  };
}

export function Home() {
  const router = useRouter();
  const state = useOnboarding();
  const answers = state.timestamps.setupCompletedAt ? state.answers : DEMO_ANSWERS;
  const recommendation = recommendChannel(answers);
  const phase = homePhase(state);
  const channel = state.channel ?? recommendation.channel;
  const wide = useMediaQuery(WIDE, true);
  const [connecting, setConnecting] = useState(false);
  const [sending, setSending] = useState(false);
  const [, showNote, noteAt] = useNote();
  const timer = useRef<number | undefined>(undefined);
  const heading = useFocusHeading<HTMLHeadingElement>();
  const { timestamps } = state;
  const { replied, messageArrived, aiAgentOn, steps, done, allDone } = homeGuide(state, phase, channel, answers.website);
  const { invite, onInvite } = useInviteNudge(answers.teamSize, replied, "home", showNote);
  const celebrating = useCelebration(allDone);

  /** Recommended channel seen: once per run. */
  const shownChannel = phase === "home" ? recommendation.channel : null;
  const shownSource = recommendation.source;
  useEffect(() => {
    if (shownChannel === null || getTrackedEvents().some((entry) => entry.event === "recommended_channel_shown")) return;
    track("recommended_channel_shown", { channel: shownChannel, source_answer: shownSource });
  }, [shownChannel, shownSource]);

  /** Moves focus to the new current step's first button after a state change removed the focused one. */
  function focusTaskButton() {
    document.querySelector<HTMLButtonElement>(`#${CURRENT_TASK_ID} button`)?.focus();
  }

  function connect() {
    // Only Website Chat connects here. The others open the channel list on that channel, which asks what it needs.
    if (!recommendation.direct) {
      track("channel_catalog_opened", { from: "home" });
      router.push(connectHref(recommendation.channel));
      return;
    }
    setConnecting(true);
    window.setTimeout(() => {
      flushSync(() => {
        setConnecting(false);
        updateOnboarding((s) => ({ ...s, phase: "waiting", channel: recommendation.channel, timestamps: { ...s.timestamps, channelSetupAt: Date.now() } }));
      });
      track("channel_setup_completed", { channel: recommendation.channel, install_route: "test_page", recommended: true });
      focusTaskButton();
    }, CONNECT_MS);
  }

  function messageArrives() {
    window.clearTimeout(timer.current);
    const current = getOnboarding();
    if (current.phase !== "waiting") return;
    const now = Date.now();
    const hadFocus = document.getElementById(CURRENT_TASK_ID)?.contains(document.activeElement) ?? false;
    setSending(false);
    flushSync(() =>
      updateOnboarding((s) => ({
        ...s,
        phase: "received",
        testMessage: { text: TEST_MESSAGE_TEXT, time: TEST_MESSAGE_TIME, channel },
        timestamps: { ...s.timestamps, verifiedAt: now },
      })),
    );
    const active = document.activeElement;
    if (hadFocus || active === null || active === document.body) focusTaskButton();
    track("channel_verified", { channel, is_test: true, seconds_since_setup: secondsSince(current.timestamps.channelSetupAt, now) });
  }

  /** In the product this opens the hosted test page in a new tab. Here the visitor's message arrives a moment later. */
  function openTestPage() {
    track("test_page_opened", { channel, device: wide ? "desktop" : "mobile" });
    setSending(true);
    showNote(testMessageCopy(channel, wide ? "desktop" : "mobile").note, "task");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(messageArrives, SEND_MS);
  }

  /** Opens the test chat in the Inbox. step: the guide step the Inbox scrolls to and focuses, as "Show stages" does. */
  function openChat(step?: "ai-agent") {
    const current = getOnboarding();
    if (current.timestamps.firstConversationOpenedAt === null) {
      track("first_conversation_opened", { source: "proof_card", seconds_since_message: secondsSince(current.timestamps.verifiedAt) });
    }
    updateOnboarding((s) => ({
      ...s,
      phase: "inbox",
      inboxEntry: "chat-open",
      timestamps: { ...s.timestamps, firstConversationOpenedAt: s.timestamps.firstConversationOpenedAt ?? Date.now() },
    }));
    router.push(step ? `/improved-step?step=${step}` : "/improved-step");
  }

  /** Turns the AI Agent on from Home, before any chat exists. Nothing waits on another step for this. */
  function turnOnAiFromHome() {
    updateOnboarding((state) => ({ ...state, aiAgentFrom: "home", timestamps: { ...state.timestamps, aiAgentOnAt: Date.now() } }));
    track("ai_agent_enabled", { knowledge_source: "website", channel });
    showNote("In the product, this opens the AI Agent setup with your website as its first source.", "ai");
  }

  function simulateMessage() {
    if (phase === "home") return showNote("Connect a channel first, then the test message can arrive.");
    if (phase !== "waiting") return showNote("Reset first to run this again.");
    messageArrives();
  }

  function simulateReview() {
    if (phase !== "waiting") return showNote(phase === "home" ? "Connect a channel first. The review happens after setup." : "Reset first to run this again.");
    window.clearTimeout(timer.current);
    setSending(false);
    updateOnboarding({ phase: "problem" });
    track("channel_verification_blocked", { channel, reason: "account_review" });
  }

  function reset() {
    window.clearTimeout(timer.current);
    setSending(false);
    setConnecting(false);
    clearTrackedEvents();
    updateOnboarding((s) => ({
      ...s,
      phase: "home",
      channel: null,
      testMessage: null,
      firstReplyText: null,
      testStage: null,
      inboxEntry: null,
      timestamps: {
        ...s.timestamps,
        channelSetupAt: null,
        verifiedAt: null,
        firstConversationOpenedAt: null,
        firstReplyAt: null,
        lifecycleSetAt: null,
        aiAgentOnAt: null,
        websiteLiveAt: null,
      },
    }));
  }

  function simulateVisitor() {
    if (channel !== "website-chat") return showNote("Only Website Chat has this step.");
    if (!replied) return showNote("Reply to your test message first.");
    updateOnboarding((s) => ({ ...s, timestamps: { ...s.timestamps, websiteLiveAt: Date.now() } }));
  }

  function chatWithTeam() {
    track("support_chat_opened", { from: "account_review" });
    showNote("In the product, this opens a chat with our support team.", "task");
  }

  const task = (
    <ConnectTask
      phase={phase}
      recommendation={recommendation}
      connect={connect}
      connecting={connecting}
      channel={channel}
      wide={wide}
      sending={sending}
      openTestPage={openTestPage}
      email={state.user.email}
      chatWithTeam={chatWithTeam}
      note={noteAt("task")}
    />
  );
  const media =
    phase === "waiting" && testMessageHasQr(channel) ? (
      // The caption ties the code to the card beside it: it is the same test page the button opens.
      <div className="flex h-full flex-col items-center justify-center gap-2">
        <TestQr />
        <p className="text-caption text-text-secondary">Scan to open the test page</p>
      </div>
    ) : undefined;

  const message = state.testMessage ?? { text: TEST_MESSAGE_TEXT, time: TEST_MESSAGE_TIME, channel };
  const label = CHANNEL_LABELS[channel];
  const doneLines: Partial<Record<GuideStepId, string>> = {
    connect: `${label} works. Test message at ${message.time}.`,
    reply: `Replied at ${TEST_REPLY_TIME}`,
    website: `A visitor wrote on ${answers.website}.`,
    "ai-agent": AI_AGENT.done(answers.website),
  };
  const bodies = stepBodies({
    task,
    messageArrived,
    replied,
    aiAgentOn,
    websiteLive: (timestamps.websiteLiveAt ?? null) !== null,
    showNote,
    noteAt,
    aiAgentBody: aiAgentBody(replied, () => openChat("ai-agent"), turnOnAiFromHome, noteAt("ai")),
    replyBody: (
      <ReplyBody arrived={messageArrived} message={message} openChat={() => openChat()} onTestPage={phase === "waiting" ? openTestPage : undefined} sending={sending} note={noteAt("task")} />
    ),
  });

  return (
    <AppFrame workspace={answers.businessName} onNote={showNote} trialNote={noteAt("trial")}>
      <main className={cn("min-w-0 flex-1 px-4 pt-6 md:px-10 md:pt-10", PILL_CLEARANCE)}>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-4 lg:gap-8">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <HomeHeading headingRef={heading} allDone={allDone} started={done > 0} name={state.user.name} live={`${answers.businessName} is live on ${label}.`} />
              {/* The shared name keeps the progress bar in place when the page changes to the catalog or a channel screen. */}
              <div style={{ "--vt": "guide-progress" }} className="vt-name relative w-48">
                <Confetti show={celebrating} />
                <ProgressIndicator
                  value={done}
                  max={steps.length}
                  label={guideProgressLabel(steps)}
                  aria-label="Onboarding progress"
                />
              </div>
            </div>
            {allDone && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button href="/improved-step">Go to Inbox</Button>
                <TextLink tone="quiet" href="/channels" onClick={() => track("channel_catalog_opened", { from: "home" })}>
                  Connect another channel
                </TextLink>
              </div>
            )}
            {/* All done: the next thing to do, inviting the team, comes first. The finished steps follow as a record. */}
            {allDone && <InviteTeamCard domain={answers.website || "yourshop.com"} from="home_all_done" />}
            <div className={cn(celebrating && "celebrate-ticks")}>
              <SetupGuide steps={steps} doneLines={doneLines} bodies={bodies} media={media} />
            </div>
            {allDone ? null : (
              invite && (
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="text-body text-pretty text-text-secondary">{invite.line}</p>
                  <Button size="sm" onClick={onInvite}>
                    {invite.action}
                  </Button>
                </div>
                <PrototypeNote text={noteAt("invite")} />
              </div>
              )
            )}
          </div>
          <div className="flex flex-col gap-10 lg:gap-8 lg:pt-1">
            <Resources />
            <SetupAnswers answers={answers} recommendation={recommendation} channel={CHANNEL_MARKS[recommendation.channel]} className="order-first lg:order-none" />
          </div>
        </div>
      </main>
      <PrototypeControls
        note={noteAt("controls")}
        actions={[
          { label: "Simulate test message", onClick: simulateMessage },
          { label: "Simulate account review", onClick: simulateReview },
          { label: "Simulate first website visitor", onClick: simulateVisitor },
          // Undo the reply and what came after it, so the Reply step is current again with "Open the chat".
          ...(replied ? [{ label: "Reset the reply", onClick: resetReply }] : []),
        ]}
        onReset={reset}
      />
    </AppFrame>
  );
}

type HomeHeadingProps = { headingRef: Ref<HTMLHeadingElement>; allDone: boolean; started: boolean; name: string; live: string };

/**
 * "Hello, Mohammed! Let's get started." before any step is done, "Let's keep going." after one.
 * When every step is done, "You're all set, Mohammed" with what is live.
 */
function HomeHeading({ headingRef, allDone, started, name, live }: HomeHeadingProps) {
  const h1 = "flex items-center gap-2 text-title font-bold text-text-strong outline-none";
  if (!allDone) {
    return (
      <h1 ref={headingRef} tabIndex={-1} className={h1}>
        <span aria-hidden>👋</span>
        Hello, {name}! {started ? "Let's keep going." : "Let's get started."}
      </h1>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <h1 ref={headingRef} tabIndex={-1} className={h1}>
        You&apos;re all set, {name}
        <span aria-hidden>🎉</span>
      </h1>
      <p className="text-body text-pretty text-text-secondary">{live} Customers can write to you now.</p>
    </div>
  );
}

/**
 * True on the first all-done visit of a run: the confetti and the tick pop play then, and the store remembers it,
 * so a later visit shows the calm all-done page.
 */
function useCelebration(allDone: boolean) {
  const [celebrating, setCelebrating] = useState(false);
  useEffect(() => {
    if (!allDone || getOnboarding().allDoneCelebrated) return;
    updateOnboarding({ allDoneCelebrated: true });
    const frame = requestAnimationFrame(() => setCelebrating(true));
    return () => cancelAnimationFrame(frame);
  }, [allDone]);
  return celebrating;
}

type ConnectTaskInput = {
  phase: HomePhase;
  recommendation: Recommendation;
  connect: () => void;
  connecting: boolean;
  channel: ChannelId;
  wide: boolean;
  sending: boolean;
  openTestPage: () => void;
  email: string;
  chatWithTeam: () => void;
  /** The note for the task's buttons, shown under the card. */
  note: string;
};

/** Step 1's task for the phase: the recommended channel, the test message card, or the account review. */
function ConnectTask(props: ConnectTaskInput) {
  return (
    <div>
      <ConnectCard {...props} />
      <PrototypeNote text={props.note} />
    </div>
  );
}

function ConnectCard({ phase, recommendation, connect, connecting, channel, wide, sending, openTestPage, email, chatWithTeam }: ConnectTaskInput) {
  const testCard = { mark: { icon: "send" }, title: "Send yourself a test message", headingLevel: 2 } as const;
  const others = OTHERS.filter((other) => other !== recommendation.channel).slice(0, 5);
  const copy = testMessageCopy(channel, wide ? "desktop" : "mobile");
  let task;
  if (phase === "home") {
    task = (
      <>
        <SetupCard
          variant="recommended"
          mark={{ channel: CHANNEL_MARKS[recommendation.channel], transitionName: `channel-${recommendation.channel}` }}
          title={recommendation.label}
          reason={recommendation.reason}
          headingLevel={2}
          primaryAction={{ label: "Connect", onClick: connect, loading: connecting }}
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-text-secondary">Or pick another:</span>
          <ul className="flex items-center gap-2">
            {others.map((other) => (
              <li key={other}>
                <Link href={connectHref(other)} onClick={() => track("channel_catalog_opened", { from: "home" })} className={LOGO_LINK}>
                  <ChannelMark channel={CHANNEL_MARKS[other]} label={`Connect ${CHANNEL_LABELS[other]}`} />
                </Link>
              </li>
            ))}
          </ul>
          <TextLink tone="quiet" href="/channels" onClick={() => track("channel_catalog_opened", { from: "home" })}>
            See all channels
          </TextLink>
        </div>
      </>
    );
  } else if (phase === "waiting") {
    task = (
      <SetupCard
        {...testCard}
        status="waiting"
        statusText={sending ? "Sending your test message…" : "Waiting for your message…"}
        primaryAction={{ label: copy.action, onClick: openTestPage }}
      >
        <p className="text-text-secondary">{copy.line}</p>
      </SetupCard>
    );
  } else if (phase === "problem") {
    task = (
      <SetupCard
        {...testCard}
        status="problem"
        statusText="We are checking your new account."
        statusDetail={`${ACCOUNT_REVIEW} We will email ${email}.`}
        secondaryAction={{ label: "Chat with our team", onClick: chatWithTeam }}
      />
    );
  }
  return task;
}

/**
 * The AI Agent step on Home: respond.io's four feature rows, so the step explains itself. Nothing waits on another
 * step: before the first reply it turns on from here. After the reply, "Open the chat" shows it in the Inbox guide,
 * next to the answer it would have given to the test message.
 */
function aiAgentBody(replied: boolean, openAiStep: () => void, turnOn: () => void, note: string) {
  return (
    <div className="flex flex-col gap-4">
      <p>{AI_AGENT.homeLine}</p>
      <AiAgentFeatures />
      <div>
        {replied ? (
          <Button variant="primary" onClick={openAiStep}>
            Open the chat
          </Button>
        ) : (
          <Button variant="ai" iconStart="ai-agent" onClick={turnOn}>
            {AI_AGENT.action}
          </Button>
        )}
        <PrototypeNote text={note} />
      </div>
    </div>
  );
}

type StepBodiesInput = {
  /** Step 1's task, from connectTask(). */
  task: ReactNode;
  messageArrived: boolean;
  replied: boolean;
  aiAgentOn: boolean;
  websiteLive: boolean;
  showNote: (text: string, at: NotePlace) => void;
  noteAt: (at: NotePlace) => string;
  /** Step 2's body before the reply, a ReplyBody. */
  replyBody: ReactNode;
  /** Step 3's body, in the same pattern. The feature rows and the switch live in the Inbox guide, beside the chat. */
  aiAgentBody: ReactNode;
};

type ReplyBodyProps = {
  arrived: boolean;
  message: TestMessage;
  openChat: () => void;
  /** Opens the test page. Only while Home waits for the test message. */
  onTestPage?: () => void;
  sending: boolean;
  note: string;
};

/**
 * The Reply step before the reply: a line, the message preview and the action row, like the other open steps.
 * While waiting, the preview is a ghost bubble and the action opens the test page. When the message is in, the ghost
 * cross-fades into the real bubble in the same box and the action opens the chat.
 */
function ReplyBody({ arrived, message, openChat, onTestPage, sending, note }: ReplyBodyProps) {
  if (arrived) {
    return (
      <div className="flex flex-col gap-4">
        <p>Your test message is in. Open the chat to reply.</p>
        <MessagePreview arrived text={message.text} meta={`${message.time}, ${CHANNEL_LABELS[message.channel]}`} />
        <div>
          <Button variant="primary" onClick={openChat}>
            Open the chat
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        {REPLY_FACTS.map((fact) => (
          <li key={fact.icon} className="flex items-center gap-3 text-body text-pretty text-text-secondary">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-bg-raised text-icon-secondary">
              <Icon name={fact.icon} size="sm" />
            </span>
            {fact.text}
          </li>
        ))}
      </ul>
      <div>
        {onTestPage ? (
          <Button variant="primary" loading={sending} onClick={onTestPage}>
            Send a test message
          </Button>
        ) : (
          <p className="text-body text-text-secondary">Connect a channel above, then send a test message to yourself.</p>
        )}
        <PrototypeNote text={note} />
      </div>
    </div>
  );
}

/** What happens when the first message arrives, in the Inbox's own words. Shown before it arrives. */
const REPLY_FACTS: { icon: IconName; text: string }[] = [
  { icon: "direct-inbox", text: "New chats land in Unassigned, so none are missed." },
  { icon: "profile-2user", text: "Your reply assigns the chat to you, so your team knows it is yours." },
  { icon: "message-2", text: "Type / for saved replies, or let AI Assist write a draft." },
];

/** The body of each step when open. Steps not reached yet say what opens them. */
function stepBodies({ task, messageArrived, replied, aiAgentOn, websiteLive, showNote, noteAt, replyBody, aiAgentBody }: StepBodiesInput) {
  const bodies: Record<GuideStepId, ReactNode> = {
    connect: messageArrived ? (
      <TextLink href="/channels" onClick={() => track("channel_catalog_opened", { from: "home" })}>
        Connect another channel
      </TextLink>
    ) : (
      task
    ),
    reply: replied ? (
      <TextLink href="/improved-step">Open the Inbox</TextLink>
    ) : (
      replyBody
    ),
    website: websiteLive ? undefined : (
      <>
        <p>{replied ? WEBSITE_STEP.line : "Add the chat to your site so real customers can write to you."}</p>
        <div>
          <Button variant="primary" onClick={() => showNote(WEBSITE_STEP.note, "website")}>
            {WEBSITE_STEP.action}
          </Button>
          <PrototypeNote text={noteAt("website")} />
        </div>
      </>
    ),
    "ai-agent": aiAgentOn ? undefined : aiAgentBody,
  };
  return bodies;
}
