/**
 * respond.io's trial strip: 52px, the info fill, square corners, text left and two buttons right.
 * Home and the Inbox show the same strip with the same words. Day 1 of the trial, so it states the days left, with no warning.
 */
import { Button } from "@/components/primitives/button";
import { Icon } from "@/components/primitives/icon";
import { TRIAL } from "@/lib/onboarding-rules";
import { PrototypeNote, type NotePlace } from "./prototype-note";

type TrialBannerProps = {
  /** "Onboarding checklist": on Home it says where the user is, in the Inbox it goes to Home. */
  onChecklist: () => void;
  onNote: (text: string, at: NotePlace) => void;
  /** The note for the strip's own buttons, shown under them. */
  note: string;
};

export function TrialBanner({ onChecklist, onNote, note }: TrialBannerProps) {
  return (
    <aside aria-label="Trial" className="flex min-h-13 flex-col justify-center bg-info-bg px-3 py-2">
      <div className="flex items-center gap-3">
        <Icon name="info-circle" variant="bold" size="md" className="shrink-0 text-info" />
        <p className="min-w-0 flex-1 text-reading font-semibold text-pretty text-text-primary">{TRIAL.line}</p>
        <Button size="sm" onClick={onChecklist} className="hidden lg:inline-flex">
          Onboarding checklist
        </Button>
        <Button size="sm" variant="primary" onClick={() => onNote(TRIAL.plansNote, "trial")}>
          {TRIAL.plans}
        </Button>
      </div>
      <PrototypeNote text={note} />
    </aside>
  );
}
