"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { EmptyState } from "@/components/onboarding/empty-state";
import { SetupCard } from "@/components/onboarding/setup-card";
import { Button } from "@/components/primitives/button";
import { CHANNEL_NAMES, type ChannelName } from "@/components/primitives/channel-mark";
import { TextField } from "@/components/primitives/text-field";
import { recommendChannel } from "@/lib/onboarding-rules";
import { useOnboarding, type CustomerPlace } from "@/lib/onboarding-store";
import { PrototypeNote, useNote, type NotePlace } from "@/screens/_shared/prototype-note";
import { matches, SECTIONS, type CatalogChannel } from "./channel-catalog";
import { PLACE_CHANNELS, setUpChannel, toCatalogChannel, type ConnectableChannel } from "./channel-flow";
import { guideProgress } from "./guide-progress";
import { PageHeader } from "./page-header";

const WHATSAPP = "whatsapp-cloud";
/** WhatsApp has its own focused screen, because it needs one question before it connects. */
const WHATSAPP_HREF = "/channels/whatsapp";
const PANEL_ID = "channel-catalog-panel";
const FOR_YOU_ID = "for-you";
const GRID = "grid grid-cols-1 gap-x-4 gap-y-6 pt-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
const LABEL = "text-label font-semibold text-text-strong scroll-mt-8";
const ROW = 4;

const TABS = [{ id: "all", label: "All" }, ...SECTIONS.map((s) => ({ id: s.id, label: s.title }))];
const CATALOG = SECTIONS.flatMap((s) => s.channels);
const POPULAR = CATALOG.filter((c) => c.tag === "popular");

const isChannelName = (value: string | null): value is ChannelName => CHANNEL_NAMES.includes(value as ChannelName);

/** The first row: the recommended channel, then the channels picked in setup (WhatsApp first), then Popular channels, up to one row. */
function forYouChannels(places: CustomerPlace[], recommended: ChannelName): CatalogChannel[] {
  const picked = [...places].sort((a, b) => Number(b === "whatsapp") - Number(a === "whatsapp")).map((place) => PLACE_CHANNELS[place]);
  const names = [...new Set([recommended, ...picked, ...POPULAR.map((c) => c.channel), ...CATALOG.map((c) => c.channel)])];
  return names
    .map((name) => CATALOG.find((c) => c.channel === name && !c.plan))
    .filter((c) => c !== undefined)
    .slice(0, ROW);
}

/**
 * ?connect=<channel> from Home scrolls to that card and highlights it.
 * The static HTML renders the fallback, the full catalog with no highlight, and useSearchParams gives the right query
 * on a client navigation from Home, where window.location may not be updated yet.
 */
export function PickChannelScreen() {
  return (
    <Suspense fallback={<Catalog connect={null} />}>
      <WithQuery />
    </Suspense>
  );
}

function WithQuery() {
  return <Catalog connect={useSearchParams().get("connect")} />;
}

function Catalog({ connect }: { connect: string | null }) {
  const highlight = isChannelName(connect) ? connect : null;
  const onboarding = useOnboarding();
  const { answers } = onboarding;
  const progress = guideProgress(onboarding);
  const business = answers.businessName.trim() || "Nilewood";
  // The same rule as Home, so both screens name the same channel with the same reason.
  const recommendation = recommendChannel(answers);
  const recommended = toCatalogChannel(recommendation.channel);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [, showNote, noteAt] = useNote();
  const searchInput = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!connect) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(connect === "email" ? "email-title" : `channel-${connect}`)?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [connect]);

  // While the search box has text, the search covers every channel, not only the open tab, in one Results list.
  // Clearing the search returns to the tab.
  const searching = query.trim() !== "";
  const results = searching ? searchAll(query) : [];
  const forYou = tab === "all" && !searching ? forYouChannels(answers.customerPlaces, recommended) : [];
  const shownAbove = new Set(forYou.map((c) => c.channel));
  const sections = searching
    ? []
    : SECTIONS.filter((s) => tab === "all" || s.id === tab)
        .map((s) => ({ ...s, channels: s.channels.filter((c) => !shownAbove.has(c.channel)) }))
        .filter((s) => s.channels.length > 0);
  const count = results.length + forYou.length + sections.reduce((n, s) => n + s.channels.length, 0);
  const card = {
    highlight,
    recommended,
    reason: recommendation.reason,
    onConnect: (channel: ConnectableChannel, recommended = false) => {
      setUpChannel(channel, recommended);
      router.push("/home");
    },
    onConnectWhatsApp: () => router.push(WHATSAPP_HREF),
    onSeePlans: (channel: ChannelName) => showNote("Plans are not part of this prototype. Custom Channel needs the Advanced plan.", `card-${channel}`),
    noteAt,
  };
  const clearSearch = () => {
    setQuery("");
    searchInput.current?.focus();
  };
  const showCustomChannel = () => {
    setTab("all");
    setQuery("Custom Channel");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        back={{ href: "/home", label: "Back to Home" }}
        title="Channel catalog"
        line="Pick your first channel. Then you send yourself a test message to check it works."
        progress={progress}
        width="max-w-7xl"
      />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <CategoryTabs tab={tab} onChange={setTab} />
          <div className="w-full md:w-68">
            <TextField
              ref={searchInput}
              id="channel-search"
              type="search"
              icon="search-normal"
              hideLabel
              label="Search channels"
              placeholder="Search channels"
              autoComplete="off"
              value={query}
              onChange={setQuery}
            />
          </div>
        </div>
        <p role="status" className="sr-only">
          {searching ? `${count} ${count === 1 ? "channel matches" : "channels match"} “${query.trim()}”` : ""}
        </p>

        <div role="tabpanel" id={PANEL_ID} aria-labelledby={`tab-${tab}`} className="flex flex-col gap-10">
          {results.length > 0 && (
            <section aria-labelledby="results-title" className="flex flex-col gap-2">
              <h2 id="results-title" className={LABEL}>
                Results
              </h2>
              <ChannelGrid channels={results} {...card} />
            </section>
          )}

          {forYou.length > 0 && (
            <section aria-labelledby={`${FOR_YOU_ID}-title`} className="flex flex-col gap-2">
              <h2 id={`${FOR_YOU_ID}-title`} className={LABEL}>
                For {business}
              </h2>
              <ChannelGrid channels={forYou} {...card} />
            </section>
          )}

          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`${section.id}-title`} className="flex flex-col gap-2">
              <h2 id={`${section.id}-title`} className={LABEL}>
                {section.title}
              </h2>
              <ChannelGrid channels={section.channels} {...card} />
            </section>
          ))}

          {count === 0 && (
            <EmptyState
              icon="search-normal"
              title={`No channels match “${query.trim()}”`}
              description="Check the spelling. To connect a platform that is not listed, use Custom Channel."
              primaryAction={{ label: "Clear search", onClick: clearSearch }}
              secondaryAction={{ label: "Show Custom Channel", onClick: showCustomChannel }}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function CategoryTabs({ tab, onChange }: { tab: string; onChange: (id: string) => void }) {
  // A real tablist: one tab stop, arrow keys move and select, Home and End jump to the ends.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const index = TABS.findIndex((t) => t.id === tab);
    const last = TABS.length - 1;
    const keys: Record<string, number> = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(TABS[next].id);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label="Channel categories" className="-ms-3.5 flex flex-wrap gap-y-2 pb-1">
      {TABS.map((t) => {
        const selected = t.id === tab;
        return (
          <div key={t.id} role="presentation" className="relative shrink-0">
            <Button
              id={`tab-${t.id}`}
              role="tab"
              aria-selected={selected}
              aria-controls={PANEL_ID}
              tabIndex={selected ? 0 : -1}
              variant="ghost"
              onClick={() => onChange(t.id)}
              onKeyDown={onKeyDown}
            >
              {t.label}
            </Button>
            {selected && <span aria-hidden="true" className="absolute inset-x-3.5 -bottom-1 h-0.5 rounded-pill bg-border-focus" />}
          </div>
        );
      })}
    </div>
  );
}

/** Every channel that matches the search, once each, in catalog order. */
function searchAll(query: string) {
  const seen = new Set<string>();
  return SECTIONS.flatMap((s) => s.channels).filter((c) => {
    if (!matches(c, query) || seen.has(c.channel)) return false;
    seen.add(c.channel);
    return true;
  });
}

type CardContext = {
  highlight: ChannelName | null;
  recommended: ChannelName;
  reason: string;
  onConnect: (channel: ConnectableChannel, recommended?: boolean) => void;
  onConnectWhatsApp: () => void;
  onSeePlans: (channel: ChannelName) => void;
  /** The prototype note for a place, shown under the card whose button asked for it. */
  noteAt: (at: NotePlace) => string;
};

function ChannelGrid({ channels, ...context }: CardContext & { channels: CatalogChannel[] }) {
  return (
    <ul className={GRID}>
      {channels.map((channel) => (
        <ChannelItem key={channel.channel} channel={channel} {...context} />
      ))}
    </ul>
  );
}

function ChannelItem({ channel, highlight, recommended, reason, onConnect, onConnectWhatsApp, onSeePlans, noteAt }: CardContext & { channel: CatalogChannel }) {
  const id = `channel-${channel.channel}`;
  const name = channel.channel;
  if (name === "custom-channel" || channel.plan) {
    return (
      <li className="flex scroll-mt-8 flex-col" id={id}>
        <SetupCard
          variant="locked"
          mark={{ channel: name }}
          title={channel.title}
          description={channel.description}
          plan={channel.plan ?? "Advanced plan"}
          secondaryAction={{ label: "See plans", onClick: () => onSeePlans(name) }}
          className="w-full"
        />
        <PrototypeNote text={noteAt(`card-${name}`)} />
      </li>
    );
  }
  if (name === recommended) {
    const connect = { label: "Connect", onClick: name === WHATSAPP ? onConnectWhatsApp : () => onConnect(name, true) };
    return (
      <li className="flex scroll-mt-8" id={id}>
        <SetupCard variant="recommended" mark={{ channel: name, transitionName: name === WHATSAPP ? "channel-whatsapp" : undefined }} title={channel.title} description={channel.description} reason={reason} primaryAction={connect} className="w-full" />
      </li>
    );
  }
  return (
    <li className="flex scroll-mt-8" id={id}>
      <SetupCard
        mark={{ channel: name, transitionName: name === WHATSAPP ? "channel-whatsapp" : undefined }}
        title={channel.title}
        description={channel.description}
        tag={channel.tag}
        highlighted={name === highlight}
        secondaryAction={{ label: "Connect", onClick: name === WHATSAPP ? onConnectWhatsApp : () => onConnect(name) }}
        className="w-full"
      />
    </li>
  );
}
