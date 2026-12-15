/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set. The reply box.
 * Enter sends, Shift and Enter add a new line. The text box and Send work. The channel picker, AI Assist, toolbar,
 * Add comment and Summarize are drawn for context, hidden from screen readers and take no focus.
 */
import { useState, type FormEvent, type KeyboardEvent, type Ref } from "react";
import { Button } from "@/components/primitives/button";
import { Icon, type IconName } from "@/components/primitives/icon";
import { ChannelMark } from "@/components/primitives/channel-mark";
import { useInboxChannel } from "./channel";
import { VISITOR } from "../flow";

const TOOLS: IconName[] = ["emoji-happy", "microphone", "attach-circle", "document-text", "message-programming"];

type ReplyBoxProps = {
  ref?: Ref<HTMLTextAreaElement>;
  onSend: (text: string) => void;
};

export function ReplyBox({ ref, onSend }: ReplyBoxProps) {
  const [draft, setDraft] = useState("");
  const channel = useInboxChannel();
  const text = draft.trim();

  function send() {
    if (!text) return;
    onSend(text);
    setDraft("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send();
  }

  function sendOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  /**
   * The prototype controls sit fixed at the bottom right. Under 1280px the reply box keeps clear of them: room below it
   * to 1024px, room beside it from 1024px. On phones the page scrolls, and the text box's scroll margin keeps it above the pill.
   */
  return (
    <form onSubmit={submit} className="shrink-0 px-4 pb-3 md:max-lg:pb-60 lg:max-xl:pe-64">
      <div className="rounded-md border border-border-subtle bg-bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-border-focus">
        <div className="flex items-center justify-between gap-3 px-3 pt-3">
          <p className="flex items-center gap-2 text-label font-semibold text-text-primary">
            <ChannelMark channel={channel.mark} size="sm" decorative />
            {channel.label}
            <Icon name="arrow-down" className="text-icon-secondary" />
          </p>
          {/* Violet text is under 4.5:1 on the light surface, so only the icon carries the AI colour. */}
          <span aria-hidden className="flex items-center gap-1.5 text-label font-semibold text-text-primary">
            <Icon name="magicpen" variant="bold" className="text-ai" />
            AI Assist
          </span>
        </div>
        <label htmlFor="reply-input" className="sr-only">
          Reply to {VISITOR.name}
        </label>
        <textarea
          ref={ref}
          id="reply-input"
          rows={2}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={sendOnEnter}
          aria-describedby="reply-hint"
          placeholder="Use '/' for snippets, '$' for variables, ':' for emoji"
          className="block w-full scroll-mb-32 resize-none bg-transparent px-3 py-2 text-large text-text-primary outline-none placeholder:text-text-secondary md:text-body"
        />
        <p id="reply-hint" className="sr-only">
          Enter to send, Shift and Enter for a new line
        </p>
        <div className="flex items-center gap-3 px-3 pb-3">
          <span aria-hidden className="flex items-center gap-3 text-text-primary">
            <Icon name="magicpen" size="md" className="text-text-disabled" />
            <span className="h-4 w-px bg-border-subtle" />
            {TOOLS.map((name) => (
              <Icon key={name} name={name} size="md" />
            ))}
          </span>
          <Button type="submit" variant="primary" size="sm" iconOnly="send" aria-label="Send reply" disabled={!text} className="ms-auto" />
        </div>
      </div>
      <div aria-hidden className="flex items-center justify-between px-1 pt-3 text-label font-medium">
        <span className="flex items-center gap-1.5 text-text-primary">
          <Icon name="message-text" variant="bold" />
          Add comment
        </span>
        <span className="flex items-center gap-1.5 text-text-primary">
          <Icon name="document-text" variant="bold" className="text-ai" />
          Summarize
        </span>
      </div>
    </form>
  );
}
