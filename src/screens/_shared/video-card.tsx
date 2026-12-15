"use client";

/**
 * A respond.io video, shown as respond.io shows it: a real thumbnail with a play button, the title, and who and how long.
 * Play opens a dialog with the still. In the product the dialog plays the video; the prototype has no video files.
 * Screen-level, drawn from tokens and the Button primitive. Not part of the component set.
 */
import Image from "next/image";
import { useId, useRef } from "react";
import { withBase } from "@/lib/base-path";
import { cn } from "@/lib/cn";
import { Button } from "@/components/primitives/button";

export type Video = {
  /** Path under public/, such as /media/founder-thumb.webp. Cropped from respond.io's own app. */
  image: string;
  /** The image size in pixels. It is 2x the largest size the card shows. */
  width: number;
  height: number;
  title: string;
  /** Who and how long: "Gerardo Salandra, Founder and CEO, 1 min". */
  meta: string;
  /** Where the overlay layout's link goes, in a new tab. */
  href?: string;
};

type VideoCardProps = {
  video: Video;
  /**
   * stacked: a 16:9 thumbnail at the full column width, the title and length under it. row: a 96px 16:9 thumbnail, the text beside it, top-aligned.
   * overlay: a full-width 16:9 thumbnail, the title and length over a bottom fade, and the whole thumbnail is one link to video.href.
   */
  layout?: "stacked" | "row" | "overlay";
  /** Called when the video opens, for analytics. */
  onPlay?: () => void;
  className?: string;
};

/** A play triangle drawn in the text colour. Decorative: the button text names the action. */
function PlayGlyph() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3 fill-current">
      <path d="M4 2.5v11l9.5-5.5z" />
    </svg>
  );
}

/** The overlay layout: one link, named by the title and the length. The play mark is decorative. */
function OverlayVideo({ video, onPlay, className }: Omit<VideoCardProps, "layout">) {
  return (
    <a
      href={video.href}
      target="_blank"
      rel="noreferrer"
      onClick={onPlay}
      className={cn(
        "relative block aspect-video w-full overflow-hidden rounded-md border border-border-subtle bg-bg-raised",
        "outline-border-focus focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
    >
      <Image src={withBase(video.image)} alt="" width={video.width} height={video.height} className="size-full object-cover" />
      {/* The fade under the text, from the media-fade token utility: the lower half of the thumbnail. */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 media-fade" />
      <span aria-hidden className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-pill bg-bg-canvas text-text-strong shadow-popover">
        <PlayGlyph />
      </span>
      <span className="absolute inset-x-3 bottom-3 flex flex-col items-start text-on-fill">
        <span className="text-body font-semibold">{video.title}</span>
        <span className="sr-only">, </span>
        <span className="text-caption opacity-80">{video.meta}</span>
        <span className="sr-only">, opens in a new tab</span>
      </span>
    </a>
  );
}

export function VideoCard({ video, layout = "stacked", onPlay, className }: VideoCardProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  if (layout === "overlay") return <OverlayVideo video={video} onPlay={onPlay} className={className} />;

  function open() {
    onPlay?.();
    dialog.current?.showModal();
  }

  return (
    <div className={cn("flex", layout === "stacked" ? "flex-col gap-2" : "items-start gap-3", className)}>
      {/* A click anywhere on the still plays it. The Play button is the keyboard route, and opens it once. */}
      <div
        onClick={(event) => !(event.target as Element).closest("button") && open()}
        className={cn(
          "relative shrink-0 cursor-pointer overflow-hidden rounded-md border border-border-subtle bg-bg-raised",
          layout === "stacked" ? "aspect-video w-full" : "aspect-video w-24",
        )}
      >
        <Image src={withBase(video.image)} alt="" width={video.width} height={video.height} className="size-full object-cover" />
        <span className="absolute inset-0 m-auto flex size-fit rounded-md bg-bg-canvas shadow-popover">
          <Button size="sm" onClick={open} aria-describedby={titleId}>
            <PlayGlyph />
            {layout === "stacked" ? "Play" : <span className="sr-only">Play</span>}
          </Button>
        </span>
      </div>
      <p className="flex min-w-0 flex-col gap-0.5">
        <span id={titleId} className="text-body font-medium text-pretty text-text-primary">
          {video.title}
        </span>
        <span className="text-caption text-text-secondary">{video.meta}</span>
      </p>
      <dialog
        ref={dialog}
        aria-labelledby={`${titleId}-dialog`}
        className="m-auto w-full max-w-2xl rounded-md border border-border-subtle bg-bg-surface p-0 text-text-primary shadow-popover backdrop:bg-bg-overlay"
      >
        <div className="flex flex-col">
          <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
            <h2 id={`${titleId}-dialog`} className="flex-1 text-large font-semibold text-text-strong">
              {video.title}
            </h2>
            <Button size="sm" variant="ghost" iconOnly="close" aria-label="Close video" onClick={() => dialog.current?.close()} />
          </div>
          <Image src={withBase(video.image)} alt={`Still from the video: ${video.title}`} width={video.width} height={video.height} className="aspect-video w-full object-cover" />
          <p className="px-4 py-3 text-body text-text-secondary">{video.meta}. In the product, the video plays here. This prototype shows a still.</p>
        </div>
      </dialog>
    </div>
  );
}
