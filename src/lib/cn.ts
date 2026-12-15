import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["caption", "label", "body", "reading", "large", "title"] }],
    },
  },
});

/** Joins class names and resolves Tailwind conflicts. */
export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
