import type { ChannelName } from "@/components/primitives/channel-mark";
import { track, type InstallRoute } from "@/lib/analytics";
import { stampOnboarding, updateOnboarding, type ChannelId, type CustomerPlace } from "@/lib/onboarding-store";

/** A catalog channel the user can connect. Custom Channel is locked on this plan, so it never reaches the store. */
export type ConnectableChannel = Exclude<ChannelName, "custom-channel">;

const EMAIL: ChannelName[] = ["google-workspace", "gmail", "outlook", "yahoo", "other-email"];

/** The store's channel for a catalog channel. Both WhatsApp kinds are "whatsapp" and the five email providers are "email". */
export function toChannelId(channel: ConnectableChannel): ChannelId {
  if (channel === "whatsapp-business" || channel === "whatsapp-cloud") return "whatsapp";
  if (EMAIL.includes(channel)) return "email";
  return channel as Exclude<ChannelId, "whatsapp" | "email">;
}

/** The catalog card for a store channel, the reverse of toChannelId: WhatsApp is the API card and Email is Other Email. */
export function toCatalogChannel(id: ChannelId): ConnectableChannel {
  if (id === "whatsapp") return "whatsapp-cloud";
  if (id === "email") return "other-email";
  return id;
}

/** Saves the channel, waiting for its test message, and records the funnel event with how it was set up. */
export function setUpChannel(channel: ConnectableChannel, recommended: boolean, route?: InstallRoute) {
  const id = toChannelId(channel);
  updateOnboarding({ channel: id, phase: "waiting", testMessage: null });
  stampOnboarding({ channelSetupAt: Date.now() });
  track("channel_setup_completed", { channel: id, install_route: route ?? (id === "website-chat" ? "test_page" : "oauth"), recommended });
}

/** The catalog card for each setup answer. "other" has no card. */
export const PLACE_CHANNELS: Partial<Record<CustomerPlace, ConnectableChannel>> = {
  website: "website-chat",
  whatsapp: "whatsapp-cloud",
  messenger: "messenger",
  instagram: "instagram",
  email: "other-email",
};
