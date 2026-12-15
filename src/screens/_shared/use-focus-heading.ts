/** Moves focus to the page heading when a screen or step mounts, as a route change does not. Pass a key that changes per step. */
import { useEffect, useRef } from "react";

export function useFocusHeading<T extends HTMLElement>(key?: string | number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: false });
  }, [key]);
  return ref;
}
