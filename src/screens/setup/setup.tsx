"use client";

/**
 * The first screen after sign-up, at /. One screen in respond.io's visual language: the wordmark, a centred column,
 * labels above fields. What it does better: the name and website come prefilled from the work email, the channels
 * are chips with their real logos, and picking one shows its effect at once ("We will start you with Website Chat").
 * The user confirms two fields, taps a channel and continues. Answers are saved on each change, and Home reads them.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { clearTrackedEvents, getTrackedEvents, secondsSince, track } from "@/lib/analytics";
import { PLACE_LABELS, recommendChannel, startLine, TEAM_LABELS } from "@/lib/onboarding-rules";
import {
  getOnboarding,
  resetOnboarding,
  stampOnboarding,
  updateAnswers,
  updateOnboarding,
  useOnboarding,
  type CustomerPlace,
  type TeamSize,
} from "@/lib/onboarding-store";
import { Button } from "@/components/primitives/button";
import { ChannelMark, type ChannelName } from "@/components/primitives/channel-mark";
import { ChoiceGroup, type ChoiceOption } from "@/components/primitives/choice-group";
import { Icon } from "@/components/primitives/icon";
import { TextField } from "@/components/primitives/text-field";
import { PILL_CLEARANCE, PrototypeControls } from "../_shared/prototype-controls";
import { Wordmark } from "../_shared/wordmark";

/** respond.io's own logo for each answer. Other has no logo, so it gets a neutral icon. */
const PLACE_MARKS: Partial<Record<CustomerPlace, ChannelName>> = {
  whatsapp: "whatsapp-business",
  website: "website-chat",
  messenger: "messenger",
  instagram: "instagram",
  email: "other-email",
};

const PLACES: ChoiceOption<CustomerPlace>[] = (Object.keys(PLACE_LABELS) as CustomerPlace[]).map((value) => {
  const mark = PLACE_MARKS[value];
  return {
    value,
    label: PLACE_LABELS[value],
    media: mark ? (
      <ChannelMark channel={mark} size="sm" decorative />
    ) : (
      <span className="flex size-5 items-center justify-center rounded-round bg-bg-raised-hover">
        <Icon name="more" className="text-icon-secondary" />
      </span>
    ),
  };
});
const TEAMS = (Object.keys(TEAM_LABELS) as TeamSize[]).map((value) => ({ value, label: TEAM_LABELS[value] }));

/**
 * Whether this visit edits saved answers ("Save") or is the first setup ("Continue"). Decided once, from the first
 * client snapshot, and kept until the screen unmounts. Submit stamps setupCompletedAt before the route changes,
 * so a live check would flip the button to "Save" for a frame.
 */
let openedToEdit: boolean | undefined;
const readOpenedToEdit = () =>
  (openedToEdit ??= new URLSearchParams(window.location.search).has("edit") && getOnboarding().timestamps.setupCompletedAt !== null);
const noSubscribe = () => () => {};

export function Setup() {
  const router = useRouter();
  const { answers, user, timestamps } = useOnboarding();
  const [nameError, setNameError] = useState<string>();
  const [placesError, setPlacesError] = useState<string>();
  const editing = useSyncExternalStore(noSubscribe, readOpenedToEdit, () => false);
  const [submitting, setSubmitting] = useState(false);
  useEffect(
    () => () => {
      openedToEdit = undefined;
    },
    [],
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const picked = answers.customerPlaces.length > 0;

  /** Focus the field a link asked for, such as /#customer-places, or else the heading. */
  useEffect(() => {
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    const focusable = target?.matches("fieldset") ? target.querySelector("input") : target;
    (focusable ?? heading.current)?.focus();
  }, []);

  /** Sign-up is done when this screen first shows: stamp the time once per run, for "time to first reply". */
  useEffect(() => {
    if (getOnboarding().timestamps.signedUpAt === null) stampOnboarding({ signedUpAt: Date.now() });
    if (!getTrackedEvents().some((entry) => entry.event === "signup_completed")) track("signup_completed", { method: "email" });
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answers.businessName.trim()) {
      setNameError("Enter your organization name.");
      nameInput.current?.focus();
      return;
    }
    if (answers.customerPlaces.length === 0) {
      setPlacesError("Pick at least one. If none fit, pick Other.");
      document.querySelector<HTMLInputElement>("#customer-places input")?.focus();
      return;
    }
    setSubmitting(true);
    const website_source = !answers.website.trim() ? "empty" : answers.websiteFromEmail ? "email_domain" : "typed";
    track("setup_answered", { step: 1, website_source });
    track("setup_answered", { step: 2, customer_places: answers.customerPlaces, team_size: answers.teamSize });
    if (!editing) {
      track("setup_form_completed", {
        customer_places: answers.customerPlaces,
        team_size: answers.teamSize,
        recommended_channel: recommendChannel(answers).channel,
        seconds_since_signup: secondsSince(timestamps.signedUpAt),
      });
      stampOnboarding({ setupCompletedAt: Date.now() });
    }
    updateOnboarding((state) => ({ ...state, phase: state.phase === "setup" ? "home" : state.phase }));
    router.push("/home");
  }

  /** Starts the whole run again, as a new sign-up. */
  function restart() {
    clearTrackedEvents();
    resetOnboarding(Date.now());
    track("signup_completed", { method: "email" });
    setNameError(undefined);
    setPlacesError(undefined);
  }

  function fillSample() {
    updateAnswers({ customerPlaces: ["website", "whatsapp"], teamSize: "1-10" });
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-6 pt-6 md:px-9">
        <Wordmark />
      </header>
      <main className={cn("mx-auto w-full max-w-160 flex-1 px-6 pt-8 md:pt-12", PILL_CLEARANCE, "max-sm:pb-0")}>
        <form noValidate onSubmit={submit} className="flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <p className="text-body text-text-secondary">Hello {user.name} 👋</p>
            <h1 ref={heading} tabIndex={-1} className="text-title font-semibold text-balance text-text-strong outline-none">
              Set up {answers.businessName.trim() || "your workspace"}
            </h1>
          </div>
          <div className="flex flex-col">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-4">
            <TextField
              ref={nameInput}
              id="business-name"
              label="Organization name"
              required
              value={answers.businessName}
              onChange={(businessName) => {
                updateAnswers({ businessName });
                if (businessName.trim()) setNameError(undefined);
              }}
              error={nameError}
              autoComplete="organization"
            />
            <TextField
              id="website"
              label="Website"
              value={answers.website}
              onChange={(website) => updateAnswers({ website: website.replace(/^\s*https?:\/\//i, ""), websiteFromEmail: false })}
              type="url"
              placeholder="yourshop.com"
              autoComplete="url"
              inputMode="url"
            />
          </div>
          </div>
          <div className="flex flex-col">
            <ChoiceGroup
              id="customer-places"
              legend="Where do your customers message you today?"
              type="checkbox"
              layout="chips"
              options={PLACES}
              value={answers.customerPlaces}
              onChange={(customerPlaces) => {
                updateAnswers({ customerPlaces });
                if (customerPlaces.length > 0) setPlacesError(undefined);
              }}
            />
            {/*
              The effect line has a fixed slot, one line and two below 640px, so nothing below it ever moves. It is never
              empty: a muted hint shows before a pick, and the result cross-fades in over it with a 4px rise. Only the
              result is in the live region, so a screen reader announces the result and not the hint.
            */}
            <div className="mt-2 grid min-h-10 text-body text-pretty sm:min-h-5">
              <p aria-hidden={picked || Boolean(placesError)} className={cn("effect-line col-start-1 row-start-1 flex items-start gap-1.5 text-text-secondary", picked || placesError ? "opacity-0 motion-safe:translate-y-1" : "opacity-100")}>
                <span className="flex h-5 shrink-0 items-center">
                  <Icon name="info-circle" />
                </span>
                Pick one or more. We use this to choose your first channel.
              </p>
              <p role="status" className="col-start-1 row-start-1 text-text-primary">
                {picked && (
                  <span key={startLine(recommendChannel(answers))} className="effect-line flex items-start gap-1.5">
                    <span className="flex h-5 shrink-0 items-center">
                      <Icon name="check-circle" weight="strong" className="text-success" />
                    </span>
                    {startLine(recommendChannel(answers))}
                  </span>
                )}
              </p>
              {/* The "pick at least one" error takes the same slot, so showing it moves nothing below. */}
              <p role="alert" className="col-start-1 row-start-1 text-text-primary">
                {placesError && (
                  <span className="effect-line flex items-start gap-1.5">
                    <span className="flex h-5 shrink-0 items-center">
                      <Icon name="alert-circle" weight="strong" className="text-danger" />
                    </span>
                    {placesError}
                  </span>
                )}
              </p>
            </div>
          </div>
          <ChoiceGroup
            id="team-size"
            legend="How many people work at your organization?"
            instruction="Optional"
            type="radio"
            layout="chips"
            options={TEAMS}
            value={answers.teamSize}
            onChange={(teamSize) => updateAnswers({ teamSize })}
          />
          {/* Below 640px the button sits in a bar stuck to the bottom, full width, with room under it for the prototype pill. */}
          <div className={cn("sticky bottom-0 -mx-6 border-t border-border-subtle bg-bg-canvas px-6 pt-3", PILL_CLEARANCE, "sm:static sm:mx-0 sm:flex sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:pt-2 sm:pb-0")}>
            <Button type="submit" variant="primary" size="lg" iconEnd={editing ? undefined : "arrow-right"} loading={submitting} className="w-full sm:w-auto">
              {editing ? "Save" : "Continue"}
            </Button>
          </div>
        </form>
      </main>
      <PrototypeControls actions={[{ label: "Fill sample answers", onClick: fillSample }]} onReset={restart} />
    </div>
  );
}
