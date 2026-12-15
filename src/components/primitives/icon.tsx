/*
 * respond.io's icons, read from the icon-font class names in their live app (Dec 2026). They are Iconsax names.
 *
 * | Where                   | respond.io class   | Our name              | Glyph                                           |
 * | ----------------------- | ------------------ | --------------------- | ----------------------------------------------- |
 * | Rail: Onboarding (on)   | book-saved-bold    | book-saved, bold      | Iconsax BookSaved                               |
 * | Rail                    | element-2          | element-2             | Iconsax Element (their font's element-2 glyph)  |
 * | Rail: Inbox             | direct-inbox       | direct-inbox          | Iconsax DirectInbox                             |
 * | Rail: Contacts          | custom-user-square | custom-user-square    | respond.io's own; same shape as UserSquare      |
 * | Rail: AI Agents         | ai-agent           | ai-agent              | respond.io's own; traced below as AiAgent       |
 * | Rail: Broadcasts        | custom-broadcast   | custom-broadcast      | respond.io's own; traced below as Broadcast     |
 * | Rail: Workflows         | workflow           | workflow              | respond.io's own; traced below as Workflow      |
 * | Rail: Reports           | chart-2            | chart-2               | Iconsax Chart2                                  |
 * | Rail: Settings          | settings           | settings, setting-2   | the gear, Iconsax Setting2                      |
 * | Rail: bottom            | search             | search, search-normal | Iconsax SearchNormal1                           |
 * | Rail: bottom            | message-question   | message-question      | Iconsax MessageQuestion                         |
 * | Rail: bottom            | notification-bing  | notification-bing     | Iconsax NotificationBing                        |
 * | Trial strip             | info-circle-bold   | info-circle, bold     | Iconsax InfoCircle                              |
 * | Checklist: done         | tick-circle-bold   | tick-circle, bold     | Iconsax TickCircle                              |
 * | Checklist: to do        | tick-circle        | tick-circle           | Iconsax TickCircle                              |
 * | Checklist: chevron      | arrow-down         | arrow-down            | the chevron, Iconsax ArrowDown2                 |
 * | Resources: Inbox intro  | video-circle       | video-circle          | Iconsax VideoCircle                             |
 * | Resources: support      | message-2          | message-2             | Iconsax Message2                                |
 * | Resources: demo         | device-message     | device-message        | Iconsax DeviceMessage                           |
 * | Resources: Help center  | help-circle        | help-circle           | not in Iconsax; drawn below as HelpCircle       |
 * | Resources: Video guides | book               | book                  | Iconsax Book, the document with lines           |
 * | AI step row             | messages-1-bold    | messages-1, bold      | Iconsax Messages1                               |
 * | AI step row             | refresh-circle-bold | refresh-circle, bold | Iconsax RefreshCircle                           |
 * | AI step row             | profile-2user-bold | profile-2user, bold   | Iconsax Profile2User                            |
 * | AI step row             | ai-knowledge-source-bold | ai-knowledge-source | respond.io's own; drawn below    |
 * | AI step button          | ai-agent           | ai-agent              | traced below as AiAgent                         |
 */
import {
  Add,
  ArrowDown2,
  ArrowLeft,
  ArrowLeft2,
  ArrowRight,
  ArrowRight2,
  ArrowUp2,
  AttachCircle,
  Award,
  Book,
  BookSaved,
  Call,
  CallCalling,
  Chart2,
  Clock,
  CloseCircle,
  Copy,
  Danger,
  DeviceMessage,
  DirectInbox,
  Dislike,
  DocumentText,
  Electricity,
  Element,
  EmojiHappy,
  ExportSquare,
  Hierarchy,
  InfoCircle,
  Like1,
  Lock,
  Magicpen,
  Message,
  Message2,
  MessageProgramming,
  MessageQuestion,
  MessageText,
  Messages1,
  Microphone,
  More,
  NotificationBing,
  People,
  Profile2User,
  Record,
  RefreshCircle,
  SearchNormal1,
  Send,
  Setting2,
  SidebarLeft,
  SidebarRight,
  Status,
  Sticker,
  TickCircle,
  Timer1,
  UserCirlceAdd,
  UserMinus,
  UserSquare,
  UserTag,
  VideoCircle,
  VolumeHigh,
  Warning2,
  type Icon as IconsaxIcon,
} from "iconsax-reactjs";
import { useId } from "react";
import { cn } from "@/lib/cn";

/** One Iconsax glyph. turn rotates it, for shapes Iconsax draws in one direction only, such as a plain X. */
type Glyph = { svg: IconsaxIcon; turn?: string };

/** Iconsax has no plain X. Its plus, turned 45 degrees and scaled back to the plus's size, stands in. */
const CLOSE: Glyph = { svg: Add, turn: "rotate-45 scale-125" };

/**
 * A glyph drawn here on Iconsax's 24 grid: 1.5 stroke, round caps and joins, in currentColor.
 * For respond.io's own icons, which are not in Iconsax. Bold draws the same outline, as these are only used linear.
 */
function traced(name: string, paths: string[]): IconsaxIcon {
  const Traced: IconsaxIcon = ({ variant: _variant, color = "currentColor", size = 24, ...rest }) => (
    <svg {...rest} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none">
      {paths.map((d) => (
        <path key={d} d={d} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
  Traced.displayName = name;
  return Traced;
}

/*
 * respond.io's custom rail glyphs, traced from their icon font rendered at 180px and checked by overlay against it.
 * AiAgent: a rounded square, open at the top right, with a smile and a 4-point sparkle in the gap.
 * Broadcast: a megaphone with its handle and three sound lines. Workflow: one box on top, two below, joined by a bar.
 */
const AiAgent = traced("AiAgent", ["M12.75 3.05H9c-5 0-7 2-7 7v5.25c0 5 2 7 7 7h6.1c5 0 7-2 7-7v-4.75", "M8.8 9.05v1.75M15.1 9.05v1.75M7.65 15.05c2.45 2.2 6.25 2.2 8.7 0", "M19.1 1.8c.35 1.6 1.4 2.65 3 3-1.6.35-2.65 1.4-3 3-.35-1.6-1.4-2.65-3-3 1.6-.35 2.65-1.4 3-3Z"]);
const Broadcast = traced("Broadcast", ["M6.9 8.4 13.75 5.9c1.1-.4 2.15.4 2.15 1.55v7.7c0 1.15-1.05 1.95-2.15 1.55L6.9 14.2M6.9 8.4H3.65a1.75 1.75 0 0 0-1.75 1.75v2.3a1.75 1.75 0 0 0 1.75 1.75H6.9M6.9 8.4v5.8M4.4 14.2v4.1M19.4 11.3h3M19.55 8.35l2.75-1.9M19.55 14.25l2.75 1.9"]);
const Workflow = traced("Workflow", ["M10.75 2.9h2.5a2.25 2.25 0 0 1 2.25 2.25v1.5a2.25 2.25 0 0 1-2.25 2.25h-2.5A2.25 2.25 0 0 1 8.5 6.65v-1.5a2.25 2.25 0 0 1 2.25-2.25ZM4.75 14.9h2.5a2.25 2.25 0 0 1 2.25 2.25v1.5a2.25 2.25 0 0 1-2.25 2.25h-2.5A2.25 2.25 0 0 1 2.5 18.65v-1.5a2.25 2.25 0 0 1 2.25-2.25ZM16.75 14.9h2.5a2.25 2.25 0 0 1 2.25 2.25v1.5a2.25 2.25 0 0 1-2.25 2.25h-2.5a2.25 2.25 0 0 1-2.25-2.25v-1.5a2.25 2.25 0 0 1 2.25-2.25ZM12 8.9v3M6 14.9v-1a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1"]);

/**
 * respond.io's ai-knowledge-source-bold: Iconsax Book1 Bold, an open book with two lines on the left page,
 * with a filled 4-point sparkle at the bottom right. A 1.5 gap is cut around the sparkle, as in their font. Always filled.
 */
const AiKnowledgeSource: IconsaxIcon = ({ variant: _variant, color = "currentColor", size = 24, ...rest }) => {
  const cut = useId();
  const star = "M18.6 15.5c.4 1.75 1.75 3.1 3.5 3.5-1.75.4-3.1 1.75-3.5 3.5-.4-1.75-1.75-3.1-3.5-3.5 1.75-.4 3.1-1.75 3.5-3.5Z";
  return (
    <svg {...rest} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <mask id={cut}>
        <rect width="24" height="24" fill="white" />
        <path d={star} fill="black" stroke="black" strokeWidth="3" strokeLinejoin="round" />
      </mask>
      <path d="M22 4.85v11.89c0 .97-.79 1.86-1.76 1.98l-.31.04c-1.64.22-3.95.9-5.81 1.68-.65.27-1.37-.22-1.37-.93V5.6c0-.37.21-.71.54-.89 1.83-.99 4.6-1.87 6.48-2.03h.06c1.2 0 2.17.97 2.17 2.17ZM10.708 4.71c-1.83-.99-4.6-1.87-6.48-2.03h-.07c-1.2 0-2.17.97-2.17 2.17v11.89c0 .97.79 1.86 1.76 1.98l.31.04c1.64.22 3.95.9 5.81 1.68.65.27 1.37-.22 1.37-.93V5.6a1 1 0 0 0-.53-.89Zm-5.71 3.03h2.25a.749.749 0 1 1 0 1.5h-2.25a.749.749 0 1 1 0-1.5Zm3 4.5h-3a.749.749 0 1 1 0-1.5h3a.749.749 0 1 1 0 1.5Z" fill={color} mask={`url(#${cut})`} />
      <path d={star} fill={color} stroke={color} strokeWidth=".5" strokeLinejoin="round" />
    </svg>
  );
};

/**
 * respond.io's help-circle: a circle with a question mark. Iconsax has no such glyph, so it is drawn here on Iconsax's
 * 24 grid with its 1.5 stroke, in currentColor. Bold fills the circle and cuts the mark out of it.
 */
const HelpCircle: IconsaxIcon = ({ variant, color = "currentColor", size = 24, ...rest }) => {
  const cut = useId();
  const mark = "M9.75 9.5a2.25 2.25 0 1 1 3.3 2c-.6.32-1.05.86-1.05 1.55v.2";
  return (
    <svg {...rest} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none">
      {variant === "Bold" ? (
        <>
          <mask id={cut}>
            <rect width="24" height="24" fill="white" />
            <path d={mark} stroke="black" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="16.5" r="1" fill="black" />
          </mask>
          <circle cx="12" cy="12" r="10" fill={color} mask={`url(#${cut})`} />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" />
          <path d={mark} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="16.5" r=".9" fill={color} />
        </>
      )}
    </svg>
  );
};

/**
 * The closed set. respond.io's app draws its icons from Iconsax, so every name after the first block is an Iconsax name.
 * The first block keeps the names the design system shipped with, each on the closest Iconsax glyph.
 */
const ICONS = {
  // Names from the first icon set, kept so no caller breaks.
  check: { svg: TickCircle },
  circle: { svg: Record },
  "circle-dashed": { svg: Status },
  loader: { svg: Status },
  "alert-circle": { svg: InfoCircle },
  "alert-triangle": { svg: Danger },
  "check-circle": { svg: TickCircle },
  lock: { svg: Lock },
  "chevron-down": { svg: ArrowDown2 },
  "chevron-right": { svg: ArrowRight2 },
  "chevron-left": { svg: ArrowLeft2 },
  plug: { svg: Electricity },
  "message-circle": { svg: Message },
  send: { svg: Send },
  bot: { svg: EmojiHappy },
  users: { svg: Profile2User },
  info: { svg: InfoCircle },
  x: CLOSE,
  inbox: { svg: DirectInbox },
  "arrow-right": { svg: ArrowRight },
  "external-link": { svg: ExportSquare },
  copy: { svg: Copy },

  // Status
  "info-circle": { svg: InfoCircle },
  "tick-circle": { svg: TickCircle },
  "warning-2": { svg: Warning2 },
  danger: { svg: Danger },
  "close-circle": { svg: CloseCircle },

  // App navigation, as in respond.io's left rail. The custom-* and ai-agent glyphs are respond.io's own; these are the closest Iconsax glyphs.
  "book-saved": { svg: BookSaved },
  "element-2": { svg: Element },
  "direct-inbox": { svg: DirectInbox },
  "custom-user-square": { svg: UserSquare },
  "ai-agent": { svg: AiAgent },
  "custom-broadcast": { svg: Broadcast },
  workflow: { svg: Workflow },
  "chart-2": { svg: Chart2 },
  settings: { svg: Setting2 },
  "setting-2": { svg: Setting2 },
  search: { svg: SearchNormal1 },
  "search-normal": { svg: SearchNormal1 },
  "message-question": { svg: MessageQuestion },
  "notification-bing": { svg: NotificationBing },

  // People
  people: { svg: People },
  "profile-2user": { svg: Profile2User },
  "user-minus": { svg: UserMinus },
  "user-tag": { svg: UserTag },
  "user-square": { svg: UserSquare },
  "user-circle-add": { svg: UserCirlceAdd },

  // Inbox and chat
  "sidebar-left": { svg: SidebarLeft },
  "sidebar-right": { svg: SidebarRight },
  call: { svg: Call },
  "call-calling": { svg: CallCalling },
  "arrow-down": { svg: ArrowDown2 },
  "arrow-up": { svg: ArrowUp2 },
  "arrow-up-right": { svg: ArrowRight, turn: "-rotate-45" },
  "arrow-down-left": { svg: ArrowRight, turn: "rotate-135" },
  "arrow-left": { svg: ArrowLeft },
  add: { svg: Add },
  close: CLOSE,
  more: { svg: More },
  timer: { svg: Timer1 },
  clock: { svg: Clock },
  hierarchy: { svg: Hierarchy },
  "volume-high": { svg: VolumeHigh },
  like: { svg: Like1 },
  award: { svg: Award },
  dislike: { svg: Dislike },
  sticker: { svg: Sticker },
  magicpen: { svg: Magicpen },
  "emoji-happy": { svg: EmojiHappy },
  microphone: { svg: Microphone },
  "attach-circle": { svg: AttachCircle },
  "document-text": { svg: DocumentText },
  "message-text": { svg: MessageText },
  "message-programming": { svg: MessageProgramming },

  // Resources on Home, as respond.io lists them
  "video-circle": { svg: VideoCircle },
  "message-2": { svg: Message2 },
  "device-message": { svg: DeviceMessage },
  "help-circle": { svg: HelpCircle },
  book: { svg: Book },

  // The AI Agent step's feature rows, as respond.io draws them. Use them bold.
  "messages-1": { svg: Messages1 },
  "refresh-circle": { svg: RefreshCircle },
  "ai-knowledge-source": { svg: AiKnowledgeSource },
} satisfies Record<string, Glyph>;

/** Every icon the design system ships. Add a name here before a screen uses a new icon. */
export type IconName = keyof typeof ICONS;

/** All icon names, in the order of the map above. Stories and docs read this list. */
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

/** Icon sizes from the DLS: xs 16px, sm 18px, md 20px, lg 22px, xl 24px. */
export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

/** Square size classes for each icon size. Spinner uses the same steps. */
export const ICON_SIZE_CLASSES: Record<IconSize, string> = {
  xs: "size-(--icon-size-xs)",
  sm: "size-(--icon-size-sm)",
  md: "size-(--icon-size-md)",
  lg: "size-(--icon-size-lg)",
  xl: "size-(--icon-size-xl)",
};

/**
 * Stroke weight of a linear icon, matched to the text beside it. Iconsax draws on a 24 grid, so the stroke scales with the size.
 * - regular: Iconsax's own 1.5 stroke, next to 400 weight text. 1px at 16px, 1.25px at 20px, as respond.io draws it.
 * - strong: a 2 stroke, next to 500 or 600 weight text, and for status icons. 1.33px at 16px, 1.67px at 20px.
 * Bold icons are filled, so the weight does not change them.
 */
export type IconWeight = "regular" | "strong";

/**
 * The Iconsax style.
 * - linear: outline. The default.
 * - bold: filled. For the active or selected item, as respond.io does, and for marks such as a completed step.
 */
export type IconVariant = "linear" | "bold";

const VARIANTS = { linear: "Linear", bold: "Bold" } as const;

export type IconProps = {
  name: IconName;
  /** Defaults to linear. Use bold for the active or selected item. */
  variant?: IconVariant;
  /** Defaults to regular. Changes linear icons only. */
  weight?: IconWeight;
  /** Defaults to xs (16px), the size next to 14px text. Checklist step markers use lg (22px). */
  size?: IconSize;
  /** Text for screen readers. Leave it out when the icon sits next to text that says the same thing. */
  label?: string;
  /** A text colour token or placement. The icon draws in currentColor. */
  className?: string;
};

/**
 * One icon from the closed set, drawn from Iconsax. Decorative by default: it is hidden from screen readers unless it has a label.
 *
 * @import import { Icon } from "@/components/primitives/icon";
 */
export function Icon({ name, variant = "linear", size = "xs", weight = "regular", label, className }: IconProps) {
  const { svg: Glyph, turn }: Glyph = ICONS[name];
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <Glyph
      variant={VARIANTS[variant]}
      color="currentColor"
      focusable="false"
      className={cn("shrink-0", ICON_SIZE_CLASSES[size], weight === "strong" && "icon-strong", turn, className)}
      {...a11y}
    />
  );
}
