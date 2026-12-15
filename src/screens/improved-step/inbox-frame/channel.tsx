/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set.
 * The channel the test chat came in on. The screen reads it from the onboarding store and provides it here,
 * so the chat row, the thread, the reply box, the contact panel and the guide all name the same channel.
 */
import { createContext, useContext } from "react";
import type { ChannelName } from "@/components/primitives/channel-mark";
import { CHANNEL_LABELS } from "@/lib/onboarding-rules";
import type { ChannelId } from "@/lib/onboarding-store";

/** respond.io's logo for each store channel. Matches Home. */
const MARKS: Record<ChannelId, ChannelName> = {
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

export type InboxChannel = {
  id: ChannelId;
  /** The ChannelMark key for the logo. */
  mark: ChannelName;
  /** "WhatsApp", "Website Chat". */
  label: string;
};

/** A direct visit has no channel in the store, so the Inbox shows Website Chat. */
export function describeChannel(channel: ChannelId | null): InboxChannel {
  const id = channel ?? "website-chat";
  return { id, mark: MARKS[id], label: CHANNEL_LABELS[id] };
}

const ChannelContext = createContext<InboxChannel>(describeChannel(null));

export const ChannelProvider = ChannelContext.Provider;

export function useInboxChannel() {
  return useContext(ChannelContext);
}
