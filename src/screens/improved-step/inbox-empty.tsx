/** The empty conversation area, per phase and view. It names the view, never "your inbox is empty". */
import { EmptyState, type EmptyStateProps } from "@/components/onboarding/empty-state";
import { PrototypeNote } from "../_shared/prototype-note";
import type { FlowState, View } from "./flow";

export type InboxEmptyProps = {
  state: FlowState;
  hasChat: boolean;
  onOpenTestPage: () => void;
  onCopyLink: () => void;
  onSelectView: (view: View) => void;
  /** Opens Unassigned with the test chat selected. */
  onOpenChat: () => void;
  /** The note for the test page buttons, shown under them. */
  note: string;
};

const WAITING_TEXT = "Send a message from the test page.";

/** Titles for an empty view while no message has arrived yet. */
const WAITING_TITLES: Record<View, string> = {
  all: "No chats yet",
  mine: "No chats are assigned to you",
  unassigned: "Waiting for your first message",
};

function emptyCopy({ state, hasChat, onOpenTestPage, onCopyLink, onSelectView, onOpenChat }: InboxEmptyProps): EmptyStateProps {
  const { phase, view, viewPicked, sending } = state;
  if (phase === "waiting" || phase === "review") {
    return {
      icon: "inbox",
      title: viewPicked ? WAITING_TITLES[view] : "Waiting for your first message",
      description: viewPicked && view === "mine" ? "New chats wait in Unassigned." : WAITING_TEXT,
      primaryAction: { label: "Open the test page", onClick: onOpenTestPage, loading: sending },
      secondaryAction: { label: "Copy link", onClick: onCopyLink },
    };
  }
  if (hasChat) {
    return { icon: "message-circle", title: "No chat open", description: "Select a chat to reply." };
  }
  if (view === "mine") {
    return {
      icon: "inbox",
      title: "No chats are assigned to you",
      description: "1 chat is waiting in Unassigned.",
      primaryAction: { label: "Open it", onClick: onOpenChat },
    };
  }
  return {
    icon: "inbox",
    title: "No chats are waiting",
    description: "New chats show up here first.",
    primaryAction: { label: "Go to Mine", onClick: () => onSelectView("mine") },
  };
}

export function InboxEmpty(props: InboxEmptyProps) {
  return (
    <div className="flex flex-col items-center">
      <EmptyState {...emptyCopy(props)} />
      <div className="w-full max-w-sm">
        <PrototypeNote text={props.note} />
      </div>
    </div>
  );
}

/** Changes whenever the empty state changes, so the frame can fade the new one in. */
export const inboxEmptyKey = ({ state, hasChat }: Pick<InboxEmptyProps, "state" | "hasChat">) =>
  [state.phase, state.view, state.viewPicked, hasChat].join("-");
