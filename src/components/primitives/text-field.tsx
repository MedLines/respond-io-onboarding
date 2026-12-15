import { useId, type ChangeEvent, type ComponentProps, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/primitives/icon";

/**
 * The box around the input. It owns the border, so a prefix and the input share one outline.
 * 36px tall like a large button. The 1px border uses border-strong, which passes 3:1 against every surface,
 * where respond.io's own 16% border does not.
 */
const BOX =
  "flex h-(--control-height-lg) w-full items-center rounded-md border bg-bg-surface transition-colors duration-150 ease-out motion-reduce:transition-none " +
  "outline-border-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:border-border-focus";

const BOX_STATE = {
  default: "border-border-strong hover:border-text-primary",
  error: "border-danger",
  disabled: "cursor-not-allowed border-border-subtle bg-bg-raised",
};

/** 14px with a mouse, 16px on touch screens, so iOS does not zoom the page when the field takes focus. */
const INPUT =
  "h-full min-w-0 flex-1 bg-transparent px-3 text-body text-text-primary outline-none placeholder:text-text-muted pointer-coarse:text-large " +
  "disabled:cursor-not-allowed disabled:text-text-disabled";

/** The hint and error ids a control lists in aria-describedby: the hint, then the error when there is one. */
export function describedBy(ids: { hint: string; error: string }, hint?: ReactNode, error?: string) {
  return [hint ? ids.hint : null, error ? ids.error : null].filter(Boolean).join(" ") || undefined;
}

type FieldNotesProps = { ids: { hint: string; error: string }; hint?: ReactNode; error?: string };

/**
 * The hint and the error under a field. The error adds a line and replaces nothing, so the reason for the question stays visible.
 * The error has an icon and words, so colour is never the only signal.
 */
export function FieldNotes({ ids, hint, error }: FieldNotesProps) {
  return (
    <>
      {hint && (
        <p id={ids.hint} className="text-body text-pretty text-text-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p id={ids.error} className="flex items-start gap-1.5 text-body text-pretty text-text-primary">
          <span className="flex h-5 shrink-0 items-center">
            <Icon name="alert-circle" weight="strong" className="text-danger" />
          </span>
          <span>{error}</span>
        </p>
      )}
    </>
  );
}

type NativeInput = Omit<
  ComponentProps<"input">,
  "className" | "type" | "value" | "defaultValue" | "onChange" | "size" | "prefix" | "children" | "aria-invalid" | "aria-describedby" | "ref"
>;

/** The start of the box holds a prefix or an icon, not both. Only a search field, with the search icon, may hide its label. */
type StartProps =
  | {
      /** Fixed text inside the field, before the input, such as "https://". It is not part of the value. */
      prefix?: string;
      icon?: never;
      hideLabel?: never;
    }
  | {
      /** A decorative icon at the start of the box, such as search-normal for a search field. The label names the field, so the icon is hidden from screen readers. */
      icon?: IconName;
      prefix?: never;
      hideLabel?: never;
    }
  | {
      /** The search icon. A hidden label is allowed only with it, because the icon then shows what the field is for. */
      icon: "search-normal";
      /**
       * Hides the label visually, as respond.io's toolbar search does. Screen readers still read it.
       * Use it only for a search field in a toolbar. Every other field keeps its visible label.
       */
      hideLabel: true;
      prefix?: never;
    };

export type TextFieldProps = NativeInput & StartProps & {
  /** Required. Always visible above the field. Never only a placeholder. */
  label: string;
  /** The text in the field. The field is always controlled. */
  value: string;
  /** Gets the new text on each key press. */
  onChange: (value: string) => void;
  /** One line under the field on why we ask: "We use this to name your workspace." */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Sets aria-invalid and a danger border. */
  error?: string;
  /** Shows "Optional" after the label. */
  optional?: boolean;
  /** Shows a red asterisk after the label, as respond.io marks required fields, and sets the native required. */
  required?: boolean;
  /** Defaults to text. */
  type?: "text" | "email" | "url" | "tel" | "search";
  /** Reaches the input, to focus it after a failed submit. */
  ref?: Ref<HTMLInputElement>;
  /** Placement only: margin, width, position, grid or flex placement. */
  className?: string;
};

/** URLs and emails are not words, so spell check is off for them. */
const NO_SPELLCHECK = new Set(["url", "email"]);

/** The prefix is read first, then the hint and the error. */
function inputDescribedBy(ids: { hint: string; error: string; prefix: string }, prefix?: string, hint?: ReactNode, error?: string) {
  return [prefix ? ids.prefix : null, describedBy(ids, hint, error)].filter(Boolean).join(" ") || undefined;
}

/**
 * A labelled text input with a hint, an error, and an optional leading icon or prefix. 36px tall, 8px radius, 16px text on touch.
 *
 * @import import { TextField } from "@/components/primitives/text-field";
 */
export function TextField({ label, value, onChange, hint, error, optional = false, prefix, icon, hideLabel, type = "text", id, disabled, required, ref, className, ...input }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const ids = { hint: `${inputId}-hint`, error: `${inputId}-error`, prefix: `${inputId}-prefix` };
  const state = disabled ? "disabled" : error ? "error" : "default";

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <FieldLabel htmlFor={inputId} label={label} required={required} optional={optional} disabled={disabled} hidden={hideLabel} />
      <div className={cn(BOX, BOX_STATE[state])}>
        <BoxStart prefix={prefix} prefixId={ids.prefix} icon={icon} disabled={disabled} />
        <input
          ref={ref}
          id={inputId}
          type={type}
          value={value}
          disabled={disabled}
          required={required}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={inputDescribedBy(ids, prefix, hint, error)}
          spellCheck={NO_SPELLCHECK.has(type) ? false : input.spellCheck}
          className={cn(INPUT, icon && "ps-2")}
          {...input}
        />
      </div>
      <FieldNotes ids={ids} hint={hint} error={error} />
    </div>
  );
}

type FieldLabelProps = { htmlFor: string; label: string; required?: boolean; optional: boolean; disabled?: boolean; hidden?: boolean };

/** The label, with a red asterisk when required and "Optional" when optional. The asterisk is hidden: the input says required. */
function FieldLabel({ htmlFor, label, required, optional, disabled, hidden }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("flex items-baseline gap-2 text-label font-medium", disabled ? "text-text-disabled" : "text-text-primary", hidden && "sr-only")}
    >
      <span>
        {label}
        {required && (
          <span aria-hidden className="ms-0.5 text-danger">
            *
          </span>
        )}
      </span>
      {optional && <span className="text-caption font-normal text-text-secondary">Optional</span>}
    </label>
  );
}

type BoxStartProps = { prefix?: string; prefixId: string; icon?: IconName; disabled?: boolean };

/** The prefix text with its divider, or the decorative icon, at the start of the box. */
function BoxStart({ prefix, prefixId, icon, disabled }: BoxStartProps) {
  if (icon) return <Icon name={icon} className={cn("ms-3", disabled ? "text-text-disabled" : "text-icon-secondary")} />;
  if (!prefix) return null;
  return (
    <span id={prefixId} className="flex h-full shrink-0 items-center border-e border-border-subtle ps-3 pe-2.5 text-body text-text-secondary select-none pointer-coarse:text-large">
      {prefix}
    </span>
  );
}
