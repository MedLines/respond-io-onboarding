/**
 * The body of the AI Agent step in the Inbox guide, next to the chat it is about. Screen-level, from tokens and the set.
 * Top to bottom: the plan tag, respond.io's four feature rows, our proof (the answer the agent would have given to the
 * test message, and where it comes from), and the button. Home shows the four rows and "Open the chat" for this step.
 */
import type { ReactNode } from "react";
import { AI_AGENT } from "@/lib/onboarding-rules";
import { Badge } from "@/components/primitives/badge";
import { Icon, type IconName } from "@/components/primitives/icon";

/** respond.io's own feature rows for the AI Agent step, with their icons, in their order. */
const FEATURES: { icon: IconName; text: string }[] = [
  { icon: "messages-1", text: "Replies to messages instantly, 24/7" },
  { icon: "refresh-circle", text: "Updates Lifecycle Stages and Contact fields automatically" },
  { icon: "profile-2user", text: "Assigns conversations to other agents, teams and AI Agents" },
  { icon: "ai-knowledge-source", text: "Answers questions from uploaded business information" },
];

type AiAgentStepProps = {
  website: string;
  /** The "Turn on AI Agent" button. The plan tag sits beside it. */
  action: ReactNode;
  /** The prototype note under the button. */
  note?: ReactNode;
};

export function AiAgentStep({ website, action, note }: AiAgentStepProps) {
  return (
    <div className="flex flex-col items-start gap-2.5">
      {/* On a short laptop screen the four rows give way, so the guide fits without scrolling. The proof below shows the same thing by example. */}
      <div className="short:hidden">
        <AiAgentFeatures />
      </div>
      {/* The proof, drawn as the reply it would have sent: the AI Agent's avatar and name, its bubble, then its source. */}
      <figure className="flex w-full flex-col gap-1.5 rounded-md border border-border-subtle p-2.5">
        <figcaption className="text-caption text-text-secondary">Its answer to your test message:</figcaption>
        <div className="flex items-start gap-2">
          <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-ai-tile text-ai-icon">
            <Icon name="ai-agent" size="sm" />
          </span>
          <div className="flex min-w-0 flex-col items-start gap-1">
            <p className="text-caption font-semibold text-text-strong">AI Agent</p>
            <blockquote className="rounded-md rounded-ss-none bg-ai-bg px-3 py-2 text-body text-pretty text-text-strong">{AI_AGENT.answer}</blockquote>
            <p className="text-caption text-text-secondary">{AI_AGENT.source(website)}</p>
          </div>
        </div>
      </figure>
      <div className="flex w-full flex-col items-start">
        <div className="flex flex-wrap items-center gap-2">
          {action}
          <Badge tone="ai" icon="magicpen">
            {AI_AGENT.tag}
          </Badge>
        </div>
        {note}
      </div>
    </div>
  );
}

/** respond.io's four feature rows on their own, for a step that only explains the AI Agent, such as Home's. */
export function AiAgentFeatures() {
  return (
    // respond.io draws 36px tiles 12px apart. The guide pane is narrow, so it uses 28px tiles 8px apart.
    <ul className="flex flex-col gap-1.5">
      {FEATURES.map((feature) => (
        <li key={feature.icon} className="flex items-center gap-3 text-caption text-pretty text-text-secondary">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-ai-tile text-ai-icon">
            <Icon name={feature.icon} variant="bold" size="sm" />
          </span>
          {feature.text}
        </li>
      ))}
    </ul>
  );
}
