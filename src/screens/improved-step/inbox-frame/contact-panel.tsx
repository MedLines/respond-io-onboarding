/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set. The Contact details panel.
 * The text reads to screen readers. The field pickers, Manage and Add tag are drawn for context, hidden from them and take no focus.
 * The collapse button works: it hides the panel. The bottom padding keeps every row scrollable above the prototype controls.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PILL_CLEARANCE } from "@/screens/_shared/prototype-controls";
import { Button } from "@/components/primitives/button";
import { Icon } from "@/components/primitives/icon";
import { ChannelMark } from "@/components/primitives/channel-mark";
import { Avatar } from "./avatar";
import { useInboxChannel } from "./channel";
import { CONTACT, VISITOR } from "../flow";

export function ContactPanel({ onHide }: { onHide: () => void }) {
  const channel = useInboxChannel();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border-subtle px-2">
        <Button size="sm" variant="ghost" iconOnly="sidebar-right" aria-label="Hide contact details" onClick={onHide} />
        <h2 className="text-large font-semibold text-text-strong">Contact details</h2>
      </div>
      <div className={cn("flex min-h-0 flex-1 flex-col scroll-stable", PILL_CLEARANCE)}>
        <div className="flex items-center gap-3 px-3 pt-4 pb-3">
          <Avatar person="contact" initials={VISITOR.initials} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate text-large font-semibold text-text-strong">{VISITOR.name}</p>
            <p className="text-caption text-text-secondary">
              ID: {CONTACT.id} <span className="font-bold text-text-primary">{CONTACT.countryCode}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between border-b border-border-subtle px-3 pb-3">
          <span className="flex items-center gap-2 text-label text-text-primary">
            <ChannelMark channel={channel.mark} size="sm" decorative />
            {channel.label}
          </span>
        </div>
        <section aria-labelledby="contact-fields-title" className="flex flex-col gap-4 px-3 py-4">
          <div className="flex items-center justify-between">
            <h3 id="contact-fields-title" className="text-label font-semibold text-text-strong">
              Contact fields
            </h3>
            <span aria-hidden className="flex items-center gap-1 text-label text-text-link">
              Manage
              <Icon name="external-link" />
            </span>
          </div>
          <dl className="flex flex-col gap-4">
            <Field label="Email Address">
              <span className="text-text-secondary">Add Email Address</span>
            </Field>
            <Field label="Country" picker>
              <span className="font-bold">{CONTACT.countryCode}</span> {CONTACT.country}
            </Field>
            <Field label="Language" picker>
              {CONTACT.language}
            </Field>
          </dl>
        </section>
        <div className="flex items-center justify-between border-t border-border-subtle px-3 py-2.5">
          <h3 className="text-label font-semibold text-text-strong">Tags</h3>
          <span aria-hidden className="flex h-7 items-center gap-1.5 rounded-md border border-border-subtle px-2.5 text-label font-medium text-text-primary">
            Add tag
            <Icon name="add" />
          </span>
        </div>
      </div>
    </div>
  );
}

/** One contact field: its label with an info mark, and its value. picker draws the chevron of respond.io's dropdown. */
function Field({ label, picker = false, children }: { label: string; picker?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <dt className="flex items-center gap-1.5 text-label text-text-primary">
        {label}
        <Icon name="info-circle" variant="bold" className="text-icon-secondary" />
      </dt>
      <dd className="flex items-center justify-between gap-2 text-label text-text-primary">
        <span>{children}</span>
        {picker && <Icon name="arrow-down" className="text-icon-secondary" />}
      </dd>
    </div>
  );
}
