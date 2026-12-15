/**
 * The front door of the Storybook: what the system is, every component live, the foundations, and how AI tools use it.
 * Rendered by Welcome.mdx. Built only from the set and the tokens, like any screen.
 */
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/primitives/badge";
import { Button } from "@/components/primitives/button";
import { ChannelMark } from "@/components/primitives/channel-mark";
import { ChoiceGroup } from "@/components/primitives/choice-group";
import { Icon } from "@/components/primitives/icon";
import { Spinner } from "@/components/primitives/spinner";
import { TextField } from "@/components/primitives/text-field";
import { TextLink } from "@/components/primitives/text-link";
import { cn } from "@/lib/cn";
import { ChecklistGroup, ChecklistItem } from "@/components/onboarding/checklist-item";
import { EmptyState } from "@/components/onboarding/empty-state";
import { ProgressIndicator } from "@/components/onboarding/progress-indicator";
import { SetupCard } from "@/components/onboarding/setup-card";
import { StatusBanner } from "@/components/onboarding/status-banner";

const noop = () => undefined;

/** A link to another Storybook page. The docs page renders in an iframe, so it opens in the top window. */
function StoryLink({ id, children }: { id: string; children: ReactNode }) {
  return (
    <a href={`./?path=/docs/${id}--docs`} target="_top" className="text-label font-medium text-text-link underline-offset-4 hover:underline">
      {children}
    </a>
  );
}

/** `wide` spans two columns. `full` spans the whole row, for the last tile of a grid. */
function Tile({ name, docs, use, wide, full, children }: { name: string; docs: string; use: string; wide?: boolean; full?: boolean; children: ReactNode }) {
  return (
    <li className={cn("flex flex-col overflow-hidden rounded-md border border-border-subtle bg-bg-surface", wide && "md:col-span-2", full && "md:col-span-2 xl:col-span-4")}>
      <div className="flex min-h-40 flex-1 items-center justify-center bg-bg-canvas p-6">{children}</div>
      <div className="flex items-start justify-between gap-3 border-t border-border-subtle p-4">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-label font-semibold text-text-strong">{name}</h3>
          <p className="text-caption text-pretty text-text-secondary">{use}</p>
        </div>
        <StoryLink id={docs}>Docs</StoryLink>
      </div>
    </li>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-s border-border-subtle ps-4">
      <span className="text-title font-semibold text-text-strong tabular-nums">{value}</span>
      <span className="text-caption text-text-secondary">{label}</span>
    </div>
  );
}

const AGENT_STEPS = [
  { file: "AGENTS.md", text: "One line per component. The agent reads it on every run, and it points at the skill." },
  { file: ".claude/skills/respond-io-design-system", text: "Which component fits each job, the page frames, and every rule as \"not X, use Y\"." },
  { file: "lint/rio-plugin.mjs", text: "18 rules. Each error names the fix, so the agent can correct itself." },
  { file: ".claude/settings.json", text: "A hook lints every file the agent edits, the moment it edits it." },
];

export function WelcomePage() {
  const [role, setRole] = useState<"agent" | "manager" | null>("agent");
  const [query, setQuery] = useState("WhatsApp");
  return (
    <div className="flex flex-col gap-16 bg-bg-canvas px-8 py-12 font-sans text-text-primary antialiased md:px-12">
      <header className="flex max-w-3xl flex-col gap-5">
        <div className="flex items-center gap-2 text-caption font-medium text-text-secondary">
          <ChannelMark channel="website-chat" size="sm" decorative />
          respond.io onboarding
        </div>
        <h1 className="text-display font-semibold text-balance text-text-strong">The design system behind the first reply</h1>
        <p className="text-reading text-pretty text-text-secondary">
          Five onboarding components on eight primitives, in respond.io&apos;s dark and light themes. Every screen in the prototype is built from them, and so is the screen an AI tool built from these docs alone.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button href="https://respond-io-onboarding.vercel.app" variant="primary" iconEnd="arrow-right">
            Open the prototype
          </Button>
          <Button href="https://github.com/MedLines/respond-io-onboarding" variant="secondary">
            Read the repo
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Stat value="13" label="components" />
          <Stat value="157" label="stories, axe 0" />
          <Stat value="18" label="lint rules" />
          <Stat value="2" label="themes" />
        </div>
      </header>

      <section aria-labelledby="components-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="components-heading" className="text-large font-semibold text-text-strong">
            Onboarding components
          </h2>
          <p className="text-body text-text-secondary">Built from the primitives. Each one is live here, in the state the prototype uses most.</p>
        </div>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Tile name="SetupCard" docs="components-setupcard" use="A channel or route to pick, with a reason and one action." wide>
            <div className="w-full max-w-md">
              <SetupCard
                variant="recommended"
                mark={{ channel: "website-chat" }}
                title="Website Chat"
                description="Add a chat widget to your website and reply to visitors from the Inbox."
                reason="You said customers message you on your website."
                primaryAction={{ label: "Connect", onClick: noop }}
                headingLevel={3}
              />
            </div>
          </Tile>
          <Tile name="ChecklistItem" docs="components-checklistitem" use="A step in a setup guide. It ticks on a real result.">
            <div className="w-full max-w-xs">
              <ChecklistGroup aria-label="Setup steps">
                <ChecklistItem layout="compact" title="Connect your first channel" status="completed" aside="10:42" />
                <ChecklistItem layout="compact" title="Reply to your first customer" status="in-progress">
                  Your test message is in.
                </ChecklistItem>
                <ChecklistItem layout="compact" title="Let AI answer questions" />
              </ChecklistGroup>
            </div>
          </Tile>
          <Tile name="StatusBanner" docs="components-statusbanner" use="A message about the page, with up to two actions.">
            <div className="w-full">
              <StatusBanner tone="success" title="Test message received" description="Website Chat works." />
            </div>
          </Tile>
          <Tile name="ProgressIndicator" docs="components-progressindicator" use="Steps done out of a total. Counts results, not clicks.">
            <div className="w-full max-w-xs">
              <ProgressIndicator value={2} max={4} label="2 of 4 done" aria-label="Setup progress" />
            </div>
          </Tile>
          <Tile name="EmptyState" docs="components-emptystate" use="A view with nothing in it yet, and the next step.">
            <EmptyState size="panel" icon="message-2" title="No chats yet" description="Send yourself a test message to see one here." />
          </Tile>
        </ul>
      </section>

      <section aria-labelledby="primitives-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="primitives-heading" className="text-large font-semibold text-text-strong">
            Primitives
          </h2>
          <p className="text-body text-text-secondary">No product logic. Every screen and component uses these, never raw elements.</p>
        </div>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Tile name="Button" docs="primitives-button" use="Runs an action or opens a link.">
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="primary">Connect</Button>
              <Button variant="secondary">Skip</Button>
              <Button variant="ai" iconStart="ai-agent">
                Turn on
              </Button>
            </div>
          </Tile>
          <Tile name="TextField" docs="primitives-textfield" use="One line of input, with hint and error.">
            <div className="w-full">
              <TextField id="welcome-search" label="Search channels" hideLabel icon="search-normal" value={query} onChange={setQuery} />
            </div>
          </Tile>
          <Tile name="ChoiceGroup" docs="primitives-choicegroup" use="A short set of options as list, chips, tiles or rows.">
            <ChoiceGroup
              type="radio"
              layout="chips"
              size="sm"
              legend="Role"
              value={role}
              onChange={setRole}
              options={[
                { value: "agent", label: "Agent" },
                { value: "manager", label: "Manager" },
              ]}
            />
          </Tile>
          <Tile name="Badge" docs="primitives-badge" use="A short label with a tone.">
            <div className="flex flex-wrap justify-center gap-2">
              <Badge tone="success">Popular</Badge>
              <Badge tone="info">Beta</Badge>
              <Badge tone="ai" icon="magicpen">
                Growth plan
              </Badge>
            </div>
          </Tile>
          <Tile name="TextLink" docs="primitives-textlink" use="A link inside a sentence or under a card.">
            <p className="max-w-60 text-center text-body text-text-secondary">
              We will start you with Website Chat. <TextLink href="/channels">See all channels</TextLink>
            </p>
          </Tile>
          <Tile name="ChannelMark" docs="primitives-channelmark" use="A channel logo, from respond.io's catalog.">
            <div className="flex gap-3">
              <ChannelMark channel="whatsapp-cloud" label="WhatsApp" />
              <ChannelMark channel="messenger" label="Messenger" />
              <ChannelMark channel="instagram" label="Instagram" />
              <ChannelMark channel="telegram" label="Telegram" />
            </div>
          </Tile>
          <Tile name="Icon" docs="primitives-icon" use="Every icon, by respond.io's name for it.">
            <div className="flex gap-4 text-icon-secondary">
              <Icon name="ai-agent" size="md" />
              <Icon name="message-2" size="md" />
              <Icon name="workflow" size="md" />
              <Icon name="settings" size="md" />
            </div>
          </Tile>
          <Tile name="Spinner" docs="primitives-spinner" use="Loading, inside a button or a banner.">
            <Spinner size="md" label="Loading" />
          </Tile>
          <Tile full name="Tokens" docs="foundations-tokens" use="Colour, type, spacing on a 4px base, radius, motion.">
            <div className="flex items-end gap-1.5" aria-hidden>
              <span className="size-8 rounded-sm bg-bg-raised" />
              <span className="size-8 rounded-sm bg-border-focus" />
              <span className="size-8 rounded-sm bg-success" />
              <span className="size-8 rounded-sm bg-ai-tile" />
              <span className="size-8 rounded-sm bg-warning" />
            </div>
          </Tile>
        </ul>
      </section>

      <section aria-labelledby="agents-heading" className="grid gap-8 rounded-md border border-border-subtle bg-bg-surface p-8 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-3">
          <Badge tone="ai" icon="ai-agent">
            For AI tools
          </Badge>
          <h2 id="agents-heading" className="text-large font-semibold text-text-strong">
            Built so an AI tool uses it right the first time
          </h2>
          <p className="text-body text-pretty text-text-secondary">
            The code is the source of truth. Four layers tell an agent what exists, when to pick it, and stop it when it goes wrong.
          </p>
          <p className="text-body text-pretty text-text-secondary">
            The test: fresh agents rebuilt the Task 3 screen from the same prompt, with these layers. Both passed the lint on the first run. Even Claude Haiku, the smallest model, needed only 1 of the 5 corrections that the first run needed because of gaps in the docs.
          </p>
        </div>
        <ol className="flex flex-col gap-3">
          {AGENT_STEPS.map((step, index) => (
            <li key={step.file} className="flex gap-3 rounded-md border border-border-subtle bg-bg-canvas p-4">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-bg-raised text-caption font-semibold text-text-strong tabular-nums">{index + 1}</span>
              <div className="flex min-w-0 flex-col gap-1">
                <code className="text-caption font-medium break-all text-text-strong">{step.file}</code>
                <p className="text-caption text-pretty text-text-secondary">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
