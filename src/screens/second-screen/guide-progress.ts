import { guideProgressLabel, guideSteps, recommendChannel } from "@/lib/onboarding-rules";
import type { ChannelId, OnboardingState } from "@/lib/onboarding-store";

/**
 * The setup guide's count, from the same rule as Home: Website Chat has 4 steps, every other channel 3.
 * channel: the channel being connected, such as "whatsapp" on its own screen. Otherwise the stored channel, else the recommended one.
 */
export function guideProgress(state: OnboardingState, channel?: ChannelId) {
  const { timestamps } = state;
  const replied = timestamps.firstReplyAt !== null;
  const steps = guideSteps({
    channel: channel ?? state.channel ?? recommendChannel(state.answers).channel,
    website: state.answers.website,
    messageArrived: state.phase === "received" || state.phase === "inbox" || replied,
    replied,
    websiteLive: (timestamps.websiteLiveAt ?? null) !== null,
    aiAgentOn: (timestamps.aiAgentOnAt ?? null) !== null,
  });
  return { done: steps.filter((step) => step.done).length, total: steps.length, label: guideProgressLabel(steps) };
}
