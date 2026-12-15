import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { track } from "@/lib/analytics";
import { Button } from "@/components/primitives/button";
import { TextField } from "@/components/primitives/text-field";
import { PrototypeNote } from "./prototype-note";

/**
 * The next step after setup: invite teammates by email. Each invite shows as a small chip that can be removed.
 * The prototype sends nothing; the caption says what the product does.
 */
export function InviteTeamCard({ domain, from, compact = false }: { domain: string; from: "home_all_done" | "inbox_all_done"; compact?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [invited, setInvited] = useState<string[]>([]);
  const [error, setError] = useState<string | undefined>();

  function invite(event: FormEvent) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setError("Enter an email address, such as name@" + domain + ".");
    setError(undefined);
    setEmail("");
    if (invited.includes(value)) return;
    const next = [...invited, value];
    setInvited(next);
    track("teammate_invited", { count: next.length, from });
  }

  return (
    <section aria-labelledby={`${id}-title`} className={cn("flex flex-col rounded-md border border-border-subtle bg-bg-raised", compact ? "gap-3 p-4" : "gap-4 px-6 py-5")}>
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-title`} className={cn("font-semibold text-text-strong", compact ? "text-label" : "text-reading")}>
          Invite your team
        </h2>
        <p className="text-body text-pretty text-text-secondary">Share the Inbox so chats get answered faster, even when you are away.</p>
      </div>
      <form noValidate onSubmit={invite} className="flex flex-wrap items-start gap-2">
        <div className={cn("min-w-0 flex-1", compact ? "basis-full" : "basis-64")}>
          <TextField id={`${id}-email`} label="Teammate's email" type="email" value={email} onChange={setEmail} placeholder={`name@${domain}`} error={error} autoComplete="off" />
        </div>
        <div className={compact ? undefined : "pt-6"}>
          <Button type="submit" variant="primary" size={compact ? "sm" : "md"}>
            Invite
          </Button>
        </div>
      </form>
      {invited.length > 0 && (
        <div>
          <ul aria-label="Invited" className="flex flex-wrap gap-1.5">
            {invited.map((address) => (
              <li key={address} className="effect-line flex items-center gap-0.5 rounded-pill border border-border-subtle bg-bg-surface ps-3 text-label text-text-primary">
                {address}
                <Button size="sm" variant="ghost" iconOnly="close" aria-label={`Remove ${address}`} onClick={() => setInvited(invited.filter((item) => item !== address))} />
              </li>
            ))}
          </ul>
          <PrototypeNote text="In the product, this sends an invite email." />
        </div>
      )}
    </section>
  );
}
