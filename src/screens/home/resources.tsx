/**
 * The Resources column on Home, as respond.io shows it: plain links in 500 weight, each with respond.io's own icon in the text colour.
 * The founder video sits on top at the full column width, its title under it. It is the only video player on Home.
 * Screen-level, drawn from tokens. Not part of the component set.
 */
import { track } from "@/lib/analytics";
import { Icon, type IconName } from "@/components/primitives/icon";
import { VideoCard, type Video } from "../_shared/video-card";

const WELCOME_VIDEO: Video = {
  image: "/media/founder-thumb.webp",
  width: 702,
  height: 392,
  title: "Welcome from Gerardo",
  meta: "1 min",
  href: "https://www.youtube.com/@respondio",
};

type ResourceLink = {
  label: string;
  icon: IconName;
  href: string;
};

/** respond.io's own resource links, in their order. They open in a new tab. Rows carry no durations; the Lifecycle video lives in its guide step. */
const LINKS: ResourceLink[] = [
  { label: "Watch Inbox intro", icon: "video-circle", href: "https://www.youtube.com/@respondio" },
  { label: "Contact support", icon: "message-2", href: "https://respond.io/help" },
  { label: "Book a demo", icon: "device-message", href: "https://respond.io/demo" },
  { label: "Help center", icon: "help-circle", href: "https://respond.io/help" },
  { label: "Video guides", icon: "book", href: "https://www.youtube.com/@respondio" },
];

export function Resources() {
  return (
    <aside aria-labelledby="resources-title" className="flex flex-col gap-4">
      <h2 id="resources-title" className="text-large font-semibold text-text-strong">
        Resources
      </h2>
      <VideoCard video={WELCOME_VIDEO} layout="overlay" onPlay={() => track("video_opened", { video: "founder", from: "home_resources" })} />
      <ul className="flex flex-col gap-1">
        {LINKS.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-8 items-center gap-2 rounded-sm text-body font-medium text-text-primary hover:text-text-strong hover:underline outline-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-11"
            >
              <Icon name={link.icon} weight="strong" />
              {link.label}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
