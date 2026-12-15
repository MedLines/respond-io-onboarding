import type { SetupCardMark, SetupCardTag } from "@/components/onboarding/setup-card";
import type { InstallRoute } from "@/lib/analytics";
import type { ChannelName } from "@/components/primitives/channel-mark";

export type CatalogChannel = {
  channel: ChannelName;
  title: string;
  description: string;
  tag?: SetupCardTag;
  plan?: string;
  /** Other words people search for: "live", "widget", "wa". The title always matches too. */
  keywords?: string[];
};

export type CatalogSection = { id: string; title: string; channels: CatalogChannel[] };

export const SECTIONS: CatalogSection[] = [
  {
    id: "business-messaging",
    title: "Business messaging",
    channels: [
      {
        channel: "whatsapp-cloud",
        title: "WhatsApp Business Platform (API)",
        description: "Use the official WhatsApp API to message customers at scale.",
        tag: "popular",
        keywords: ["wa", "whatsapp business app", "meta"],
      },
      { channel: "messenger", title: "Facebook Messenger", description: "Reply to messages sent to your Facebook Page.", tag: "popular", keywords: ["fb", "meta", "chat"] },
      { channel: "instagram", title: "Instagram", description: "Reply to direct messages and story replies.", keywords: ["ig", "insta", "dm", "meta"] },
      { channel: "telegram", title: "Telegram", description: "Connect a Telegram bot and chat with customers.", keywords: ["bot", "chat"] },
      { channel: "tiktok", title: "TikTok", description: "Reply to direct messages on your TikTok business account.", tag: "beta", keywords: ["dm"] },
      { channel: "viber", title: "Viber", description: "Message customers from a Viber business account.", keywords: ["chat"] },
      { channel: "line", title: "LINE", description: "Connect a LINE Official Account.", keywords: ["chat"] },
      { channel: "wechat", title: "WeChat", description: "Connect a WeChat Official Account." },
    ],
  },
  {
    id: "email",
    title: "Email",
    channels: [
      { channel: "google-workspace", title: "Google Workspace", description: "Connect an email address on Google Workspace.", keywords: ["email", "mail", "gmail"] },
      { channel: "gmail", title: "Gmail", description: "Connect a Gmail address.", keywords: ["email", "google"] },
      { channel: "outlook", title: "Microsoft 365 and Outlook", description: "Connect a Microsoft 365 or Outlook address.", tag: "new", keywords: ["email", "mail", "office", "hotmail"] },
      { channel: "yahoo", title: "Yahoo", description: "Connect a Yahoo Mail address.", keywords: ["email"] },
      { channel: "other-email", title: "Other Email", description: "Connect any email address with IMAP and SMTP.", keywords: ["mail", "imap", "smtp"] },
    ],
  },
  {
    id: "live-chat",
    title: "Live chat",
    channels: [
      {
        channel: "website-chat",
        title: "Website Chat",
        description: "Add a chat widget to your website and reply to visitors from the Inbox.",
        keywords: ["live chat", "widget", "web"],
      },
      { channel: "custom-channel", title: "Custom Channel", description: "Connect any messaging platform through our API.", plan: "Advanced plan", keywords: ["api", "webhook"] },
    ],
  },
];

export type WhatsAppRoute = "coexistence" | "personal" | "new-number" | "move-number";

export type WhatsAppRouteInfo = {
  route: WhatsAppRoute;
  label: string;
  /** One line on what happens to the chats. */
  description: string;
  tag?: string;
  mark: SetupCardMark;
  /** What the user does next, in order. Personal WhatsApp has none: it cannot connect as it is. */
  steps: string[];
  /** Limits to know before picking, in one muted line. Only from the Task 1 evidence. */
  limits?: string;
  /** How the number connects, for channel_setup_completed. Personal WhatsApp cannot connect, so it has none. */
  installRoute?: InstallRoute;
};

const TEST_STEP = "Send yourself a test message to check it works.";

/** The answers to "Where is this number now?" on /channels/whatsapp. */
export const WHATSAPP_ROUTES: WhatsAppRouteInfo[] = [
  {
    route: "coexistence",
    label: "WhatsApp Business app",
    description: "Keep using the app. Your chats stay in it.",
    tag: "Recommended",
    mark: { channel: "whatsapp-business" },
    steps: ["Sign in with Meta.", "Scan the code with the WhatsApp Business app to link the number.", TEST_STEP],
    // respond.io WhatsApp Business App Quick Start (Coexistence), cited in the Task 1 report, WhatsApp section, Fact 3.
    limits: "Beta. Meta checks the number first, you open the app at least every 14 days, and past chats stay in the app.",
    installRoute: "whatsapp_business_app",
  },
  {
    route: "personal",
    label: "Personal WhatsApp",
    description: "It cannot connect as it is. Your chats stay in WhatsApp.",
    mark: { icon: "user-square" },
    steps: [],
  },
  {
    route: "new-number",
    label: "Not on WhatsApp yet",
    description: "A new number. There are no chats to move.",
    mark: { icon: "add" },
    steps: ["Sign in with Meta.", "Add the number and enter the code WhatsApp sends to it.", TEST_STEP],
    installRoute: "whatsapp_new_number",
  },
  {
    route: "move-number",
    label: "With another provider",
    description: "Old chats stay with that provider.",
    mark: { icon: "arrow-down-left" },
    steps: ["Turn off two-step verification with your old provider.", "Sign in with Meta and verify the number with a code.", TEST_STEP],
    installRoute: "whatsapp_move_number",
  },
];

/** True when the title or a keyword holds the search text, ignoring case and extra spaces. */
export function matches({ title, keywords = [] }: CatalogChannel, query: string) {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  return q === "" || [title, ...keywords].some((word) => word.toLowerCase().includes(q));
}
