/**
 * The invite line, the one place the team size answer changes the product. Home and the Inbox guide both use it.
 * It shows after the first reply for teams of 11 or more, and tracks deferred_prompt_shown once per run.
 */
import { useEffect } from "react";
import { getTrackedEvents, track } from "@/lib/analytics";
import { inviteNudge } from "@/lib/onboarding-rules";
import type { TeamSize } from "@/lib/onboarding-store";
import type { NotePlace } from "./prototype-note";

export function useInviteNudge(teamSize: TeamSize | null, replied: boolean, from: "home" | "inbox", showNote: (text: string, at: NotePlace) => void) {
  const invite = inviteNudge(teamSize, replied);
  const shown = invite !== null;
  useEffect(() => {
    if (!shown || getTrackedEvents().some((entry) => entry.event === "deferred_prompt_shown")) return;
    track("deferred_prompt_shown", { prompt: "invite", day_of_trial: 1, trigger: "first_reply" });
  }, [shown]);
  function onInvite() {
    if (!invite) return;
    track("invite_opened", { team_size: invite.teamSize, from });
    showNote(invite.note, "invite");
  }
  return { invite, onInvite };
}
