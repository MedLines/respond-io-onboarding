/**
 * Stand-in for respond.io's existing Inbox, drawn from tokens. Not part of the component set.
 * The lifecycle stage menu, opened by the stage chip in the chat header. "Show stages" in the lifecycle note opens
 * LifecyclePopover instead. A menu of radio items: arrow keys, Home and End move, Enter or Space picks, Escape closes
 * and returns focus to the trigger.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "@/components/primitives/button";
import { STAGES, stageOf, type StageId } from "../flow";

type StageMenuProps = {
  stage: StageId;
  onPick: (stage: StageId) => void;
  className?: string;
};

export function StageMenu({ stage, onPick, className }: StageMenuProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ids = { trigger: `${id}-trigger`, menu: `${id}-menu`, item: (index: number) => `${id}-item-${index}` };
  const rootRef = useRef<HTMLDivElement>(null);
  const current = stageOf(stage);

  const focusItem = (index: number) => document.getElementById(ids.item((index + STAGES.length) % STAGES.length))?.focus();

  /** Opens the menu with focus on the current stage, or closes it. */
  function toggle() {
    if (open) return setOpen(false);
    flushSync(() => setOpen(true));
    focusItem(STAGES.findIndex((item) => item.id === stage));
  }

  /** A pointer down outside closes the menu without moving focus. */
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function close() {
    setOpen(false);
    document.getElementById(ids.trigger)?.focus();
  }

  function pick(next: StageId) {
    onPick(next);
    close();
  }

  function onItemKey(event: KeyboardEvent<HTMLLIElement>, index: number) {
    const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: STAGES.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      focusItem(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(STAGES[index].id);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const triggerProps = {
    id: ids.trigger,
    size: "sm",
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": open ? ids.menu : undefined,
    onClick: toggle,
  } as const;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <Button {...triggerProps} variant="secondary" iconEnd="arrow-down" aria-label={`Lifecycle stage: ${current.label}`}>
        <span aria-hidden>{current.emoji}</span> {current.label}
      </Button>
      {open && (
        <ul
          role="menu"
          id={ids.menu}
          aria-label="Lifecycle stage"
          className={cn(
            "absolute start-0 top-full z-30 mt-1 flex w-52 flex-col rounded-md border border-border-subtle bg-bg-raised p-1 shadow-popover",
          )}
        >
          {STAGES.map((item, index) => (
            <li
              key={item.id}
              id={ids.item(index)}
              role="menuitemradio"
              aria-checked={item.id === stage}
              tabIndex={-1}
              onClick={() => pick(item.id)}
              onKeyDown={(event) => onItemKey(event, index)}
              className={cn(
                "flex h-8 cursor-pointer items-center gap-2 rounded-sm px-2 text-label text-text-primary",
                "outline-border-focus hover:bg-action-ghost-hover focus-visible:outline-2 focus-visible:-outline-offset-2",
                "lost" in item && "mt-1 border-t border-border-subtle pt-1",
                item.id === stage && "bg-bg-selected font-semibold text-text-strong",
              )}
            >
              <span aria-hidden className="w-5 text-center">
                {item.emoji}
              </span>
              <span className="flex-1">{"lost" in item ? `Lost: ${item.label}` : item.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
