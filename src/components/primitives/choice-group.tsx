import { useId, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/primitives/badge";
import { describedBy, FieldNotes } from "@/components/primitives/text-field";

/**
 * One choice. description adds a second, quieter line. A disabled option shows but cannot be picked.
 * media is a picture before the label, such as a channel logo: 20px in chips, 32px in rows.
 * tag is one or two words after the label, such as "Recommended". It is part of the label, so a screen reader reads it.
 */
export type ChoiceOption<T extends string> = { value: T; label: string; description?: string; disabled?: boolean; media?: ReactNode; tag?: string };

/** Columns at 640px and up, for tiles. Below 640px, checkbox groups stack and radio groups use 2 columns. */
export type ChoiceColumns = 1 | 2 | 4;

/**
 * How the options are drawn.
 * - list: respond.io's setup look. A plain vertical list, a box or circle and the label, no border or fill. The default.
 * - tiles: each option in a bordered tile, in columns. For a few options that need a second line.
 * - chips: a wrapping row of compact bordered chips, each with an optional picture. For short labels that people scan, such as channels or ranges.
 * - rows: one column of large bordered rows with a 32px picture, a title and a full line of text. For the one question of a focused screen.
 */
export type ChoiceLayout = "list" | "tiles" | "chips" | "rows";

/** checkbox: pick any, value is a list. radio: pick one, value is one option or null. */
type TypeProps<T extends string> =
  | {
      type: "checkbox";
      /** The picked options, in any order. */
      value: T[];
      /** Gets the new list after each change. */
      onChange: (value: T[]) => void;
    }
  | {
      type: "radio";
      /** The picked option, or null before the user picks one. Leave it null when no answer is a safe default. */
      value: T | null;
      onChange: (value: T) => void;
    };

export type ChoiceGroupProps<T extends string> = TypeProps<T> & {
  /** Required. The question, read before every option. */
  legend: string;
  /** The choices, in the order they show. */
  options: ChoiceOption<T>[];
  /** A short line after the legend, such as "Pick all that apply". */
  instruction?: string;
  /** One line under the options on why we ask. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Unpicked tiles get a danger border. */
  error?: string;
  /** Turns off every option. */
  disabled?: boolean;
  /**
   * Draws the legend as the page heading at this level, for a step whose only question is this group.
   * The question is then the heading, with no second title above it.
   */
  legendHeading?: 1 | 2;
  /** Shows a red asterisk after the legend, as respond.io marks required questions. Radios also get the native required. */
  required?: boolean;
  /** Defaults to list. */
  layout?: ChoiceLayout;
  /** Chips only. sm: 28px chips with caption text, for a narrow panel such as the Inbox guide. Defaults to md. */
  size?: "md" | "sm";
  /** Tiles only. Defaults to 2 for checkbox and 4 for radio. Chips wrap on their own. */
  columns?: ChoiceColumns;
  /** The fieldset id, and the input name. Use it as a link target: /setup#customer-places. */
  id?: string;
  /** Reaches the fieldset, to focus its first input after a failed submit. */
  ref?: Ref<HTMLFieldSetElement>;
  /** Placement only: margin, width, position, grid or flex placement. */
  className?: string;
};

const COLUMNS: Record<"checkbox" | "radio", Record<ChoiceColumns, string>> = {
  checkbox: { 1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 4: "grid-cols-1 sm:grid-cols-4" },
  radio: { 1: "grid-cols-1", 2: "grid-cols-2", 4: "grid-cols-2 sm:grid-cols-4" },
};

/**
 * A tile is the whole label, so the full tile takes the click. 40px with a mouse, 44px on touch screens.
 * The focus ring sits on the tile, because the 16px box alone is a small target to see.
 */
const TILE =
  "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-body pointer-coarse:min-h-11 press " +
  "outline-border-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2";

/**
 * A list row: no border or fill. 32px tall with a mouse, 44px on touch screens, so the target stays big while the list looks plain.
 * The focus ring goes around the row.
 */
const ROW =
  "flex min-h-8 cursor-pointer items-center gap-2.5 rounded-sm px-1 text-body pointer-coarse:min-h-11 " +
  "outline-border-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-0";

const ROW_STATE = {
  idle: "text-text-primary",
  checked: "text-text-primary",
  error: "text-text-primary",
  disabled: "cursor-not-allowed text-text-disabled",
};

/** The box around the options, per layout. Tiles build their grid from columns. */
const OPTIONS_BOX: Partial<Record<ChoiceLayout, string>> = { list: "-mx-1 flex flex-col", chips: "flex flex-wrap gap-1.5", rows: "flex flex-col gap-2" };

/**
 * A chip: 36px with a mouse, 44px on touch screens, 12px side padding, sized to its label. It presses to 0.96.
 * The input inside is visually hidden, so the chip shows the state: border, tint and a tick. The ring goes around the chip.
 * A picked chip has no tick, so its width never changes and the row never moves. It shows a 2px focus-blue ring (the 1px
 * border plus a 1px inset ring, drawn with box-shadow, so no layout change) and the info tint. The 2px ring against the
 * 1px resting border is the cue that does not rely on colour. Ring and tint change in 150ms, and the press scale
 * releases back to 1 in 150ms. In forced colours mode the border stays and the system draws the state.
 */
const CHIP =
  "flex min-h-9 cursor-pointer items-center gap-2 rounded-md border px-3 py-1 text-body pointer-coarse:min-h-11 press " +
  "outline-border-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2";

/** A small chip, for a narrow panel: 28px with a mouse, 44px on touch, 8px side padding, caption text, a 6px gap, 14px media. */
const CHIP_SM =
  "flex min-h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 py-0.5 text-caption pointer-coarse:min-h-11 press " +
  "outline-border-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2";

/**
 * A large row: 64px tall at least, 16px padding, the radio and a 32px picture before the text. The whole row takes the click.
 * The radio sits on the first line of the title, so it stays put when the description wraps.
 */
const LARGE_ROW =
  "flex min-h-16 cursor-pointer items-start gap-3 rounded-md border p-4 text-body " +
  "transition-colors duration-150 ease-out " +
  "outline-border-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2";

const CHIP_STATE = {
  idle: "border-border-subtle bg-bg-surface text-text-primary hover:border-border-strong hover:bg-bg-raised",
  checked: "border-border-focus bg-info-bg text-text-primary ring-1 ring-border-focus ring-inset",
  error: "border-danger bg-bg-surface text-text-primary hover:bg-bg-raised",
  disabled: "cursor-not-allowed border-border-subtle bg-bg-surface text-text-disabled",
};

const TILE_STATE = {
  idle: "border-border-subtle bg-bg-surface text-text-primary hover:border-border-strong hover:bg-bg-raised",
  checked: "border-border-focus bg-bg-selected text-text-strong",
  error: "border-danger bg-bg-surface text-text-primary hover:bg-bg-raised",
  disabled: "cursor-not-allowed border-border-subtle bg-bg-surface text-text-disabled",
};

/**
 * A native input drawn as a 16px box or circle. appearance-none lets tokens draw it.
 * In forced colours mode it returns to the system control, so the checked state never depends on our colours.
 */
const MARK =
  "peer relative size-4 shrink-0 cursor-pointer appearance-none border border-border-strong bg-bg-canvas outline-none transition-colors duration-150 ease-out " +
  "checked:border-action-primary checked:bg-action-primary disabled:border-border-subtle disabled:bg-bg-raised " +
  "disabled:cursor-not-allowed disabled:checked:border-action-disabled disabled:checked:bg-action-disabled forced-colors:appearance-auto";

/**
 * A set of choices as a plain list or as tiles, with a native checkbox or radio in each, in a fieldset with a legend.
 * Arrow keys move between radios and Space toggles a checkbox, with no extra code.
 *
 * @import import { ChoiceGroup } from "@/components/primitives/choice-group";
 */
export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const { type, legend, legendHeading, options, instruction, hint, error, disabled = false, required = false, layout = "list", size = "md", columns, id, ref, className } = props;
  const Heading = legendHeading === 1 ? "h1" : "h2";
  const autoId = useId();
  const groupId = id ?? autoId;
  const ids = { hint: `${groupId}-hint`, error: `${groupId}-error` };
  const picked = (value: T) => (props.type === "checkbox" ? props.value.includes(value) : props.value === value);

  function change(value: T) {
    if (props.type === "radio") return props.onChange(value);
    props.onChange(props.value.includes(value) ? props.value.filter((v) => v !== value) : [...props.value, value]);
  }

  return (
    <fieldset
      ref={ref}
      id={groupId}
      tabIndex={-1}
      disabled={disabled}
      aria-describedby={describedBy(ids, hint, error)}
      className={cn("flex min-w-0 flex-col gap-1.5 outline-none", className)}
    >
      <legend
        className={cn(
          "flex flex-wrap items-baseline gap-x-2",
          legendHeading ? "mb-4.5 text-title font-semibold" : "mb-1.5 text-label font-medium",
          disabled ? "text-text-disabled" : legendHeading ? "text-text-strong" : "text-text-primary",
        )}
      >
        <span>
          {legendHeading ? <Heading className="inline">{legend}</Heading> : legend}
          {required && (
            <span aria-hidden className="ms-0.5 text-danger">
              *
            </span>
          )}
        </span>
        {instruction && <span className="text-caption font-normal text-text-secondary">{instruction}</span>}
      </legend>
      <div className={OPTIONS_BOX[layout] ?? cn("grid gap-2", COLUMNS[type][columns ?? (type === "radio" ? 4 : 2)])}>
        {options.map((option) => (
          <ChoiceRow
            key={option.value}
            option={option}
            type={type}
            name={groupId}
            layout={layout}
            size={size}
            checked={picked(option.value)}
            disabled={disabled || option.disabled === true}
            required={required && type === "radio"}
            error={Boolean(error)}
            onChange={() => change(option.value)}
          />
        ))}
      </div>
      <FieldNotes ids={ids} hint={hint} error={error} />
    </fieldset>
  );
}

type ChoiceRowProps<T extends string> = {
  option: ChoiceOption<T>;
  type: "checkbox" | "radio";
  name: string;
  layout: ChoiceLayout;
  /** sm: a small chip. Chips only. */
  size: "md" | "sm";
  checked: boolean;
  disabled: boolean;
  /** Sets the native required. Radios only: a required checkbox would mean every box must be ticked. */
  required: boolean;
  error: boolean;
  onChange: () => void;
};

const LOOK: Record<ChoiceLayout, string> = { list: ROW, tiles: TILE, chips: CHIP, rows: LARGE_ROW };
const STATE_LOOK: Record<ChoiceLayout, Record<keyof typeof TILE_STATE, string>> = { list: ROW_STATE, tiles: TILE_STATE, chips: CHIP_STATE, rows: TILE_STATE };

/** One option: the label holds the native input, so the whole row or tile takes the click. */
function ChoiceRow<T extends string>({ option, type, name, layout, size, checked, disabled, required, error, onChange }: ChoiceRowProps<T>) {
  const state = disabled ? "disabled" : checked ? "checked" : error ? "error" : "idle";
  const boxed = layout !== "list";
  const chip = layout === "chips";
  const small = chip && size === "sm";
  const mark = (
    <ChoiceMark
      look={chip ? "hidden" : "visible"}
      type={type}
      name={name}
      value={option.value}
      checked={checked}
      disabled={disabled}
      required={required}
      invalid={error && type === "checkbox"}
      border={!boxed && state === "error" ? "danger" : "default"}
      onChange={onChange}
    />
  );
  return (
    <label className={cn(small ? CHIP_SM : LOOK[layout], STATE_LOOK[layout][state])}>
      {/* In a large row the radio sits on the title's first line, so it stays put when the text wraps. */}
      {layout === "rows" ? <span className="flex h-8 shrink-0 items-center">{mark}</span> : mark}
      {option.media && <span className={cn("flex shrink-0", small && "text-label")}>{option.media}</span>}
      <OptionText option={option} layout={layout} state={state} size={small ? "sm" : "md"} />
    </label>
  );
}

/** text-secondary is under 4.5:1 on the dark selected fill, so a picked tile or row shows its description in text-primary. */
const DESCRIPTION_COLOR = { idle: "text-text-secondary", error: "text-text-secondary", checked: "text-text-primary", disabled: "text-text-disabled" };

/** The label, the tag and the description. Large rows set the title in semibold and the description at body size. */
function OptionText<T extends string>({ option, layout, state, size }: { option: ChoiceOption<T>; layout: ChoiceLayout; state: keyof typeof DESCRIPTION_COLOR; size: "md" | "sm" }) {
  const small = size === "sm";
  const large = layout === "rows";
  return (
    <span className={cn("flex min-w-0 flex-col", large && "gap-0.5")}>
      <span
        className={cn(
          layout === "tiles" && "font-medium",
          option.tag && !large && "inline-flex flex-wrap items-center gap-2",
          large && "flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-text-strong",
        )}
      >
        {option.label}
        {/* A small chip takes a tag one size down: 16px tall, 4px padding, in the info Badge's colours. */}
        {option.tag &&
          (small ? <span className="inline-flex h-4 items-center rounded-sm bg-info-bg px-1 text-caption font-semibold text-text-primary">{option.tag}</span> : <Badge tone="info">{option.tag}</Badge>)}
      </span>
      {option.description && (
        <span className={cn(large ? "text-body text-pretty" : "text-caption", layout === "list" && state === "checked" ? "text-text-secondary" : DESCRIPTION_COLOR[state])}>{option.description}</span>
      )}
    </span>
  );
}

type ChoiceMarkProps = {
  /** hidden: the input stays in the DOM and takes focus, but the chip draws the state. */
  look: "visible" | "hidden";
  type: "checkbox" | "radio";
  name: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  /** danger: the list layout has no tile border, so an unpicked box shows the error. */
  border: "default" | "danger";
  onChange: () => void;
};

/** The native input, drawn as a 16px box or circle, with the tick or dot on top. */
function ChoiceMark({ look, type, name, value, checked, disabled, required, invalid, border, onChange }: ChoiceMarkProps) {
  if (look === "hidden") {
    return (
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        required={required || undefined}
        aria-invalid={invalid || undefined}
        onChange={onChange}
        className="sr-only"
      />
    );
  }
  return (
      <span className="relative flex shrink-0">
        <input
          type={type}
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          required={required || undefined}
          aria-invalid={invalid || undefined}
          onChange={onChange}
          className={cn(MARK, type === "radio" ? "rounded-round" : "rounded-sm", border === "danger" && "border-danger")}
        />
        {type === "checkbox" ? (
          <span
            className={cn(
              "swap-layer pointer-events-none absolute inset-0 flex items-center justify-center text-text-on-action peer-disabled:text-text-disabled forced-colors:hidden",
              checked ? "swap-in" : "swap-out",
            )}
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-3 fill-transparent stroke-current">
              <path d="M3.5 8.5l3 3 6-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        ) : (
          <span
            className={cn(
              "swap-layer pointer-events-none absolute inset-1 rounded-round bg-text-on-action peer-disabled:bg-text-disabled forced-colors:hidden",
              checked ? "swap-in" : "swap-out",
            )}
          />
        )}
      </span>
  );
}
