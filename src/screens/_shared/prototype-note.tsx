"use client";

/**
 * A prototype note: one muted caption with a dashed top border, inline, right where its action lives.
 * It says what the product would do at a step the prototype only stands in for. Nothing floats over the product.
 * Each note has a place, so a screen shows it under the button that asked for it. Notes from the Prototype panel
 * show inside the panel. The region is always mounted and polite, so screen readers read each new note.
 */
import { useState } from "react";
import { cn } from "@/lib/cn";

/** Where a note shows. controls is the Prototype panel. card-<id> is under one card in a grid, such as a catalog card. */
export type NotePlace = "controls" | "trial" | "task" | "ai" | "website" | "invite" | "empty" | "move-first" | `card-${string}`;

/**
 * The note text, a function that shows a note at a place, and a function that gives the text for one place.
 * The note stays until the next one, so a caption never vanishes under the reader or moves content twice.
 */
export function useNote() {
  const [note, setNote] = useState<{ text: string; at: NotePlace }>({ text: "", at: "controls" });
  function showNote(text: string, at: NotePlace = "controls") {
    setNote({ text, at });
  }
  const noteAt = (at: NotePlace) => (note.at === at ? note.text : "");
  return [note.text, showNote, noteAt] as const;
}

/** The inline caption. Empty text keeps the live region and shows nothing. */
export function PrototypeNote({ text, className }: { text: string; className?: string }) {
  return (
    <div role="status" className={cn("reveal", text ? "reveal-open" : "reveal-shut", className)}>
      <div className={cn("reveal-body", text ? "reveal-body-open" : "reveal-body-shut")}>
        {text && (
          <p key={text} className="mt-2 border-t border-dashed border-border-strong pt-2 text-caption text-pretty text-text-secondary">
            <span className="font-semibold">Prototype:</span> {text}
          </p>
        )}
      </div>
    </div>
  );
}
