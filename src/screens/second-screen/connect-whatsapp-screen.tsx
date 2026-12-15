"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { Button } from "@/components/primitives/button";
import { ChannelMark } from "@/components/primitives/channel-mark";
import { ChoiceGroup, type ChoiceOption } from "@/components/primitives/choice-group";
import { Icon } from "@/components/primitives/icon";
import { recommendChannel } from "@/lib/onboarding-rules";
import { cn } from "@/lib/cn";
import { useOnboarding } from "@/lib/onboarding-store";
import { PrototypeNote, useNote } from "@/screens/_shared/prototype-note";
import { WHATSAPP_ROUTES, type WhatsAppRoute, type WhatsAppRouteInfo } from "./channel-catalog";
import { setUpChannel } from "./channel-flow";
import { guideProgress } from "./guide-progress";
import { PageHeader } from "./page-header";

const GROUP_ID = "whatsapp-number";
const NEXT_ID = "whatsapp-next";
const WIDTH = "max-w-5xl";
const PICK_ERROR = "Pick where the number is now. It decides how we connect it.";

const OPTIONS: ChoiceOption<WhatsAppRoute>[] = WHATSAPP_ROUTES.map((route) => ({
  value: route.route,
  label: route.label,
  description: route.description,
  tag: route.tag,
  media: <RouteMark route={route} />,
}));

/**
 * The focused screen for WhatsApp: one question, what happens next, and one Continue. Nothing of the catalog.
 * ?from=home sends both back links to Home. The static HTML renders the fallback, the full screen with links to the catalog,
 * and useSearchParams gives the right query on a client navigation, where window.location may not be updated yet.
 */
export function ConnectWhatsAppScreen() {
  return (
    <Suspense fallback={<WhatsAppScreen fromHome={false} />}>
      <WithQuery />
    </Suspense>
  );
}

function WithQuery() {
  return <WhatsAppScreen fromHome={useSearchParams().get("from") === "home"} />;
}

function WhatsAppScreen({ fromHome }: { fromHome: boolean }) {
  const back = fromHome ? { href: "/home", label: "Back to Home" } : { href: "/channels", label: "Back to channel catalog" };
  const onboarding = useOnboarding();
  const progress = guideProgress(onboarding, "whatsapp");
  const recommended = recommendChannel(onboarding.answers).channel === "whatsapp";
  const [route, setRoute] = useState<WhatsAppRoute | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [, showNote, noteAt] = useNote();
  const group = useRef<HTMLFieldSetElement>(null);
  const router = useRouter();
  const picked = WHATSAPP_ROUTES.find((r) => r.route === route);

  const pick = (value: WhatsAppRoute) => {
    setRoute(value);
    setError(undefined);
    // Below 1024px the panel sits under the list. Bring it into view after the click, so the next steps are never below the fold.
    requestAnimationFrame(() => {
      const panel = document.getElementById(NEXT_ID);
      if (panel && !window.matchMedia("(min-width: 64rem)").matches) panel.scrollIntoView({ block: "nearest" });
    });
  };
  const chooseNewNumber = () => {
    pick("new-number");
    group.current?.querySelector<HTMLInputElement>('input[value="new-number"]')?.focus();
  };
  const onContinue = () => {
    if (!picked) {
      setError(PICK_ERROR);
      group.current?.querySelector<HTMLInputElement>("input")?.focus();
      return;
    }
    setUpChannel("whatsapp-business", recommended, picked.installRoute);
    router.push("/home");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        back={back}
        title="Connect WhatsApp"
        mark={
          // Shares its name with the WhatsApp logo on Home's recommended card and the catalog card, so the logo morphs here.
          <span style={{ "--vt": "channel-whatsapp" }} className="vt-name flex">
            <ChannelMark channel="whatsapp-cloud" size="md" decorative />
          </span>
        }
        line="One question first, so we connect your number the right way."
        progress={progress}
        width={WIDTH}
      />

      <main className={cn("mx-auto grid w-full flex-1 content-start gap-6 px-4 py-6 sm:px-6 md:flex-none lg:grid-cols-5 lg:gap-8", WIDTH)}>
        <ChoiceGroup
          ref={group}
          id={GROUP_ID}
          type="radio"
          layout="rows"
          legend="Where is this number now?"
          options={OPTIONS}
          value={route}
          onChange={pick}
          error={error}
          className="lg:col-span-3"
        />
        <NextSteps picked={picked} onUseNewNumber={chooseNewNumber} onMoveFirst={() => showNote("Moving a number to the WhatsApp Business app happens in WhatsApp on the phone. It is not part of this prototype.", "move-first")} note={noteAt("move-first")} />
      </main>

      {/* On phones the footer sticks to the bottom of the screen. From 768px it follows the content, so Continue sits near the answer. */}
      <footer className="sticky bottom-0 border-t border-border-subtle bg-bg-canvas md:static md:border-0">
        <div className={cn("mx-auto flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6", WIDTH)}>
          <Button href={back.href} variant="secondary" iconStart="arrow-left">
            Back
          </Button>
          {/* Personal WhatsApp cannot connect as it is, so its two ways forward are in the panel instead. */}
          {picked?.route !== "personal" && (
            <Button variant="primary" iconEnd="arrow-right" onClick={onContinue}>
              Continue
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

/** A 32px logo, or an icon in a 32px circle, as SetupCard draws its marks. */
function RouteMark({ route }: { route: WhatsAppRouteInfo }) {
  if (route.mark.channel) return <ChannelMark channel={route.mark.channel} size="md" decorative />;
  return (
    <span className="flex size-8 items-center justify-center rounded-round bg-bg-raised">
      <Icon name={route.mark.icon} size="sm" className="text-text-primary" />
    </span>
  );
}

type NextStepsProps = { picked: WhatsAppRouteInfo | undefined; onUseNewNumber: () => void; onMoveFirst: () => void; note: string };

/** What happens after Continue, for the picked answer. Empty until a pick. Beside the list from 1024px, under it below that. */
function NextSteps({ picked, onUseNewNumber, onMoveFirst, note }: NextStepsProps) {
  return (
    <section
      id={NEXT_ID}
      aria-labelledby={`${NEXT_ID}-title`}
      className="flex scroll-mb-24 flex-col gap-3 self-start rounded-md border border-border-subtle bg-bg-surface p-5 lg:col-span-2"
    >
      <h2 id={`${NEXT_ID}-title`} className="text-label font-semibold text-text-strong">
        What happens next
      </h2>
      <div aria-live="polite" className="flex flex-col gap-3">
        {!picked && <p className="text-body text-text-secondary">Pick where the number is now to see your next steps.</p>}
        {picked?.route === "personal" && (
          <>
            <p className="text-body text-pretty text-text-primary">This number cannot connect as it is. Use a new number, or move this number to the WhatsApp Business app first.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={onUseNewNumber}>
                Use a new number
              </Button>
              <Button variant="secondary" onClick={onMoveFirst}>
                Move it to the Business app first
              </Button>
            </div>
            <PrototypeNote text={note} />
                </>
        )}
        {picked && picked.steps.length > 0 && (
          <ol className="flex flex-col gap-2">
            {picked.steps.map((step, index) => (
              <li key={step} className="flex gap-2.5 text-body text-pretty text-text-primary">
                <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-round bg-bg-raised text-caption font-semibold text-text-secondary">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        )}
        {picked?.limits && <p className="text-label text-pretty text-text-secondary">{picked.limits}</p>}
      </div>
    </section>
  );
}
