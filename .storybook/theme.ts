import { create } from "storybook/theming";

// The Storybook frame in respond.io's dark app colours, so the docs read as part of the product.
// The manager frame cannot load tokens.css, so the dark values are copied here by name. Keep them in step with it.
const DARK = {
  canvas: "#101113", // --rio-gray-950, bg-canvas
  surface: "#222225", // --rio-gray-850, bg-surface
  border: "#2f2f32", // --rio-gray-800
  text: "#cfd3d8", // --rio-slate-200, text-primary
  textMuted: "#97a0aa", // --rio-slate-400, text-secondary
  focus: "#6ba4ff", // --rio-blue-400, border-focus
};

export const rioTheme = create({
  base: "dark",
  brandTitle: "respond.io onboarding<br/>Design system",
  brandUrl: "https://respond-io-onboarding.vercel.app",
  brandTarget: "_top",
  colorPrimary: DARK.focus,
  colorSecondary: DARK.focus,
  appBg: DARK.surface,
  appContentBg: DARK.canvas,
  appPreviewBg: DARK.canvas,
  appBorderColor: DARK.border,
  barBg: DARK.surface,
  textColor: DARK.text,
  textMutedColor: DARK.textMuted,
  fontBase: '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif',
});
