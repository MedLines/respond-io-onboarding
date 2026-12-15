import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { TextField, type TextFieldProps } from "@/components/primitives/text-field";

/** The stories keep their own text, so typing works in every story. */
function Controlled(props: TextFieldProps) {
  const [value, setValue] = useState(props.value);
  return (
    <TextField
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange(next);
      }}
    />
  );
}

/**
 * A labelled text input with a hint, an error, and an optional leading icon or prefix. 36px tall, 16px text on touch screens.
 * Not for: picking from a fixed list (use ChoiceGroup) or a compact search box inside a toolbar.
 */
const meta = {
  title: "Primitives/TextField",
  component: TextField,
  args: {
    label: "Business name",
    value: "",
    placeholder: "Nilewood",
    hint: "Names your workspace and chat window.",
    autoComplete: "organization",
    onChange: fn(),
  },
  argTypes: {
    type: { control: "inline-radio", options: ["text", "email", "url", "tel", "search"] },
    disabled: { control: "boolean" },
    optional: { control: "boolean" },
  },
  render: (args) => (
    <div className="max-w-md">
      <Controlled {...args} />
    </div>
  ),
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty, with the placeholder and the hint. */
export const Default: Story = {};

/** With text in it. */
export const Filled: Story = { args: { value: "Nilewood" } };

/** The pointer is over the field. Point at it to see the border turn stronger. */
export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
};

/** Reached with the keyboard. The border turns blue and the focus ring shows 2px outside the box. */
export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("textbox")).toHaveFocus();
  },
};

/** The field cannot be changed. The label, text and fill all go quiet. */
export const Disabled: Story = { args: { value: "Nilewood", disabled: true } };

/** The value is missing or wrong. The hint stays, and the error line under it says how to fix it. */
export const Error: Story = {
  args: { error: "Enter your business name. Customers see it at the top of the chat window." },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(/Enter your business name/);
  },
};

/** "Optional" after the label. Required fields carry no mark. */
export const Optional: Story = {
  args: { label: "Website", optional: true, value: "nilewood.com", placeholder: "yourshop.com", hint: "From your email, med@nilewood.com." },
};

/** Fixed text before the input, which is not part of the value. Screen readers hear it as part of the description. */
/** Required: a red asterisk after the label, as respond.io marks it. Screen readers hear "required" from the input. */
export const Required: Story = { args: { label: "Organization name", required: true } };

export const WithPrefix: Story = {
  args: {
    label: "Website",
    optional: true,
    prefix: "https://",
    type: "url",
    inputMode: "url",
    autoComplete: "url",
    value: "nilewood.com",
    placeholder: "yourshop.com",
    hint: "Used to set up Website Chat.",
  },
};

/** A decorative icon at the start of the box. A search above a list uses type="search" and the search-normal icon. The label still names the field. */
/** A search field in a toolbar, as in respond.io's catalog. The label is for screen readers only; the search icon shows what the field is for. */
export const HiddenLabel: Story = {
  args: { label: "Search channels", type: "search", icon: "search-normal", hideLabel: true, placeholder: "Search channels", autoComplete: "off", hint: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox", { name: "Search channels" })).toBeInTheDocument();
    await expect(canvas.getByText("Search channels", { selector: "span" }).closest("label")).toHaveClass("sr-only");
  },
};

export const WithIcon: Story = {
  args: {
    label: "Search channels",
    type: "search",
    icon: "search-normal",
    placeholder: "WhatsApp, Gmail, Telegram",
    autoComplete: "off",
    hint: undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("searchbox", { name: "Search channels" });
    await userEvent.type(field, "Gmail");
    await expect(field).toHaveValue("Gmail");
    await expect(canvasElement.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
};

function StateGrid() {
  const base = { onChange: () => {}, label: "Website", prefix: "https://", type: "url" as const, value: "nilewood.com" };
  return (
    <div className="grid max-w-md gap-6">
      <TextField {...base} label="Business name" prefix={undefined} type="text" value="" placeholder="Nilewood" hint="Default, empty." />
      <TextField {...base} hint="Filled, with a prefix." />
      <TextField {...base} label="Business name" prefix={undefined} type="text" value="" error="Enter your business name." hint="Error." />
      <TextField {...base} disabled hint="Disabled." />
      <TextField {...base} label="Search channels" prefix={undefined} type="search" icon="search-normal" value="" placeholder="WhatsApp, Gmail, Telegram" hint="With an icon." />
    </div>
  );
}

/** Each state in the dark theme, the default, and in the light theme. */
export const Themes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid grid-cols-1 md:grid-cols-2">
      {(["dark", "light"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="flex flex-col gap-4 bg-bg-canvas p-6 text-text-primary">
          <h2 className="text-label font-medium text-text-strong">{theme === "dark" ? "Dark" : "Light"}</h2>
          <StateGrid />
        </section>
      ))}
    </div>
  ),
};
