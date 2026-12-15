/** Prototype theme switch. Dark is the default. The choice lives on <html data-theme> and in sessionStorage, so it survives route changes. */
import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
const KEY = "rio-theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => "dark" as Theme);
}

/** Switches the theme with transitions off for one frame, so every colour does not animate at once. */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  root.dataset.theme = theme;
  void window.getComputedStyle(root).opacity;
  requestAnimationFrame(() => style.remove());
  try {
    window.sessionStorage.setItem(KEY, theme);
  } catch {
    // Storage blocked: the theme still applies to this page.
  }
}

/** Applies the theme saved earlier in this tab. Call once on mount. */
export function restoreTheme() {
  try {
    const saved = window.sessionStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  } catch {
    // Nothing saved.
  }
}
