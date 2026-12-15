/** Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set. A round avatar with the mark of the chat's channel, as respond.io draws them. */
import { cn } from "@/lib/cn";
import { ChannelMark } from "@/components/primitives/channel-mark";
import { Icon } from "@/components/primitives/icon";
import { useInboxChannel } from "./channel";

const SIZES = { xs: "size-5 text-caption", sm: "size-6 text-caption", md: "size-8 text-label" } as const;

/**
 * Who the avatar stands for.
 * - contact: the customer, lime with dark initials.
 * - user: a teammate, violet with white initials.
 * - unassigned: no one, a red circle with a person.
 */
const PEOPLE = {
  contact: "bg-avatar-lime text-on-lime",
  user: "bg-avatar-violet text-on-fill",
  unassigned: "bg-avatar-red text-on-fill",
} as const;

type AvatarProps = {
  person: keyof typeof PEOPLE;
  /** Not used for unassigned. */
  initials?: string;
  size?: keyof typeof SIZES;
  /** Shows the mark of the picked channel on the bottom right: the chat came in on that channel. */
  channel?: boolean;
  /** A green dot on the bottom right: the user is online. */
  online?: boolean;
};

/** Decorative: the name always sits next to it, so it is hidden from screen readers. */
export function Avatar({ person, initials, size = "md", channel = false, online = false }: AvatarProps) {
  const { mark } = useInboxChannel();
  return (
    <span aria-hidden className={cn("relative flex shrink-0 items-center justify-center rounded-round font-semibold", PEOPLE[person], SIZES[size])}>
      {person === "unassigned" ? (
        <Icon name="user-minus" variant="bold" size={size === "md" ? "md" : "xs"} className={size === "xs" ? "size-3.5" : undefined} />
      ) : (
        initials
      )}
      {channel && (
        <span className="absolute -end-1.5 -bottom-1.5 flex rounded-round bg-bg-canvas ring-2 ring-bg-canvas">
          <ChannelMark channel={mark} size="sm" decorative />
        </span>
      )}
      {online && <span className="absolute -end-0.5 -bottom-0.5 size-2.5 rounded-round bg-success ring-2 ring-bg-canvas" />}
    </span>
  );
}
