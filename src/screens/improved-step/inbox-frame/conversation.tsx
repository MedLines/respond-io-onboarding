/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set.
 * The conversation area: the chat header across the top, then the thread or the empty state, with the side panel on the right.
 * In the header the name, the assignee and the lifecycle stage chip carry meaning. The chip opens the stage menu.
 * The tools and Close are drawn for context, hidden from screen readers and take no focus.
 */
import type { ReactNode, Ref } from "react";
import { Badge } from "@/components/primitives/badge";
import { Button } from "@/components/primitives/button";
import { Icon, type IconName } from "@/components/primitives/icon";
import { Avatar } from "./avatar";
import { ReplyBox } from "./reply-box";
import { StageMenu } from "./stage-menu";
import { IncomingBubble, OutgoingBubble, Strong, SystemLine } from "./thread-parts";
import { stageOf, TIMES, USER, VISITOR, type FlowState, type StageId } from "../flow";

/** The test contact's lifecycle stage, its changes, and the note that explains stages on the first chat. */
export type Lifecycle = Pick<FlowState, "stage" | "stageLog"> & {
  showNote: boolean;
  onPick: (stage: StageId) => void;
  onDismissNote: () => void;
  /** Opens the setup guide and scrolls to its Lifecycle step, the one place that explains stages. */
  onShowStages: () => void;
};

const HEADER_TOOLS: IconName[] = ["people", "search-normal", "timer"];

type ConversationProps = {
  chatOpen: boolean;
  assigned: boolean;
  replies: string[];
  /** Shown when no chat is open. */
  empty: ReactNode;
  /** A new key fades the empty state in. */
  emptyKey: string;
  /** The side panel and its tab strip, right of the thread. */
  side: ReactNode;
  replyRef: Ref<HTMLTextAreaElement>;
  onSend: (text: string) => void;
  lifecycle: Lifecycle;
};

export function Conversation(props: ConversationProps) {
  const { chatOpen, assigned, replies, empty, emptyKey, side, replyRef, onSend, lifecycle } = props;
  if (chatOpen) {
    return (
      <section aria-labelledby="chat-title" className="flex min-h-0 min-w-0 flex-1 flex-col bg-bg-canvas">
        <ChatHeader assigned={assigned} lifecycle={lifecycle} />
        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <Thread replies={replies} lifecycle={lifecycle} />
            <ReplyBox ref={replyRef} onSend={onSend} />
          </div>
          {side}
        </div>
      </section>
    );
  }
  return (
    <div className="flex min-h-0 min-w-0 flex-1 bg-bg-canvas">
      <div className="flex min-w-0 flex-1 scroll-stable">
        <div key={emptyKey} className="m-auto transition-opacity duration-200 ease-out starting:opacity-0 motion-reduce:transition-none">
          {empty}
        </div>
      </div>
      {side}
    </div>
  );
}

function ChatHeader({ assigned, lifecycle }: { assigned: boolean; lifecycle: Lifecycle }) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border-subtle bg-bg-surface px-4">
      <Avatar person="contact" initials={VISITOR.initials} />
      <div className="flex min-w-0 shrink flex-col">
        <div className="flex items-center gap-2">
          <h2 id="chat-title" className="truncate text-label font-semibold text-text-strong">
            {VISITOR.name}
          </h2>
          <Badge>Test</Badge>
        </div>
        {assigned && <p className="truncate text-caption text-text-secondary">Conversation auto-closes tomorrow, {TIMES.reply}</p>}
      </div>
      <StageMenu stage={lifecycle.stage} onPick={lifecycle.onPick} className="hidden shrink-0 xl:block" />
      <div className="ms-auto flex shrink-0 items-center gap-4">
        <p className="flex items-center gap-1.5 text-label font-medium text-text-secondary">
          <span className="sr-only">Assigned to</span>
          {assigned ? <Avatar person="user" initials={USER.initials} size="xs" /> : <Avatar person="unassigned" size="xs" />}
          <span className="max-sm:sr-only">{assigned ? USER.name : "Unassigned"}</span>
          <Icon name="arrow-down" />
        </p>
        <span aria-hidden className="hidden items-center gap-4 text-text-primary xl:flex">
          {HEADER_TOOLS.map((name) => (
            <Icon key={name} name={name} size="md" />
          ))}
          <span className="flex items-center gap-1">
            <Icon name="call" size="md" />
            <Icon name="arrow-down" />
          </span>
        </span>
        <span aria-hidden className="flex items-center gap-3 text-text-primary">
          <span className="hidden h-7 items-center gap-1.5 rounded-md border border-border-subtle px-2.5 text-label font-medium sm:flex">
            <Icon name="tick-circle" />
            Close
          </span>
          <Icon name="more" size="md" />
        </span>
      </div>
    </header>
  );
}

/** The messages. A log region, so screen readers read new messages as they arrive. */
type ThreadProps = { replies: string[]; lifecycle: Lifecycle };

function Thread({ replies, lifecycle }: ThreadProps) {
  /** Stage changes made before any reply sit after the first message. Later ones follow the reply they came after. */
  const changesAfter = (count: number) =>
    lifecycle.stageLog.filter((change) => change.after === count).map((change, index) => <StageLine key={`${count}-${index}`} stage={change.stage} />);
  return (
    <div role="log" aria-label={`Messages with ${VISITOR.name}`} className="flex min-h-0 flex-1 flex-col gap-4 scroll-stable px-4 py-4">
      {/* respond.io's date chip: 24px tall, padding 2px 4px. */}
      <span className="flex h-6 items-center self-center rounded-sm bg-bg-raised px-1 py-0.5 text-caption text-text-secondary">Today</span>
      <SystemLine>
        Lifecycle Stage <Strong>New Lead</Strong> added
      </SystemLine>
      {lifecycle.showNote && <LifecycleNote lifecycle={lifecycle} />}
      <SystemLine icon="sticker">
        Conversation opened by <Strong>{VISITOR.name}</Strong>
      </SystemLine>
      <IncomingBubble>{VISITOR.message}</IncomingBubble>
      {changesAfter(0)}
      {/* As in respond.io: the first reply assigns the chat, and the plain system line sits above that reply. */}
      {replies.length > 0 && (
        <SystemLine>
          Assigned to <Strong>you</Strong>
        </SystemLine>
      )}
      {replies.map((text, index) => (
        // Replies are only appended, so the index is a stable key.
        <ReplyEntry key={index} text={text}>
          {changesAfter(index + 1)}
        </ReplyEntry>
      ))}
    </div>
  );
}

function StageLine({ stage }: { stage: StageId }) {
  return (
    <SystemLine>
      Lifecycle Stage changed to <Strong>{stageOf(stage).label}</Strong>
    </SystemLine>
  );
}

/**
 * One line under the first stage line, on the first chat only, styled like respond.io's own system lines.
 * Inline in the thread, never over it, and far from the reply box.
 */
function LifecycleNote({ lifecycle }: { lifecycle: Lifecycle }) {
  function dismiss() {
    lifecycle.onDismissNote();
    document.getElementById("reply-input")?.focus();
  }
  return (
    <div className="-mt-3 flex items-center justify-center self-center text-body text-text-secondary">
      <span>New chats start as New Lead.</span>
      <Button size="sm" variant="ghost" onClick={lifecycle.onShowStages}>
        Show stages
      </Button>
      <Button size="sm" variant="ghost" iconOnly="close" aria-label="Dismiss the lifecycle tip" onClick={dismiss} />
    </div>
  );
}

/** One sent reply, then the stage changes made after it. */
function ReplyEntry({ text, children }: { text: string; children: ReactNode }) {
  return (
    <>
      <OutgoingBubble>{text}</OutgoingBubble>
      {children}
    </>
  );
}
