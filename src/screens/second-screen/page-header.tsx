import { ProgressIndicator } from "@/components/onboarding/progress-indicator";
import { Button } from "@/components/primitives/button";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageHeaderProps = {
  back: { href: string; label: string };
  title: string;
  line: string;
  progress: { done: number; total: number; label: string };
  /** The max width class of the page, so the header lines up with the content. */
  width: string;
  /** A logo before the title, such as the channel being connected. */
  mark?: ReactNode;
};

/** The header of the channel screens: the back link, the title, one line, and the setup guide progress at the right. */
export function PageHeader({ back, title, line, progress, width, mark }: PageHeaderProps) {
  return (
    <header className="border-b border-border-subtle">
      <div className={cn("mx-auto flex w-full flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-end md:justify-between md:gap-8", width)}>
        <div className="flex min-w-0 flex-col items-start gap-1">
          <Button href={back.href} transitionTypes={["back"]} variant="ghost" size="sm" iconStart="arrow-left" className="-ms-3">
            {back.label}
          </Button>
          <div className="flex items-center gap-3">
            {mark}
            <h1 className="text-large font-semibold text-balance text-text-strong">{title}</h1>
          </div>
          <p className="text-body text-pretty text-text-secondary">{line}</p>
        </div>
        {/* The shared name keeps the progress bar in place across Home, the catalog and the WhatsApp screen. */}
        <div style={{ "--vt": "guide-progress" }} className="vt-name w-full shrink-0 md:w-60">
          <ProgressIndicator value={progress.done} max={progress.total} label={progress.label} aria-label="Setup guide progress" />
        </div>
      </div>
    </header>
  );
}
