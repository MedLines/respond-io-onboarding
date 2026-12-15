/**
 * A text link inside a sentence or under a card. Not a Button. It navigates and sits in running text.
 * - link: blue and underlined. text-link passes 4.5:1 on canvas and surface in both themes. Not on bg-raised in dark (3.9:1).
 * - quiet: secondary text, underlined. For a way out that should not compete with the task, such as "See all channels".
 */
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const BASE =
  "rounded-sm underline underline-offset-2 transition-colors duration-150 ease-out " +
  "outline-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none";

const TONES = {
  link: "font-medium text-text-link decoration-text-link/40 hover:decoration-text-link",
  quiet: "text-text-secondary decoration-border-strong hover:text-text-primary hover:decoration-text-primary",
};

export type TextLinkTone = keyof typeof TONES;

type TextLinkProps = Omit<ComponentProps<typeof Link>, "className"> & { tone?: TextLinkTone; className?: string };

export function TextLink({ tone = "link", className, ...props }: TextLinkProps) {
  return <Link className={cn(BASE, TONES[tone], className)} {...props} />;
}

/** The same look for a link to a page outside the Next.js app, such as the static Storybook. */
export function PlainLink({ tone = "link", className, ...props }: Omit<ComponentProps<"a">, "className"> & { tone?: TextLinkTone; className?: string }) {
  return <a className={cn(BASE, TONES[tone], className)} {...props} />;
}
