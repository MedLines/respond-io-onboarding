/** The path GitHub Pages serves the site under. Empty in local dev. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prefixes a root-relative path with the base path.
 * Use it for plain <a href> and <img src> values. next/link and the router add the base path on their own.
 */
export function withBase(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}
