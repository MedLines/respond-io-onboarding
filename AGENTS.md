# Agent instructions

This repo holds a prototype of respond.io onboarding and the design system it is built from. Read this file before you change anything.

**Read the `respond-io-design-system` skill (`.claude/skills/respond-io-design-system/SKILL.md`) before you build or change any UI.** It says which component to pick for each job and the rules the lint enforces.

## Component index

Primitives, in `src/components/primitives/`:

- `Button`: runs an action or opens a link. Variants primary, secondary, ghost, danger, ai.
- `TextField`: one line of text input with a label, hint and error.
- `ChoiceGroup`: a short set of options as radios or checkboxes, laid out as list, chips, tiles or rows.
- `Badge`: a short label with a tone, such as a plan or "Lost".
- `TextLink`: a link inside a sentence or under a card. Tones link and quiet.
- `Icon`: every icon, by respond.io's Iconsax name.
- `ChannelMark`: a channel logo.
- `Spinner`: a loading mark.

Onboarding components, in `src/components/onboarding/`:

- `ChecklistItem` with `ChecklistGroup`: a step in a setup guide. `card` layout on Home, `compact` in a side panel.
- `ProgressIndicator`: steps done out of a total, as a bar or steps.
- `SetupCard`: a channel or route to pick, with logo, reason, action and a test-message state.
- `StatusBanner`: a message about the page, with up to two actions.
- `EmptyState`: a view with nothing in it, and the next step.

Full props, states and examples: `docs/components.md`. Every state in Storybook: `pnpm storybook`.

## Stack

- Next.js 16, App Router, static export (`output: "export"`). Next 16 APIs differ from older versions, so check `node_modules/next/dist/docs/` before you use one.
- React 19, TypeScript, Tailwind CSS 4.
- Storybook 10 with `@storybook/nextjs-vite`.
- pnpm 10 and Node 24.

## Where things live

| What | Where |
| --- | --- |
| Tokens: colour, type, spacing, radius, sizes, motion | `src/tokens/tokens.css` |
| Design system skill | `.claude/skills/respond-io-design-system/SKILL.md` |
| Primitives and helpers | `src/components/primitives/` |
| Onboarding components | `src/components/onboarding/` |
| Screens | `src/screens/` |
| Routes | `src/app/` |
| Component guide | `docs/components.md` |
| Lint rules for the design system | `lint/rio-plugin.mjs` |

Imports go one way: `src/app`, then `src/screens`, then `src/components/onboarding`, then `src/components/primitives`, then `src/lib`. A file never imports from a layer above it.

## Rules for screens

- Use only components from `docs/components.md`. Do not build a new one inside a screen.
- If a screen needs a component or a state that does not exist, stop and ask. Do not add a one-off.
- Use token classes for colour, type, spacing and radius. Spacing is a 4px base: use the steps in the skill.
- `className` on a component only places it: margin, width, position, grid or flex placement. Pick its look with `variant`, `size` and status props.
- Links inside the app use `next/link` or `Button` with `href`. For a plain `<a href>` or `<img src>` with a root path, wrap the path in `withBase()` from `src/lib/base-path.ts`, so the site also works under a sub-path.

## The lint gate

`pnpm lint` runs oxlint with React, Next.js, TypeScript and accessibility rules, plus the design-system rules in `lint/rio-plugin.mjs`. It fails on:

- one-off values in brackets, such as `p-[13px]`
- colour, type or radius classes that do not name a token
- raw colour values, such as `#fff` or `rgb()`
- the `style` prop, except to set CSS variables
- a native `<button>` or `<progress>` outside the primitives
- imports that go up a layer, and imports of `iconsax-reactjs` outside the Icon primitive
- an icon-only button without an `aria-label`
- `!important` classes, and classes that style the inside of a component from outside
- class lists built with template literals. Use `cn()` from `src/lib/cn.ts`.
- boolean props for a look, such as `primary` or `small`, and primitives named for a page or a look
- a file with the same name as a primitive
- a component with no entry in `docs/components.md`
- `w-N h-N` where `size-N` fits, and `h-screen` where `h-dvh` fits
- `overflow-y-auto` without a reserved scrollbar gutter. Use `scroll-stable`.
- a `className` on a design-system component that does more than place it

Each error names the fix. Do not turn a rule off to pass. In Claude Code, the hook in `.claude/settings.json` runs the lint on every file you edit.

## Accessibility

Every story must pass axe with 0 violations. `.storybook/preview.tsx` sets `a11y.test` to `"error"`, so a violation fails the story test. Check both themes.

## Copy

- Short sentences in plain words.
- Sentence case for titles, labels and buttons.
- A button says what happens: "Connect channel", not "OK".
- No em dashes or en dashes.

## Before you finish

Run these and fix every error:

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test-storybook
```

For a visual change, also open the page on the dev server at 390 and 1440 wide, in dark and light, and look at it. Say what you saw running and what you did not. If you did not look at it, call it unverified.

When you add or change a component, update its entry in `docs/components.md`, its stories, the skill and `CHANGELOG.md`.
