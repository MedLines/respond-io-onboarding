# Agent instructions

This repo holds a prototype of respond.io onboarding and the design system it is built from. Read this file before you change anything.

## Stack

- Next.js 16, App Router, static export (`output: "export"`). Next 16 APIs differ from older versions, so check `node_modules/next/dist/docs/` before you use one.
- React 19, TypeScript, Tailwind CSS 4.
- Storybook 10 with `@storybook/nextjs-vite`.
- pnpm 10 and Node 24.

## Where things live

| What | Where |
| --- | --- |
| Tokens: colour, type, radius, sizes | `src/tokens/tokens.css` |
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
- Use token classes for colour, type and radius. Use Tailwind spacing steps for space.
- `className` on a component only places it: margin, width, position, grid or flex placement. Pick its look with `variant`, `size` and status props.
- Links inside the app use `next/link` or `Button` with `href`. For a plain `<a href>` or `<img src>` with a root path, wrap the path in `withBase()` from `src/lib/base-path.ts`. GitHub Pages serves the site under `/respond-io-onboarding`.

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
- a `className` on a design-system component that does more than place it

Each error names the fix. Do not turn a rule off to pass.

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

When you add or change a component, update its entry in `docs/components.md`, its stories, and `CHANGELOG.md`.
