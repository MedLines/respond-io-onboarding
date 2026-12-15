/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set.
 * The chat list column: Chats and Calls tabs, the filter row, an optional hint and the chat rows.
 * Only the chat row works. The tabs, filter and toggle are drawn for context, hidden from screen readers and take no focus.
 */
import type { MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/primitives/badge";
import { Icon } from "@/components/primitives/icon";
import { Avatar } from "./avatar";
import { LifecycleTag } from "./thread-parts";
import { TIMES, USER, VIEWS, VISITOR, type FlowState } from "../flow";

type ChatListProps = {
  state: FlowState;
  hasChat: boolean;
  /** One line under the filter row. */
  hint: string | null;
  onOpenChat: () => void;
};

const EMPTY_LIST = { all: "No chats yet", mine: "No chats are assigned to you", unassigned: "No chats are waiting" } as const;

export function ChatList({ state, hasChat, hint, onOpenChat }: ChatListProps) {
  const label = VIEWS.find((item) => item.id === state.view)?.label;
  return (
    <section
      aria-labelledby="chat-list-title"
      className={cn(
        "shrink-0 flex-col border-border-subtle bg-bg-surface max-md:border-b md:flex md:w-56 md:border-e xl:w-64 2xl:w-76",
        hasChat ? "flex" : "hidden",
      )}
    >
      <h2 id="chat-list-title" className="sr-only">
        {label}
      </h2>
      <div aria-hidden className="flex h-12 shrink-0 items-stretch gap-1 border-b border-border-subtle px-2">
        <span className="relative flex items-center px-3 text-large font-semibold text-text-link">
          Chats
          <span className="absolute inset-x-0 bottom-0 h-0.75 rounded-t-sm bg-border-focus" />
        </span>
        <span className="flex items-center px-3 text-large font-semibold text-text-secondary">Calls</span>
        <span className="ms-auto flex items-center gap-3 pe-2 text-text-primary">
          <Icon name="user-circle-add" size="md" />
          <Icon name="search-normal" size="md" />
        </span>
      </div>
      <div aria-hidden className="flex h-10 shrink-0 items-center justify-between gap-3 px-4 whitespace-nowrap text-text-primary">
        <span className="flex items-center gap-1 text-label">
          Open, Newest
          <Icon name="arrow-down" size="xs" />
        </span>
        <span className="hidden items-center gap-1.5 text-caption xl:flex">
          <span className="flex h-4 w-7 items-center rounded-pill bg-bg-raised-hover p-0.5">
            <span className="size-3 rounded-round bg-on-fill" />
          </span>
          Unreplied
        </span>
      </div>
      {hint && (
        <p key={hint} className="px-4 pb-2 text-caption text-pretty text-text-secondary transition-opacity duration-200 ease-out starting:opacity-0 motion-reduce:transition-none">
          {hint}
        </p>
      )}
      {hasChat ? (
        <ul className={cn("flex-col px-2", state.chatOpen ? "hidden md:flex" : "flex")}>
          <li>
            <ChatRow state={state} onOpen={onOpenChat} />
          </li>
        </ul>
      ) : (
        <p className="px-4 py-4 text-center text-caption font-semibold text-text-secondary">{EMPTY_LIST[state.view]}</p>
      )}
    </section>
  );
}

function ChatRow({ state, onOpen }: { state: FlowState; onOpen: () => void }) {
  const lastReply = state.replies.at(-1);
  const replied = lastReply !== undefined;
  /** text-secondary is under 4.5:1 on the selected fill, so the open row uses text-primary. */
  const muted = state.chatOpen ? "text-text-primary" : "text-text-secondary";
  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen();
  }
  return (
    <a
      href="#chat-test-visitor"
      aria-current={state.chatOpen ? "true" : undefined}
      onClick={open}
      className={cn(
        "flex gap-3 rounded-md p-2.5 transition duration-150 ease-out starting:opacity-0 motion-reduce:transition-none",
        "outline-border-focus focus-visible:outline-2 focus-visible:-outline-offset-2",
        state.chatOpen ? "bg-bg-selected" : "hover:bg-action-ghost-hover",
      )}
    >
      <Avatar person="contact" initials={VISITOR.initials} channel />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center gap-2">
          <span className="truncate text-label font-semibold text-text-strong">{VISITOR.name}</span>
          <Badge>Test</Badge>
          <span className={cn("ms-auto shrink-0 text-caption tabular-nums", muted)}>{replied ? TIMES.reply : TIMES.message}</span>
        </span>
        <span className="flex items-center gap-1">
          <Icon name={replied ? "arrow-up-right" : "arrow-down-left"} className={replied ? "text-info" : "text-warning"} />
          <span className={cn("min-w-0 flex-1 truncate text-body", muted)}>
            {replied && <span className="sr-only">You: </span>}
            {replied ? lastReply : VISITOR.message}
          </span>
        </span>
        <span className="flex items-center justify-between gap-2">
          <LifecycleTag stage={state.stage} />
          <span className="sr-only">{replied ? `Assigned to ${USER.name}` : "Unassigned"}</span>
          {replied ? <Avatar person="user" initials={USER.initials} size="xs" /> : <Avatar person="unassigned" size="xs" />}
        </span>
      </span>
    </a>
  );
}
