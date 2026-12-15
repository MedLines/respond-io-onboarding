import { cn } from "@/lib/cn";

/**
 * The channels respond.io's catalog lists, by the names people read.
 * google-workspace and gmail are two channels: Google Workspace connects through Google, Gmail through SMTP.
 */
export type ChannelName =
  | "whatsapp-business"
  | "whatsapp-cloud"
  | "messenger"
  | "instagram"
  | "telegram"
  | "tiktok"
  | "viber"
  | "line"
  | "wechat"
  | "website-chat"
  | "custom-channel"
  | "google-workspace"
  | "gmail"
  | "outlook"
  | "yahoo"
  | "other-email";

/** Every channel, in catalog order. Stories and docs read this list. */
export const CHANNEL_NAMES: ChannelName[] = [
  "whatsapp-business",
  "whatsapp-cloud",
  "messenger",
  "instagram",
  "telegram",
  "tiktok",
  "viber",
  "line",
  "wechat",
  "website-chat",
  "custom-channel",
  "google-workspace",
  "gmail",
  "outlook",
  "yahoo",
  "other-email",
];

/** The names respond.io's catalog shows. Use them as the label when no text next to the mark names the channel. */
export const CHANNEL_LABELS: Record<ChannelName, string> = {
  "whatsapp-business": "WhatsApp Business App",
  "whatsapp-cloud": "WhatsApp Business Platform (API)",
  messenger: "Facebook Messenger",
  instagram: "Instagram",
  telegram: "Telegram",
  tiktok: "TikTok",
  viber: "Viber",
  line: "LINE",
  wechat: "WeChat",
  "website-chat": "Website Chat",
  "custom-channel": "Custom Channel",
  "google-workspace": "Google Workspace",
  gmail: "Gmail",
  outlook: "Microsoft 365 and Outlook",
  yahoo: "Yahoo",
  "other-email": "Other Email",
};

const CDN = "https://cdn.respond.io/platform/web/assets/static/images/channels";

/** The file for each channel on respond.io's CDN. Outlook has no file in the normal set, so it uses the circle set. */
const FILES: Record<ChannelName, string> = {
  "whatsapp-business": `${CDN}/normal/whatsapp_business.svg`,
  // respond.io's catalog shows the green WhatsApp logo on WhatsApp Business Platform (API). The Meta mark (whatsapp_cloud.svg) belongs to its separate WhatsApp Cloud API card.
  "whatsapp-cloud": `${CDN}/normal/whatsapp_business.svg`,
  messenger: `${CDN}/normal/facebook.svg`,
  instagram: `${CDN}/normal/instagram.svg`,
  telegram: `${CDN}/normal/telegram.svg`,
  tiktok: `${CDN}/normal/tiktok.svg`,
  viber: `${CDN}/normal/viber.svg`,
  line: `${CDN}/normal/line.svg`,
  wechat: `${CDN}/normal/wechat.svg`,
  "website-chat": `${CDN}/normal/webchat.svg`,
  "custom-channel": `${CDN}/normal/custom_channel.svg`,
  "google-workspace": `${CDN}/normal/gmail.svg`,
  gmail: `${CDN}/normal/smtp_gmail.svg`,
  outlook: `${CDN}/circle/outlook.svg`,
  yahoo: `${CDN}/normal/smtp_yahoo.svg`,
  "other-email": `${CDN}/normal/other_email.svg`,
};

/** sm 20px inside chips and next to text. md 32px for lists and rows. lg 48px is the size on respond.io's catalog cards. */
export type ChannelMarkSize = "sm" | "md" | "lg";

const SIZES: Record<ChannelMarkSize, { px: number; box: string }> = {
  sm: { px: 20, box: "size-5" },
  md: { px: 32, box: "size-8" },
  lg: { px: 48, box: "size-12" },
};

/** A label names the channel. decorative hides the mark when text next to it already names the channel. Give one. */
type A11yProps = { label: string; decorative?: never } | { decorative: true; label?: never };

export type ChannelMarkProps = A11yProps & {
  channel: ChannelName;
  /** Defaults to md (32px). */
  size?: ChannelMarkSize;
  /** Placement only: margin, position, grid or flex placement. */
  className?: string;
};

/**
 * A channel's logo, such as WhatsApp or Website Chat.
 * The logos are respond.io's own files, loaded from its CDN as they are. Nothing is copied into this repo.
 *
 * @import import { ChannelMark } from "@/components/primitives/channel-mark";
 */
export function ChannelMark({ channel, size = "md", label, className }: ChannelMarkProps) {
  const { px, box } = SIZES[size];
  return (
    // oxlint-disable-next-line nextjs/no-img-element -- remote SVG logos; the static export does not optimise images, so next/image adds nothing.
    <img
      src={FILES[channel]}
      alt={label ?? ""}
      width={px}
      height={px}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("shrink-0 select-none", box, className)}
    />
  );
}
