---
name: respond-io-design-system
description: How this repo's design system is built, which component to pick for each job, and the rules the lint enforces. Read it before you build or change any screen, component or token in this repo.
---

# respond.io onboarding design system

The code is the source of truth. `docs/components.md` has every prop and state. Storybook (`pnpm storybook`) shows every state. This file says how the system fits together and which piece to pick.

## Structure

Two levels of components, then screens.

| Level | Folder | Holds |
| --- | --- | --- |
| Primitives | `src/components/primitives/` | Button, TextField, ChoiceGroup, Badge, TextLink, Icon, ChannelMark, Spinner. No product logic. |
| Onboarding components | `src/components/onboarding/` | ChecklistItem with ChecklistGroup, ProgressIndicator, SetupCard, StatusBanner, EmptyState. Built from primitives. |
| Screens | `src/screens/<screen>/` | One folder per route. Screen-only parts stay in that folder. Parts two screens share go in `src/screens/_shared/`. |
| Routes | `src/app/` | Thin wrappers that render a screen. |

Imports go one way: `src/app` → `src/screens` → `src/components/onboarding` → `src/components/primitives` → `src/lib`. A file never imports from a level above it. The lint (`rio/one-way-imports`) fails if it does.

A screen part moves into `src/components/onboarding/` only when a second, unrelated screen needs it. Then it gets a `docs/components.md` entry and stories in the same change.

## Pick the right component

| Job | Use | Not |
| --- | --- | --- |
| Any click that does something | `Button`, `variant` primary, secondary, ghost, danger or ai | A native `<button>` or a styled `<a>` |
| A link that looks like a button, or a back link | `<Button href="/home" variant="ghost" size="sm" iconStart="arrow-left">Back to Home</Button>` | A bare chevron |
| The one main action on a screen | `variant="primary"`. One per screen. | Two primaries |
| An AI feature | `variant="ai"` with `iconStart="ai-agent"` | Primary blue for AI |
| A short fixed set of answers, one line each | `ChoiceGroup`, `layout` list, chips, tiles or rows | A grid of SetupCards |
| Picking one channel or route that needs a logo, a reason and an action | `SetupCard` | ChoiceGroup tiles |
| A step in a setup guide | `ChecklistItem` in a `ChecklistGroup`. `layout="card"` on Home, `layout="compact"` in a side panel. | A custom row |
| How far the user is | `ProgressIndicator`. `value` is steps done, not the current step. | "Step 1 of 3" text by an empty bar |
| A message about the page: waiting, success, a problem | `StatusBanner`. Text and actions only. | Content inside the banner |
| A list or view with nothing in it | `EmptyState`, `size` page or panel, with a next step. If the next step is a form already on the page, give it no action and say what to do in `description`, so the screen keeps one primary. | A bare "No items" line |
| A simple read-only list, such as invited people | A plain `ul` with `divide-y divide-border-subtle`, rows `py-3`, text tokens, and a `Badge` per row if needed. This is layout, not a new component. | A new component for each list |
| A small label, such as a plan or "Lost" | `Badge` with a `tone` | A styled span |
| A link inside a sentence or under a card, such as "See all channels" | `TextLink`, `tone` link or quiet | A styled `<a>` or a ghost Button |
| Any icon | `Icon name="…"`. Names are respond.io's Iconsax names. | Importing `iconsax-reactjs` |
| A channel logo | `ChannelMark` | An `<img>` |
| A page title | A plain `h1` with the classes in `docs/components.md` › Page headings | A Heading component. There is none. |

## Conventions

- A component is named for what it is. Its look goes in typed props with a closed set of values: `variant`, `size`, `tone`, `layout`, `status`. No boolean look props such as `primary` or `small`.
- `className` on a component only places it: margin, `w-full` or `w-auto`, position, grid or flex placement. Any other width goes on a wrapper `div`.
- Tokens are semantic and live in `src/tokens/tokens.css`, dark and light: `bg-bg-surface`, `text-text-secondary`, `border-border-subtle`, `bg-success-bg`, `text-ai`. A raw palette step is never used in a screen.
- Spacing is one 4px base, `--spacing`. Steps: `1` inside a control, `2` between related items, `3` between rows of a group, `4` panel padding and between groups, `6` card padding, `8` between page sections. `1.5` and `2.5` only inside compact rows.
- Type is six sizes: `text-title`, `text-large`, `text-body`, `text-reading`, `text-label`, `text-caption`.
- Class lists are joined with `cn()` from `src/lib/cn.ts`.
- Two page frames. A full-page onboarding step with one form, such as setup, uses `<main className="mx-auto w-full max-w-160 px-6 pt-8 md:pt-12">`. An in-app page with a grid, such as the channel catalog, uses `<main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6">`, so SetupCards sit 1 to 4 across. A panel or card surface is a wrapper `div` with `rounded-md border border-border-subtle bg-bg-raised p-6`. `EmptyState size="panel"` draws no surface of its own, so it goes inside that wrapper.
- A back link sits above the `h1` with `className="-ms-3"` on the ghost `Button`, so its arrow lines up with the title edge.
- A banner that appears after an action, such as "Invite sent", goes directly under the control that caused it, so nothing above the user's focus moves. Dismissing it with `onDismiss` removes it.
- ChecklistItem is composable. It is used inside its group, with one current step:

```tsx
<ChecklistGroup aria-label="Setup steps">
  <ChecklistItem layout="compact" title="Connect your first channel" status="completed" aside="10:42" />
  <ChecklistItem layout="compact" title="Reply to your first customer" status="in-progress" action={{ label: "Open the chat", onClick: openChat }}>
    Your test message is in.
  </ChecklistItem>
  <ChecklistItem layout="compact" title="Let AI answer questions like this one" status="todo" />
</ChecklistGroup>
```

A compact item with `onOpen` gets one chevron that opens and closes it in the same place. `bodyOpen` forces a done item open, such as a tip reopened for its video.

## Rules

- Not `p-[13px]` or any bracket value. Use a spacing step.
- Not `#fff`, `rgb()` or `oklch()` outside `tokens.css`. Use a token class.
- Not `style={{ … }}`. Use classes. Exception: setting a CSS variable.
- Not `overflow-y-auto`. Use `scroll-stable`, which reserves the scrollbar gutter.
- Not `className="rounded-none"` or `className="h-12"` on a component. Use its props, or ask for a new variant.
- Not an icon-only `Button` without `aria-label`.
- Not a new component inside a screen when one in the table above fits. If none fits and the part is interactive, stop and ask. Plain layout, such as a list or a grid of existing components, is fine.
- Not a layout that moves when state changes. Reserve the space: fixed slots for lines that appear, `scroll-stable` for scroll areas, no tick that widens a chip.
- Not an empty card or a locked step. Every state shows something useful and a next action.
- Not `h-screen`. Use `h-dvh`. Not `w-4 h-4`. Use `size-4`.
- Not a plain `<a href="/x">` or `<img src="/x">`. Use `next/link`, `Button href`, or wrap the path in `withBase()` from `src/lib/base-path.ts`.
- Copy: short sentences, sentence case, a button says what happens, no em or en dashes.
- Exceptions: raw colour values in `src/tokens/tokens.css` and in `.storybook/theme.ts`, whose Storybook frame cannot load the tokens; traced SVG paths in `src/components/primitives/icon.tsx`; `text-display` on docs pages only.

## Check your work

1. `pnpm lint` and `pnpm typecheck`. The hook in `.claude/settings.json` runs the lint on each file you edit when your session starts in this repo; from another folder, run `pnpm lint` yourself. Every error names the fix. Never turn a rule off.
2. Look at the result. Open the page on the dev server (`pnpm dev`) at 390 and 1440 wide, dark and light. Lint cannot see a cut-off card or a layout shift.
3. For a component change: `pnpm test-storybook`. Every story must pass axe.
4. Say what you saw running and what you did not. If you did not look at it, call it unverified.

## Where things live

- Index of components and rules: `AGENTS.md`
- Every prop, state and example: `docs/components.md`
- Tokens: `src/tokens/tokens.css`, shown in Storybook › Foundations › Tokens
- Lint rules: `lint/rio-plugin.mjs`, configured in `oxlint.config.mts`, run with `pnpm lint`
- Analytics events: `src/lib/analytics.ts`
- Onboarding rules, such as which steps count: `src/lib/onboarding-rules.ts`

When a component, token or rule changes, update this file, `docs/components.md`, the stories and `CHANGELOG.md` in the same change.
