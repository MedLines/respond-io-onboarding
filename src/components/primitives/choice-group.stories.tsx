import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { ChannelMark } from "@/components/primitives/channel-mark";
import { ChoiceGroup, type ChoiceOption } from "@/components/primitives/choice-group";

type Place = "whatsapp" | "website" | "facebook-instagram" | "email";
type Team = "just-me" | "2-10" | "11-50" | "51-plus";

const PLACES: ChoiceOption<Place>[] = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "website", label: "Website" },
  { value: "facebook-instagram", label: "Facebook or Instagram" },
  { value: "email", label: "Email" },
];

const TEAMS: ChoiceOption<Team>[] = [
  { value: "just-me", label: "Just me" },
  { value: "2-10", label: "2 to 10" },
  { value: "11-50", label: "11 to 50" },
  { value: "51-plus", label: "51 or more" },
];

const CHIP_PLACES: ChoiceOption<Place>[] = [
  { value: "whatsapp", label: "WhatsApp", media: <ChannelMark channel="whatsapp-business" size="sm" decorative /> },
  { value: "website", label: "Website", media: <ChannelMark channel="website-chat" size="sm" decorative /> },
  { value: "facebook-instagram", label: "Messenger", media: <ChannelMark channel="messenger" size="sm" decorative /> },
  { value: "email", label: "Email", media: <ChannelMark channel="other-email" size="sm" decorative /> },
];

type CheckboxArgs = { id?: string; initial?: Place[]; error?: string; disabled?: boolean; options?: ChoiceOption<Place>[]; layout?: "list" | "tiles" | "chips" };

/** A checkbox group that keeps its own answers, so clicking works in every story. */
function Places({ id = "customer-places", initial = [], error, disabled, options = PLACES, layout }: CheckboxArgs) {
  const [value, setValue] = useState<Place[]>(initial);
  return (
    <ChoiceGroup
      type="checkbox"
      id={id}
      legend="Where do your customers message you today?"
      instruction="Pick all that apply"
      hint="Picks your first channel."
      options={options}
      value={value}
      onChange={setValue}
      error={error}
      disabled={disabled}
      layout={layout}
    />
  );
}

type RadioArgs = { id?: string; initial?: Team | null; error?: string; disabled?: boolean; required?: boolean };

function TeamSize({ id = "team-size", initial = null, error, disabled, required }: RadioArgs) {
  const [value, setValue] = useState<Team | null>(initial);
  return (
    <ChoiceGroup
      type="radio"
      id={id}
      legend="How many people answer customers?"
      hint="Decides when we suggest inviting teammates."
      options={TEAMS}
      value={value}
      onChange={setValue}
      error={error}
      disabled={disabled}
      required={required}
    />
  );
}

/**
 * A set of choices as tiles, each with a native checkbox or radio inside, in a fieldset with a legend.
 * Not for: more than about 6 options (use a select) or an on and off setting that saves at once (use a switch).
 */
const meta = {
  title: "Primitives/ChoiceGroup",
  component: ChoiceGroup,
  parameters: { controls: { disable: true } },
  decorators: [
    (Story, context) =>
      context.name === "Themes" ? (
        <Story />
      ) : (
        <div className="max-w-2xl">
          <Story />
        </div>
      ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** Checkboxes, nothing picked yet. Pick any number. */
export const Default: Story = { render: () => <Places /> };

/** Two picked. A picked tile gets the selected fill and a blue border, and the box shows a tick, so colour is never the only signal. */
export const Checked: Story = { render: () => <Places initial={["website", "whatsapp"]} /> };

/** Radios: pick one. Nothing is preselected, because no team size is a safe guess. */
export const Radio: Story = { render: () => <TeamSize /> };

/** One radio picked. */
export const RadioChecked: Story = { render: () => <TeamSize initial="2-10" /> };

/** Required: a red asterisk after the legend, as respond.io marks it. Radios also get the native required. */
export const Required: Story = { render: () => <TeamSize required /> };

/** The question is the page heading, for a step with only this question. */
export const LegendHeading: Story = { render: () => <PlacesHeading /> };

function PlacesHeading() {
  const [value, setValue] = useState<Place[]>([]);
  return (
    <ChoiceGroup
      type="checkbox"
      legend="Where do your customers message you today?"
      legendHeading={2}
      hint="We use this to pick your first channel."
      options={PLACES}
      value={value}
      onChange={setValue}
    />
  );
}

/** Chips with respond.io's channel logos. Each chip holds a native checkbox, so Tab and Space work. */
export const Chips: Story = { render: () => <Places layout="chips" options={CHIP_PLACES} initial={["website"]} /> };

/** A radio group in chips: one compact segmented row. Arrow keys move the pick. */
export const ChipsRadio: Story = { render: () => <TeamChips /> };

function TeamChips() {
  const [value, setValue] = useState<Team | null>("just-me");
  return <ChoiceGroup type="radio" layout="chips" legend="How many people work at your organization?" instruction="Optional" options={TEAMS} value={value} onChange={setValue} />;
}

/** Small chips for a narrow panel: 28px, caption text, 14px media, a tag one size down. As in the Inbox guide's Lifecycle step. */
export const ChipsSmall: Story = { render: () => <StageChips /> };

type Stage = "new" | "hot" | "payment" | "customer" | "cold";
const STAGE_OPTIONS: ChoiceOption<Stage>[] = [
  { value: "new", label: "New Lead", media: <span aria-hidden>🆕</span> },
  { value: "hot", label: "Hot Lead", media: <span aria-hidden>🔥</span> },
  { value: "payment", label: "Payment", media: <span aria-hidden>💵</span> },
  { value: "customer", label: "Customer", media: <span aria-hidden>🤩</span> },
  { value: "cold", label: "Cold Lead", media: <span aria-hidden>🧊</span>, tag: "Lost" },
];

function StageChips() {
  const [value, setValue] = useState<Stage | null>("new");
  return (
    <div className="w-72">
      <ChoiceGroup type="radio" layout="chips" size="sm" legend="Which stage is Test visitor in?" options={STAGE_OPTIONS} value={value} onChange={setValue} />
    </div>
  );
}

/** Tiles: each option in a bordered tile, in columns. */
export const Tiles: Story = { render: () => <Places layout="tiles" /> };

/** Tiles with two picked. A picked tile gets the selected fill and a blue border. */
export const TilesChecked: Story = { render: () => <Places layout="tiles" initial={["website", "whatsapp"]} /> };

type Route = "business-app" | "personal" | "new-number" | "provider";

const ROUTES: ChoiceOption<Route>[] = [
  {
    value: "business-app",
    label: "WhatsApp Business app",
    tag: "Recommended",
    description: "Keep using the app. Your chats stay on your phone.",
    media: <ChannelMark channel="whatsapp-business" size="md" decorative />,
  },
  { value: "personal", label: "Personal WhatsApp", description: "This number cannot connect as it is. Your chats stay on your phone." },
  { value: "new-number", label: "Not on WhatsApp yet", description: "A new number. There are no chats to move." },
  { value: "provider", label: "With another provider", description: "Old chats stay with that provider." },
];

function NumberRoutes({ initial = null, error }: { initial?: Route | null; error?: string }) {
  const [value, setValue] = useState<Route | null>(initial);
  return <ChoiceGroup type="radio" layout="rows" legend="Where is this number now?" options={ROUTES} value={value} onChange={setValue} error={error} />;
}

/** Rows: one column of large bordered rows, for the one question of a focused screen. A tag such as Recommended sits after the title and is read with it. */
export const Rows: Story = {
  render: () => <NumberRoutes />,
  play: async ({ canvasElement }) => {
    const radio = within(canvasElement).getByRole("radio", { name: /WhatsApp Business app Recommended/ });
    await userEvent.click(within(canvasElement).getByText("Keep using the app. Your chats stay on your phone."));
    await expect(radio).toBeChecked();
  },
};

/** Rows with nothing picked on Continue. Every row gets the danger border, and the error describes the group. */
export const RowsError: Story = { render: () => <NumberRoutes error="Pick where the number is now." /> };

/** The pointer is over a tile. Point at it to see the fill and border change. */
export const Hover: Story = {
  render: () => <Places />,
  parameters: { pseudo: { hover: true } },
};

/** Reached with the keyboard. The ring goes around the whole tile, not only the 16px box. */
export const FocusVisible: Story = {
  render: () => <Places />,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("checkbox", { name: "WhatsApp" })).toHaveFocus();
  },
};

/** The whole group is off. A fieldset with disabled turns off every input inside it. */
export const Disabled: Story = { render: () => <TeamSize initial="2-10" disabled /> };

/** One option is not available. It shows, so the list does not jump, but it cannot be picked. */
export const DisabledOption: Story = {
  render: () => <Places options={PLACES.map((o) => (o.value === "email" ? { ...o, disabled: true, description: "Available on the Growth plan" } : o))} />,
};

/** Nothing picked on submit. Unpicked tiles get a danger border and the error says how to fix it. */
export const Error: Story = {
  render: () => <TeamSize error="Pick your team size. It decides when we suggest inviting teammates." />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("group")).toHaveAccessibleDescription(/Pick your team size/);
  },
};

function StateGrid({ theme }: { theme: string }) {
  return (
    <div className="flex flex-col gap-8">
      <Places id={`${theme}-places`} initial={["website"]} />
      <TeamSize id={`${theme}-team-error`} error="Pick your team size." />
      <TeamSize id={`${theme}-team-disabled`} initial="just-me" disabled />
    </div>
  );
}

/** Checked, error and disabled in the dark theme, the default, and in the light theme. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-1 xl:grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <StateGrid theme={theme} />
        </section>
      ))}
    </div>
  ),
};
