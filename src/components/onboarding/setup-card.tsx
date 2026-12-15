import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/primitives/button";
import { ChannelMark, type ChannelName } from "@/components/primitives/channel-mark";
import { Icon, type IconName } from "@/components/primitives/icon";
import { Spinner } from "@/components/primitives/spinner";

/**
 * The kind of card.
 * - default: one channel among equals, a task on its own, or one answer in a set of choices with selected.
 * - recommended: the channel the setup answers point to. A blue border, a "Recommended for you" tag and a reason. One per screen.
 * - locked: the plan does not include it. A plan tag and "See plans" in place of Connect.
 */
export type SetupCardVariant = "default" | "recommended" | "locked";

/** The catalog tags, as respond.io shows them. popular: a channel most teams pick. beta: still in testing. new: just added. */
export type SetupCardTag = "popular" | "beta" | "new";

/**
 * Where a live task stands. Each status has its own icon and words, so colour is never the only signal.
 * - idle: no status area. The default.
 * - waiting: the app is waiting for something, such as a test message.
 * - received: it arrived. Say what arrived, when and where.
 * - problem: it cannot work yet. Say why and what happens next.
 */
export type SetupCardStatus = "idle" | "waiting" | "received" | "problem";

/** A button on the card. loading shows a spinner and blocks clicks. */
export type SetupCardAction = { label: string; onClick: () => void; loading?: boolean };

/** Recommended needs a reason and the screen's one primary action. Locked has no primary action and names the plan. */
type VariantProps =
  | {
      /** Defaults to default. */
      variant?: "default";
      /** A catalog tag on the card's top edge. */
      tag?: SetupCardTag;
      /** A primary button. One primary per screen: in a channel grid, only the recommended card has one. */
      primaryAction?: SetupCardAction;
      /**
       * Makes the card one answer in a set of choices. true shows the selected border and a tick, and the card's action gets aria-pressed="true".
       * false keeps the plain look with aria-pressed="false". Leave it out on a card that is not a choice.
       */
      selected?: boolean;
      /**
       * Points the user at this card, for example after a link from another screen: /channels?connect=messenger.
       * Shows the focus border only. It is not a choice, so the action gets no aria-pressed.
       */
      highlighted?: boolean;
      reason?: never;
      plan?: never;
    }
  | ({
      variant: "recommended";
      /** Names the setup answer behind the pick: "You said customers message you on your website." */
      reason: string;
      tag?: never;
      plan?: never;
      selected?: never;
      highlighted?: never;
    } & (
      | {
          /** The screen's one primary button, usually "Connect". */
          primaryAction: SetupCardAction;
        }
      | {
          /** While another part of the screen holds the one primary button, the recommended card's Connect steps down to secondary. */
          primaryAction?: never;
          secondaryAction: SetupCardAction;
        }
    ))
  | {
      variant: "locked";
      /** The plan that includes it, shown as the tag: "Advanced plan". */
      plan: string;
      primaryAction?: never;
      status?: "idle";
      tag?: never;
      reason?: never;
      selected?: never;
      highlighted?: never;
    };

/** The message that arrived, shown as it arrived: the text in an incoming bubble, then the time and the channel. */
export type SetupCardEvidence = {
  /** The user's own message: "Hi, do you deliver to Nasr City?" */
  text: string;
  /** The time and the channel: "10:42, Website Chat". */
  meta: string;
  /**
   * A view transition name for the bubble, such as "test-message". The same name on the next screen's bubble makes it
   * morph there on a route change. Only one element on a page may hold a name.
   */
  transitionName?: string;
};

/** statusText is required for every status but idle. received also requires the evidence. */
type StatusProps =
  | { status?: "idle"; statusText?: never; statusDetail?: never; evidence?: never }
  | {
      status: "waiting" | "problem";
      /** One short line: "Waiting for your message…", "We are checking your new account". */
      statusText: string;
      /** A second line with the reason and what happens next. */
      statusDetail?: string;
      evidence?: never;
    }
  | {
      status: "received";
      /** The line after the bold "Verified.", which the card adds: "Your test message arrived." */
      statusText: string;
      /** The message that arrived, drawn as an incoming chat bubble. */
      evidence: SetupCardEvidence;
      statusDetail?: never;
    };

/** The picture top-right: a channel's logo, which also sets the card's brand wash, or an icon for a task. */
/**
 * channel: the channel's logo. transitionName gives the logo a view transition name, such as "channel-whatsapp", so it
 * morphs into the logo with the same name on the next screen. Only one element on a page may hold a name.
 */
export type SetupCardMark = { channel: ChannelName; icon?: never; transitionName?: string } | { icon: IconName; channel?: never; transitionName?: never };

export type SetupCardProps = VariantProps &
  StatusProps & {
    /** Required. The channel or the task: "Website Chat", "Send yourself a test message". */
    title: string;
    /** Required. A channel logo or a task icon. */
    mark: SetupCardMark;
    /** One or two lines on what it does, in the catalog's words. */
    description?: string;
    /** A second, quieter button: "Connect" on a channel among equals, "See plans" on a locked card. */
    secondaryAction?: SetupCardAction;
    /** The body under the description, such as steps or a link. */
    children?: ReactNode;
    /** Defaults to 3. Use 2 when the card is the only content under the page title. */
    headingLevel?: 2 | 3 | 4;
    /** Placement only: margin, width, position, grid or flex placement. */
    className?: string;
  };

/** The mark and the hidden word screen readers hear before the status text. Problem needs a word: its text says what is wrong, not that it is wrong. */
const STATUSES: Record<"waiting" | "problem", { icon?: { name: IconName; color: string }; word?: string }> = {
  waiting: {},
  problem: { icon: { name: "alert-triangle", color: "text-warning" }, word: "Problem" },
};

type TagLook = { label: string; box: string; icon?: IconName; iconColor?: string };

/** Tag text uses the tag-* roles, which pass 4.5:1 on their fill in both themes. */
const TAGS: Record<SetupCardTag | "recommended", TagLook> = {
  popular: { label: "Popular", box: "bg-success-bg text-tag-success", icon: "award" },
  beta: { label: "Beta", box: "bg-info-bg text-tag-info" },
  new: { label: "New", box: "bg-warning-bg text-tag-warning" },
  recommended: { label: "Recommended for you", box: "bg-info-bg text-tag-info" },
};

const HEADINGS = { 2: "h2", 3: "h3", 4: "h4" } as const;

/**
 * A card in respond.io's channel catalog style: title, description and logo, a footer with the action, and an optional tag on the top edge.
 * It also carries a live setup task, such as the test message, with a status that changes while the user waits.
 * The buttons are its only controls. The card itself is not clickable.
 *
 * @import import { SetupCard } from "@/components/onboarding/setup-card";
 */
export function SetupCard(props: SetupCardProps) {
  const { title, mark, description, secondaryAction, children, headingLevel = 3, className } = props;
  const titleId = useId();
  const Heading = HEADINGS[headingLevel];

  return (
    <div
      style={{ "--wash": mark.channel ? `var(--rio-wash-${mark.channel})` : undefined }}
      className={cn(
        "relative flex flex-col rounded-md border bg-bg-canvas channel-wash",
        props.variant === "recommended" || props.selected || props.highlighted ? "border-border-focus" : "border-border-subtle",
        className,
      )}
    >
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Heading id={titleId} className="text-large font-semibold text-pretty text-text-primary">
                {title}
              </Heading>
              <CardTag look={tagLook(props)} />
              {description && <p className="text-body text-pretty text-text-secondary">{description}</p>}
              {props.reason && <p className="mt-2 text-body font-medium text-pretty text-text-primary">{props.reason}</p>}
            </div>
            <CardMark mark={mark} />
          </div>
          {children && <div className="text-body text-pretty text-text-primary">{children}</div>}
        </div>
        <StatusArea status={props.status ?? "idle"} text={props.statusText} detail={props.statusDetail} evidence={props.evidence} />
      </div>
      <CardFooter primary={props.primaryAction} secondary={secondaryAction} selected={props.selected} describedBy={titleId} />
    </div>
  );
}

/** The tag for the card, if any. Recommended always says so in words, so the blue border is never the only signal. */
function tagLook(props: SetupCardProps): TagLook | null {
  if (props.variant === "recommended") return TAGS.recommended;
  if (props.variant === "locked") return { label: props.plan, box: "bg-bg-raised text-text-secondary", icon: "lock", iconColor: "text-icon-secondary" };
  return props.tag ? TAGS[props.tag] : null;
}

/**
 * The tag sits on the card's top edge, half outside, 16px from the left like respond.io's catalog.
 * It follows the heading in the DOM, so a screen reader reads the title first.
 */
function CardTag({ look }: { look: TagLook | null }) {
  if (!look) return null;
  return (
    <span
      className={cn(
        "absolute -top-2.5 left-4 inline-flex h-5 items-center gap-1 rounded-sm px-1.5 text-caption font-semibold whitespace-nowrap",
        look.box,
      )}
    >
      {look.icon && <Icon name={look.icon} weight="strong" className={look.iconColor} />}
      {look.label}
    </span>
  );
}

/** A channel logo at 48px, as in the catalog, or a task icon on a 48px round tile. The title names it, so both are decorative. */
function CardMark({ mark }: { mark: SetupCardMark }) {
  if (mark.channel) {
    return (
      <span style={{ "--vt": mark.transitionName ?? "none" }} className="vt-name flex">
        <ChannelMark channel={mark.channel} size="lg" decorative />
      </span>
    );
  }
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-round bg-bg-raised">
      <Icon name={mark.icon} size="xl" className="text-text-primary" />
    </span>
  );
}

type StatusAreaProps = { status: SetupCardStatus; text?: string; detail?: string; evidence?: SetupCardEvidence };

/**
 * The live status. The region is always rendered, empty while idle, so screen readers announce each change
 * from waiting to received or problem. The visible box shows only when there is a status.
 * On received, the region holds only "Verified." and the text, so that is what is announced. The bubble sits after it.
 */
function StatusArea({ status, text, detail, evidence }: StatusAreaProps) {
  return (
    <>
      <div role="status">
        {status === "received" && text && <VerifiedLine text={text} />}
        {(status === "waiting" || status === "problem") && text && <StatusBox status={status} text={text} detail={detail} />}
      </div>
      {status === "received" && evidence && <EvidenceBubble evidence={evidence} />}
    </>
  );
}

function StatusBox({ status, text, detail }: { status: "waiting" | "problem"; text: string; detail?: string }) {
  const parts = STATUSES[status];
  return (
    <div data-status={status} className="mt-3 flex items-start gap-2 rounded-sm bg-bg-raised px-3 py-2.5">
      <span className="flex h-5 shrink-0 items-center">
        {parts.icon ? <Icon name={parts.icon.name} weight="strong" className={parts.icon.color} /> : <Spinner className="text-info" />}
      </span>
      <p className="flex min-w-0 flex-col text-body text-pretty">
        {parts.word && <span className="sr-only">{`${parts.word}: `}</span>}
        <span className="font-medium text-text-primary">{text}</span>
        {detail && <span className="text-text-secondary">{detail}</span>}
      </p>
    </div>
  );
}

/** The success line: a green tick, a bold "Verified." and the text. The word carries the meaning, so colour is never the only signal. */
function VerifiedLine({ text }: { text: string }) {
  return (
    <p data-status="received" className="mt-3 flex items-start gap-2 text-body text-pretty text-text-primary">
      <span className="flex h-5 shrink-0 items-center">
        <Icon name="check-circle" size="md" weight="strong" className="text-success" />
      </span>
      <span>
        <span className="font-semibold text-text-strong">Verified.</span> {text}
      </span>
    </p>
  );
}

/**
 * The user's own message as it arrived, in the Inbox's incoming bubble, with the time and the channel under it.
 * It enters once with opacity and 8px of rise over 300ms. With reduced motion it only fades.
 */
function EvidenceBubble({ evidence }: { evidence: SetupCardEvidence }) {
  return (
    <figure className="mt-2 ml-7 flex max-w-md flex-col items-start gap-1 transition duration-300 ease-out starting:opacity-0 motion-safe:starting:translate-y-2">
      <blockquote
        style={{ "--vt": evidence.transitionName ?? "none" }}
        className="vt-name rounded-md bg-bg-raised px-3 py-1.5 text-reading text-pretty wrap-break-word text-text-strong"
      >
        <p>{evidence.text}</p>
      </blockquote>
      <figcaption className="text-caption text-text-muted">{evidence.meta}</figcaption>
    </figure>
  );
}

type CardFooterProps = { primary?: SetupCardAction; secondary?: SetupCardAction; selected?: boolean; describedBy: string };

/**
 * A divider, then the actions on the right. The primary button sits last, at the far right.
 * On a choice card, the action is a toggle button with aria-pressed: the secondary action, or the primary when there is no secondary.
 * The visible "Selected" line is hidden from screen readers, because aria-pressed already says it.
 */
function CardFooter({ primary, secondary, selected, describedBy }: CardFooterProps) {
  if (!primary && !secondary) return null;
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle px-4 py-3">
      {selected !== undefined && (
        // Always there on a choice card, so the footer never reflows. The tick and the word cross-fade in.
        <span
          aria-hidden
          data-state={selected ? "shown" : "hidden"}
          className={cn("swap-layer me-auto flex items-center gap-1.5 text-body font-medium text-text-primary", selected ? "swap-in" : "swap-out")}
        >
          <Icon name="tick-circle" variant="bold" size="sm" className="text-info" />
          Selected
        </span>
      )}
      {secondary && <CardButton action={secondary} variant="secondary" pressed={selected} describedBy={describedBy} />}
      {primary && <CardButton action={primary} variant="primary" pressed={secondary ? undefined : selected} describedBy={describedBy} />}
    </div>
  );
}

type CardButtonProps = { action: SetupCardAction; variant: "primary" | "secondary"; pressed?: boolean; describedBy: string };

/**
 * Footer actions are 32px, padding 0 14px, as respond.io's step and catalog actions, measured on 15 Dec 2026.
 * The name is the label, then the card title: "Connect Website Chat", not 14 bare "Connect"s. The visible label comes first, so voice control still finds it.
 */
function CardButton({ action, variant, pressed, describedBy }: CardButtonProps) {
  const id = useId();
  return (
    <Button id={id} variant={variant} size="md" loading={action.loading} onClick={action.onClick} aria-pressed={pressed} aria-labelledby={`${id} ${describedBy}`}>
      {action.label}
    </Button>
  );
}
