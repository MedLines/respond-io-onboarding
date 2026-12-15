/** A media query as a value. The static HTML renders the server value, then the client value after hydration. */
import { useSyncExternalStore } from "react";

export function useMediaQuery(query: string, serverValue: boolean) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** The width where the layout gets a second column and the test card shows its QR code. */
export const WIDE = "(min-width: 768px)";
