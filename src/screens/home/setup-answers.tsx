/**
 * "Your answers" in Home's right column, in the same plain style as Resources, and one link back to setup.
 * Not a checklist step, so it has no card, border or status mark. Three groups, 12px apart:
 * the business (name over domain, as one unit), the first channel with its logo, and the team size with a people icon.
 */
import { track } from "@/lib/analytics";
import { TEAM_LABELS, type Recommendation } from "@/lib/onboarding-rules";
import type { OnboardingAnswers } from "@/lib/onboarding-store";
import { ChannelMark, type ChannelName } from "@/components/primitives/channel-mark";
import { Icon } from "@/components/primitives/icon";
import { TextLink } from "@/components/primitives/text-link";

type SetupAnswersProps = {
  answers: OnboardingAnswers;
  recommendation: Recommendation;
  /** respond.io's logo for the recommended channel. */
  channel: ChannelName;
  className?: string;
};

/** A row with a 20px leading mark, so the channel logo and the people icon share one column. */
const ROW = "flex items-center gap-2 text-body text-text-primary";

export function SetupAnswers({ answers, recommendation, channel, className }: SetupAnswersProps) {
  return (
    <section aria-labelledby="answers-title" className={className}>
      <h2 id="answers-title" className="text-large font-semibold text-text-strong">
        Your answers
      </h2>
      <div className="mt-4 flex flex-col gap-3">
        {(answers.businessName || answers.website) && (
          <p className="flex flex-col gap-1">
            {answers.businessName && <span className="text-body font-semibold wrap-anywhere text-text-primary">{answers.businessName}</span>}
            {answers.website && <span className="text-caption wrap-anywhere text-text-secondary">{answers.website}</span>}
          </p>
        )}
        <p className={ROW}>
          <ChannelMark channel={channel} size="sm" decorative />
          <span>
            {recommendation.label}
            {recommendation.later && <span className="text-text-secondary">, then {recommendation.later}</span>}
          </span>
        </p>
        {answers.teamSize && (
          <p className={ROW}>
            <span className="flex size-5 shrink-0 items-center justify-center text-icon-secondary">
              <Icon name="profile-2user" size="md" />
            </span>
            {TEAM_LABELS[answers.teamSize]} people
          </p>
        )}
        <p className="text-body">
          <TextLink href="/?edit=1" onClick={() => track("setup_change_opened", { from: "home" })}>
            Edit answers
          </TextLink>
        </p>
      </div>
    </section>
  );
}
