# Components

This file lists every component in the design system. Read it before you build a screen. Each entry says what the component is for, when to use something else, its props, its states and how it works with a screen reader.

The rules:

- Use a component from this file. Do not rebuild one with raw elements.
- Pick a look with the `variant` and `size` props.
- `className` on a component is for placement and outer spacing only: margin, `w-full` or `w-auto`, position, and grid or flex placement. It may not set any other width. Put `max-w-*`, `w-60` and similar widths on a wrapper `div`, and let the component fill it.
- Colour, type, spacing and radius come from the token classes in `src/tokens/tokens.css`. No raw colours and no one-off values.
- Spacing is one 4px base (`--spacing`). Use the steps: `1` (4px) inside a control, `2` (8px) between related items, `3` (12px) between rows of a group, `4` (16px) panel padding and between groups, `6` (24px) card padding, `8` (32px) between page sections. Half steps `1.5` and `2.5` only inside compact rows.
- Every component works in the dark theme, which is the default, and the light theme. See [Theme](#theme).
- `pnpm lint` checks these rules. Each error names the fix.

Run `pnpm storybook` to see every component in every state.

## Common mistakes

An AI agent built the "Pick your first channel" screen from this file alone. These are the places where it went wrong or had to guess. See `docs/prompt.md`.

- **A width in `className`.** `<TextField className="max-w-sm">` fails the lint with `rio(placement-only)`: `"max-w-sm" restyles <TextField>. Use its props for size, variant and status. className may only set margin, w-full or w-auto, position, or grid and flex placement. Put other widths, such as max-w-sm or w-60, on a wrapper div. See docs/components.md.` Write `<div className="max-w-sm"><TextField … /></div>`.
- **A scroll area without a reserved gutter.** `overflow-y-auto` fails the lint with `rio(stable-scroll)`, because the scrollbar appears only on overflow and pushes the content sideways. Write `scroll-stable`, which sets `overflow-y: auto`, `scrollbar-gutter: stable` and `overscroll-behavior: contain`.
- **ProgressIndicator counts the current step.** `value` is the number of steps done, not the step the user is on. On the first step, pass `value={0}` and `label="0 of 3 done"`. Do not write "Step 1 of 3" next to an empty bar.
- **Looking for a Heading component.** There is none. Screens write plain `h1` and `h2` with the text tokens. See [Page headings](#page-headings).
- **Putting content inside StatusBanner.** It takes text only: `title`, `description` and actions. It has no `children`. Put cards and controls in the page, and keep the banner for the message.
- **Spending the primary button to mark a recommended choice.** `variant="recommended"` is for the screen's one recommended channel. To recommend one option in a set of equal choices, see [SetupCard as a choice](#setupcard-as-a-choice).
- **No picked state on a choice card.** Use SetupCard's `selected` prop.
- **Using `selected` to point at a card.** A link such as `/channels?connect=messenger` should show the card with `highlighted`. `selected` makes its action a pressed toggle, so a screen reader hears "Connect, toggle button, pressed".
- **Two primary buttons on one screen.** When a panel on the screen shows its own primary, such as WhatsApp's "Continue", give the recommended card `secondaryAction` in place of `primaryAction` while the panel is open.
- **A back link with no arrow, or an arrow with no words.** Use `<Button href="/home" variant="ghost" size="sm" iconStart="arrow-left">Back to Home</Button>`, with the name of the page it opens. This holds in an in-app page header too, such as the channel catalog. respond.io uses a bare chevron there, but a trial user who came from the setup guide cannot tell where a bare chevron goes, and a screen reader then depends on an `aria-label` alone. Put the link above the `h1`.

## Theme

The theme lives on the `<html>` element. With no `data-theme`, or with `data-theme="dark"`, the app is dark, the default. `data-theme="light"` makes it light. A screen does not set it. In this prototype the panel in `src/screens/_shared/prototype-controls.tsx` switches it and keeps the choice for the tab. Screens do not add their own theme toggle.

`data-theme` on any wrapper also switches everything inside it. Stories use this to show both themes side by side.

## Page headings

There is no Heading component. A screen writes plain heading elements with the text tokens. Use one `h1` per page and keep heading levels in order.

| Element | Use | Classes |
| --- | --- | --- |
| `h1` | The title of a full-page onboarding step with no app header, such as setup | `text-title font-semibold text-balance text-text-strong` |
| `h1` | The title in an in-app page header, such as "Channel catalog": 16px semibold, as respond.io's app sets it | `text-large font-semibold text-balance text-text-strong` |
| `h2` | A section title on an onboarding page | `text-large font-semibold text-text-strong` |
| `h2` | A section label in a catalog or a list, such as "Business messaging": 14px semibold | `text-label font-semibold text-text-strong` |
| `p` under a title | One line on what the page or section is for | `text-body text-pretty text-text-secondary` |

In an in-app page the page title and the card titles are both 16px semibold, as in respond.io's catalog, measured on 14 Dec 2026. The header bar, its hairline divider and the 14px section labels carry the hierarchy, not a bigger title. Do not shrink SetupCard titles to make the page title win.

Components that hold a title, such as SetupCard and EmptyState, set their own heading level. Pick it so it follows the heading above it.

## Components

### Button

Path: `src/components/primitives/button.tsx`

Purpose: the control for every action, and for links that look like actions.

Not for: a link inside a sentence. Use TextLink.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger" \| "ai"` | `"secondary"` | Pick by role. One `primary` per screen: when a panel opens with its own primary, step the other one down to `secondary`. `danger` only confirms a destructive step. `ai` turns on an AI Agent, in respond.io's violet fill with black text, always with `iconStart="ai-agent"`. It takes the place of `primary` on that surface. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Heights 28, 32 and 36 px. The hit area is at least 32 px tall with a mouse and exactly 44 px with touch. |
| `children` | `ReactNode` | required | The label. Say what happens: "Connect channel", not "OK". |
| `iconStart` | `IconName` | none | An icon before the label. |
| `iconEnd` | `IconName` | none | An icon after the label, for actions that move forward. |
| `iconOnly` | `IconName` | none | Shows only this icon. Then `aria-label` is required and `children` is not allowed. |
| `aria-label` | `string` | none | Required with `iconOnly`. |
| `loading` | `boolean` | `false` | Shows a spinner, keeps the width, sets `aria-busy` and ignores clicks. |
| `disabled` | `boolean` | `false` | The action is not available. |
| `type` | `"button" \| "submit"` | `"button"` | |
| `href` | `string` | none | Renders a `next/link` `Link` with the same look, so client routing and the base path apply. Pass the route as written in `src/app`, such as `/home`. A link cannot be `loading` or `disabled`. |
| `transitionTypes` | `string[]` | none | Links only. View transition types for the navigation, such as `["back"]` on a link that goes back, so the page slides in from the left. |
| `className` | `string` | none | Placement only. |

States:

| State | How to get it | Story |
| --- | --- | --- |
| Default | no props | `Default`, one story per variant |
| Hover | pointer over the button | `Hover` |
| Focus visible | reach it with the keyboard | `FocusVisible` |
| Pressed | hold the mouse button down. The fill darkens and the button scales to 97%, or 93% for an icon-only button. No scale with reduced motion. | `Pressed` |
| Disabled | `disabled` | `Disabled` |
| Loading | `loading` | `Loading` |
| With icon | `iconStart` or `iconEnd` | `WithIconStart`, `WithIconEnd` |
| Icon only | `iconOnly` and `aria-label` | `IconOnly` |
| Both themes | `data-theme` on a wrapper | `Themes` |

Accessibility:

- It renders a native `<button>` or, with `href`, a `next/link` link. Enter and Space work on the button with no extra code. Enter follows the link.
- The focus ring uses `--color-border-focus` and shows only for keyboard focus. It is a 2 px outline, 2 px off the button, so it sits on the surface and not on the fill. It reaches 3.3:1 or more on every surface and tone background in both themes. It shows at full colour at once and does not fade in.
- With a touch screen the hit area is exactly 44 px. Two buttons 8 px apart then share only the gap, so a tap on one button never reaches the other.
- Loading does not use `disabled`, so the button keeps focus. It sets `aria-busy` and `aria-disabled`, and the label stays in the accessible name.
- The types require an `aria-label` for an icon-only button.
- Icons inside the button are hidden from screen readers. The label names the action.
- Icons use the `strong` weight, a 2 px stroke, to match the 500 weight label. A side that holds an icon has 12 px padding in place of 14 px, so the icon and the label look evenly inset.

```tsx
import { Button } from "@/components/primitives/button";

<div className="flex gap-2">
  <Button variant="ghost">Skip for now</Button>
  <Button variant="primary" iconEnd="arrow-right" loading={isSaving} onClick={save}>
    Connect channel
  </Button>
</div>

<Button size="sm" iconOnly="copy" aria-label="Copy link" />
```

### ProgressIndicator

Path: `src/components/onboarding/progress-indicator.tsx`

Purpose: shows how far the user is through a fixed set of steps, as a 4 px bar with the count on the right.

Not for: an upload or a wait with no known end. Use Spinner, or Button with `loading`.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `value` | `number` | required | Steps done, not the step the user is on. On the first step it is `0`. It is kept between 0 and `max`. |
| `max` | `number` | required | Steps in total. |
| `aria-label` | `string` | required | Names the progress for screen readers, such as "Setup progress". |
| `label` | `string` | `"{value} of {max}"` | The visible text right of the bar, built from `value` and `max`, such as "1 of 4". The product says "done", so pass `label="0 of 3 done"`, as Home does. Never "Step 1 of 3". While `indeterminate`, it defaults to "Loading". |
| `variant` | `"bar" \| "steps"` | `"bar"` | `steps` draws one segment per step with a 4 px gap. Use it for short sets where each step counts. |
| `tone` | `"default" \| "success"` | `"success"` when `value` equals `max`, else `"default"` | `default` fills blue. `success` fills green. |
| `indeterminate` | `boolean` | `false` | The amount left is not known yet. The fill pulses. |
| `className` | `string` | none | Placement only. Give the parent a width. The bar fills it. |

States:

| State | How to get it | Story |
| --- | --- | --- |
| Empty | `value={0}` | `Empty` |
| Partial | `value` below `max` | `Default`, `Partial` |
| Completed | `value` equals `max` | `Completed`, `StepsCompleted` |
| Steps | `variant="steps"` | `Steps` |
| Loading | `indeterminate` | `Indeterminate` |
| Custom label | `label` | `CustomLabel` |
| Hover, focus, disabled | n/a. It is not a control. | |
| Both themes | `data-theme` on a wrapper | `Themes` |

Accessibility:

- It has `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext`. The value text is the visible label.
- The types require an `aria-label`, so the bar always has a name.
- While `indeterminate`, it leaves out `aria-valuenow`, so screen readers do not read a wrong number.
- The fill grows with a 200 ms transform. With reduced motion, it jumps and the indeterminate fill does not pulse.
- The count uses tabular numbers, so the label keeps its width as it changes.
- The visible count says the same as the bar, so the bar is not the only signal.
- In forced colours mode the track shows as an outline and the fill as a solid line, because the browser removes background colours.
- The indeterminate pulse is a loading signal and stops when the work ends, so it needs no pause control.
- A progress bar is not read again when its value changes. ChecklistItem announces each step that changes.

```tsx
import { ProgressIndicator } from "@/components/onboarding/progress-indicator";

<div className="w-60">
  <ProgressIndicator value={1} max={4} aria-label="Setup progress" />
</div>
```

### ChecklistItem

Path: `src/components/onboarding/checklist-item.tsx`

Purpose: one step in an onboarding checklist. The header shows a status mark, the title and the status. When open, the step shows its body and actions.

The header has two rows. The first row holds the status mark, the title, the status word and the chevron. The second row holds the description and the error message. It starts under the title and ends at the chevron column, so long text keeps a wide line.

Two layouts. `card`, the default, is respond.io's accordion: each step is a bordered row that opens and closes. Use it on Home. `compact` is a side-guide row, as in Shopify's and Intercom's setup guides: steps sit in one `ChecklistGroup`, joined by a thin line. The current step (in progress or error) shows its body and actions inline. `tag` (compact only) adds one muted word after the title. The Inbox guide does not use it: its uncounted Lifecycle tip is marked by the info icon alone. A done step is short: its tick and full title, then the evidence (`description`) on one muted caption line under it, never cut. Done rows sit 10 px apart. A step to do shows a muted title only. With `onOpen`, one chevron at the end of the title row opens and closes the item in the same place. Use it in narrow panels, such as the Inbox guide. In the card layout every closed row has the same fill, border and height. A step to do has a muted title, and hover adds the same subtle tint (`bg-tint` at 50%) to every row.

Not for: a list of choices, such as channels to connect. Not for a message about the page. Use StatusBanner.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `title` | `string` | required | The step as a short instruction: "Connect a channel". |
| `status` | `"todo" \| "in-progress" \| "completed" \| "error" \| "locked"` | `"todo"` | Sets the mark and the status word. Each status has its own mark shape, so colour is never the only signal. As in respond.io, a step to do shows an outlined `tick-circle` and a done step a bold green `tick-circle`. In progress shows `circle-dashed`, error a bold `close-circle` and locked a `lock`. |
| `description` | `string` | none | One line under the title, visible when closed. Required with `locked`, to say why the step is locked. |
| `errorMessage` | `string` | none | Required with `error`. Say what went wrong and what to do next. |
| `optional` | `boolean` | `false` | Shows an "Optional" badge next to the title. |
| `tag` | `string` | none | Compact only. One muted word after the title, as a neutral Badge, for a step that is not counted, such as "Tip". |
| `kind` | `"step" \| "tip"` | `"step"` | Compact only. `tip` shows the info-circle mark in the secondary colour until it is done. A tip never carries the current mark. |
| `onOpen` | `() => void` | none | Compact only. Shows one chevron button at the end of the title row. It opens a folded item and closes an open one, in the same place: it points up while the body is open. Use it so only one item is open at a time, and to reopen a done tip. |
| `bodyOpen` | `boolean` | from status | Compact only. Forces the body open whatever the status, such as a done tip reopened for its video. |
| `aside` | `string` | none | Compact only. A short value, such as a time, at the end of a done step's title row. Longer evidence goes in `description`. |
| `hint` | `string` | none | Card layout, from 768 px: one muted caption after the title while the row is closed, such as "Next, after your reply". For the step right after the current one, so a closed row does not look empty. |
| `expanded` | `boolean` | none | Controlled open state. Pass `onExpandedChange` with it. |
| `defaultExpanded` | `boolean` | `false` | Uncontrolled start state. Not allowed with `expanded`. |
| `onExpandedChange` | `(expanded: boolean) => void` | none | Called with the new open state. |
| `action` | `{ label: string; onClick: () => void; loading?: boolean }` | none | The primary button in the open step. One per step. |
| `secondaryAction` | same shape | none | A secondary button next to the primary one. |
| `children` | `ReactNode` | none | The body of the open step. |
| `media` | `ReactNode` | none | A picture on the right of the open step, 256 px wide, as respond.io's rows put an illustration or a video there. Shows from 768 px only, so the body must make sense without it. |
| `layout` | `"card" \| "compact"` | `"card"` | `compact` is not expandable, so `expanded`, `defaultExpanded`, `onExpandedChange` and `media` do nothing. Put compact items in a `ChecklistGroup`. |
| `className` | `string` | none | Placement only. |

`ChecklistGroup`, from the same file, holds compact steps: one bordered box with one ordered list. It wraps each child in a list item and draws the line between the marks: green after a done step, `border-subtle` after the others. Props: `children`, `aria-label` and `className` (placement only).

States:

| State | How to get it | Story |
| --- | --- | --- |
| Default, to do | no props | `Default` |
| With media | `media` | `WithMedia` |
| Hover | pointer over the header | `Hover` |
| Focus visible | reach the header with the keyboard | `FocusVisible`, `KeyboardToggle` |
| Expanded | `defaultExpanded` or `expanded` | `Expanded`, `Controlled` |
| In progress | `status="in-progress"` | `InProgress` |
| Action loading | `action.loading` | `ActionLoading` |
| Two actions | `action` and `secondaryAction` | `WithSecondaryAction` |
| Completed | `status="completed"` | `Completed` |
| Error | `status="error"` and `errorMessage` | `Error` |
| Disabled, locked | `status="locked"` and `description` | `Locked` |
| Optional | `optional` | `Optional` |
| Full checklist | four items under a ProgressIndicator | `Checklist` |
| Both themes | `data-theme` on a wrapper | `Themes` |
| Compact, each status | `layout="compact"` in a `ChecklistGroup` | `CompactTodo`, `CompactInProgress`, `CompactWithAction`, `CompactCompleted`, `CompactError`, `CompactLocked` |
| Compact checklist | three compact steps | `CompactChecklist`, `CompactThemes` |

Accessibility:

- The header is a native `<button>` with `aria-expanded` and `aria-controls`. Enter and Space open and close it.
- The accessible name is the title, the badge and the status word, such as "Connect a channel Completed". The status word is visible for every status but `todo`. For `todo`, "Not started" is for screen readers only.
- The description and the error message are the button's description, through `aria-describedby`.
- A locked step uses native `disabled`. It cannot open, and its description says why.
- A closed body is `inert`, so Tab skips its buttons and screen readers do not read it.
- The focus ring uses `--color-border-focus` and shows only for keyboard focus.
- Each item has a polite live region, empty when it mounts. When `status` changes, it reads the title and the new status, such as "Get your first message: Failed.", and the error message for `error`. Do not announce step changes again from the screen.
- On hover, the description and the status word turn `text-primary`. `text-secondary` is below 4.5:1 on the hover fill.
- The body opens in 200 ms and closes in 150 ms. The chevron turns 180 degrees. With reduced motion, both change at once.
- Compact: there is no button, because nothing toggles. The title is text, with the status word for screen readers only, such as "Reply to your first customer, In progress". The line between marks is decorative and hidden. The live region works as in `card`.

```tsx
import { ChecklistItem } from "@/components/onboarding/checklist-item";
import { ProgressIndicator } from "@/components/onboarding/progress-indicator";

<div className="flex flex-col gap-3">
  <div className="flex justify-end">
    <div className="w-60">
      <ProgressIndicator value={1} max={4} aria-label="Setup progress" />
    </div>
  </div>
  <ChecklistItem title="Connect a channel" status="completed" />
  <ChecklistItem
    title="Get your first message"
    status="in-progress"
    defaultExpanded
    action={{ label: "Send a test message", onClick: sendTest }}
  >
    Send a test message from your phone to the channel you connected. It shows up in your Inbox.
  </ChecklistItem>
  <ChecklistItem title="Reply to it" />
  <ChecklistItem title="Let an AI Agent answer" optional description="Takes about 2 minutes. Ticks when the agent is live." />
</div>
```

```tsx
import { ChecklistGroup, ChecklistItem } from "@/components/onboarding/checklist-item";

<ChecklistGroup aria-label="Setup steps">
  <ChecklistItem layout="compact" title="Connect your first channel" status="completed" description="Website Chat works. 10:42" />
  <ChecklistItem layout="compact" title="Reply to your first customer" status="in-progress">
    Type below and press Enter.
  </ChecklistItem>
  <ChecklistItem layout="compact" title="Put the chat on nilewood.com" />
</ChecklistGroup>
```

### StatusBanner

Path: `src/components/onboarding/status-banner.tsx`

Purpose: a short message about the current page or step, with an optional action.

Not for: a message that must stop the user. Use a dialog. Not for an error on one form field. Show it under the field. Not for a box that holds cards, fields or other controls.

StatusBanner takes text, not children. It shows a `title`, an optional `description` and up to two actions. To ask a question with cards, put the cards in the page and keep the banner mounted under them for the answer, then change its `title` when the user picks.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `tone` | `"info" \| "success" \| "warning" \| "danger"` | `"info"` | Each tone has its own icon and background. |
| `layout` | `"inline" \| "page"` | `"inline"` | `inline` is a rounded block inside content. `page` is the full-width bar at the top of the app, 52 px tall. |
| `title` | `string` | required | One short sentence that names the cause. The types require it, so a banner is never blank. |
| `description` | `string` | none | More detail. Inline, it sits under the title. In the page layout, it follows the title. |
| `action` | `{ label: string; onClick: () => void }` | none | The main action. `primary` in the page layout. `secondary` inline, because the page has its own `primary`. |
| `secondaryAction` | `{ label: string; onClick: () => void }` | none | A second action, one step quieter than `action`: `secondary` in the page layout, `ghost` inline. It sits before the main action. |
| `onDismiss` | `() => void` | none | Shows a close button. The parent removes the banner. Only `info` and `success` take it. Warning and danger stay until the problem is fixed, and the types block `onDismiss` on them. |
| `loading` | `boolean` | `false` | Shows a spinner in place of the tone icon, for work that is running. |
| `className` | `string` | none | Placement only. |

States:

| State | How to get it | Story |
| --- | --- | --- |
| Info | no props | `Default` |
| Success | `tone="success"` | `Success` |
| Warning | `tone="warning"` | `Warning` |
| Error | `tone="danger"` | `Danger` |
| Loading | `loading` | `Loading` |
| With action | `action`, `secondaryAction` | `WithAction` |
| Dismissible | `onDismiss`, info and success only | `Dismissible` |
| Title only | no `description` | `TitleOnly` |
| Page bar | `layout="page"` | `PageLayout` |
| Both themes | `data-theme` on a wrapper | `Themes` |

Hover and focus live on the buttons. Disabled does not apply.

Accessibility:

- The live region is the message only: the title and the description. Info, success and warning use `role="status"`. Screen readers read them when they are free. Danger uses `role="alert"`. Screen readers read it right away. Button labels are outside the region, so they are not read with the message.
- A hidden word before the title gives the tone in words: "Information", "Success", "Warning" or "Error". Screen readers read "Error: WhatsApp did not connect".
- Screen readers read a live region only when its text changes. Render the banner with the page, or keep it mounted and change its `title`. A banner that mounts later with its text may not be read.
- Status is never colour alone. Each tone has its own bold Iconsax mark: info `info-circle`, success `tick-circle`, warning `warning-2` and danger `close-circle`. Write a title that names the problem, so the words carry the meaning too.
- The tone icon and the spinner are hidden from screen readers. The title names the message.
- The close button is an icon-only ghost `Button` with `aria-label="Dismiss"`. Its description is the title, so two banners on one page are told apart.
- The title uses `text-strong` and the description `text-primary`. `text-secondary` is below 4.5:1 on the tone backgrounds.

```tsx
import { StatusBanner } from "@/components/onboarding/status-banner";

<StatusBanner
  tone="danger"
  title="WhatsApp did not connect"
  description="The code from Meta has expired. Request a new code and try again."
  action={{ label: "Request a new code", onClick: requestCode }}
/>

<StatusBanner
  layout="page"
  title="Your trial ends in 7 days, on 21 December"
  action={{ label: "Upgrade now", onClick: upgrade }}
  secondaryAction={{ label: "Onboarding checklist", onClick: openChecklist }}
/>
```

### EmptyState

Path: `src/components/onboarding/empty-state.tsx`

Purpose: what a page or panel shows when it has no content yet, and the next step to fill it.

Not for: an error. Use `StatusBanner` with `tone="danger"`. Not for a page that is still loading.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `icon` | `IconName` | required | A plain picture of what fills the space, such as `inbox`. |
| `title` | `string` | required | Say what is empty: "No messages yet". |
| `description` | `string` | required | Say why it is empty and what fills it. |
| `primaryAction` | `{ label: string; onClick: () => void; loading?: boolean }` | none | The next step. A `primary` button. |
| `secondaryAction` | same shape | none | Another way forward. A `secondary` button after the primary one. |
| `size` | `"page" \| "panel"` | `"page"` | `page` fills the main area of a page, with a 20 px title and 32 px buttons. `panel` sits in a column or card, with a 16 px title and 28 px buttons. |
| `className` | `string` | none | Placement only. |

States:

| State | How to get it | Story |
| --- | --- | --- |
| Default | `primaryAction` and `secondaryAction` | `Default` |
| One action | `primaryAction` only | `OneAction` |
| No action | no actions | `NoActions` |
| Action loading | `loading: true` on an action | `ActionLoading` |
| Panel | `size="panel"` | `Panel` |
| Both themes | `data-theme` on a wrapper | `Themes` |

Hover and focus live on the buttons. Disabled and completed do not apply.

Accessibility:

- The title is an `h2` in the `page` size and an `h3` in the `panel` size.
- The icon is hidden from screen readers. The title says what is empty.
- Actions are `Button`s, so loading keeps focus and sets `aria-busy`.

```tsx
import { EmptyState } from "@/components/onboarding/empty-state";

<EmptyState
  icon="inbox"
  title="No messages yet"
  description="Your channel is live. Send a test message from your phone to see how a chat arrives."
  primaryAction={{ label: "Send a test message", onClick: sendTest, loading: isSending }}
  secondaryAction={{ label: "View channel", onClick: openChannel }}
/>
```

### SetupCard

Path: `src/components/onboarding/setup-card.tsx`

Purpose: a card in the style of respond.io's channel catalog. Use it for one channel in a "Pick your first channel" grid, or for one live setup task, such as "Send yourself a test message", whose status changes while the user waits. It can also be one answer in a set of choices, with `selected`.

The card follows respond.io's catalog card. The title and the description sit on the left and a 48 px logo sits top-right. A divider then separates the footer, which holds the actions on the right, as 32 px buttons (`size="md"`, padding 0 14 px), the size of respond.io's step and catalog actions. On a choice card the "Selected" line keeps its place and cross-fades in, so the footer never reflows. A tag, such as "Popular", sits on the top edge, half outside the card. A channel card has a soft wash of the channel's brand colour from the top-right corner. Footers sit at the bottom, so cards in one grid row line up.

Not for: a step in a sequence. Use ChecklistItem. Not for a message about the page. Use StatusBanner. Not for a page with nothing in it. Use EmptyState.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `title` | `string` | required | The channel or the task: "Website Chat". |
| `mark` | `{ channel: ChannelName } \| { icon: IconName }` | required | `channel` shows the channel's logo with ChannelMark and sets the brand wash. `icon` shows a task icon on a round tile, with no wash. |
| `description` | `string` | none | One or two lines on what it does, in the catalog's words. |
| `variant` | `"default" \| "recommended" \| "locked"` | `"default"` | `recommended` is the channel the setup answers point to: a blue border, a "Recommended for you" tag and a reason. `locked` is a channel the plan does not include. |
| `tag` | `"popular" \| "beta" \| "new"` | none | A catalog tag on the top edge. Only on `default`. |
| `highlighted` | `boolean` | none | Points the user at this card, for example after a link such as `/channels?connect=messenger`. Shows the focus border only: no tick, no "Selected" and no `aria-pressed`, because it is not a choice. Only on `default`. |
| `selected` | `boolean` | none | Makes the card one answer in a set of choices. `true` shows the selected border and a tick with "Selected". The card's action gets `aria-pressed`. Only on `default`. Leave it out on a card that is not a choice. See [SetupCard as a choice](#setupcard-as-a-choice). |
| `reason` | `string` | none | Required with `recommended`, and only there. Names the answer behind the pick: "You said customers message you on your website." |
| `plan` | `string` | none | Required with `locked`, and only there. The plan tag: "Advanced plan". |
| `status` | `"idle" \| "waiting" \| "received" \| "problem"` | `"idle"` | The live status of a task. `idle` shows no status area. Not allowed with `locked`. |
| `statusText` | `string` | none | Required for every status but `idle`. One short line: "Waiting for your message…". On `received` the card puts a bold "Verified." before it, so pass the rest: "Your test message arrived." |
| `statusDetail` | `string` | none | A second line with the reason and what happens next. Only on `waiting` and `problem`. |
| `evidence` | `{ text: string; meta: string; transitionName?: string }` | none | Required with `status="received"`, and only there. The user's own message as it arrived: `text` is the message, `meta` is the time and the channel, "10:42, Website Chat". `transitionName` gives the bubble a view transition name, so it morphs into the bubble with the same name on the next screen. |
| `primaryAction` | `{ label: string; onClick: () => void; loading?: boolean }` | none | A small `primary` button, at the far right of the footer. One per screen. Not allowed with `locked`. A `recommended` card takes `primaryAction`, or `secondaryAction` while another part of the screen holds the one primary. The types require one of the two. |
| `secondaryAction` | same shape | none | A small `secondary` button. In a grid, every other card puts "Connect" here. On a locked card it is the only action: "See plans". |
| `children` | `ReactNode` | none | The body under the description. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | The title's heading level. Use `3` under a page `h2`. |
| `className` | `string` | none | Placement only. In a grid, give the card `w-full` inside a flex cell, so cards in a row have one height. |

Tags:

| Tag | Look |
| --- | --- |
| `popular` | Green: `bg-success-bg`, `text-tag-success`, with the `award` icon. |
| `beta` | Blue: `bg-info-bg`, `text-tag-info`. |
| `new` | Orange: `bg-warning-bg`, `text-tag-warning`. |
| Recommended for you | Blue, set by `variant="recommended"`. |
| Plan | Grey with a lock, set by `variant="locked"` and `plan`. |

Tags are 20 px tall, 12 px semibold, with a 4 px radius. The `tag-*` text roles are one step darker in light, so each passes 4.5:1 on its fill in both themes. Leave room for the tag above the first row of a grid, and use a row gap of at least 24 px.

States:

| State | How to get it | Story |
| --- | --- | --- |
| Default | `mark`, `title`, `description` and a `secondaryAction` | `Default` |
| With a tag | `tag="popular"` | `WithTag` |
| Recommended | `variant="recommended"`, `reason` and `primaryAction` | `Recommended` |
| Selected | `selected`, on one card in a set of choices | `Selected` |
| Highlighted | `highlighted`, on the card a link pointed to | `Highlighted` |
| Recommended, primary held elsewhere | `variant="recommended"` with `secondaryAction` | `RecommendedSecondary` |
| Locked, disabled | `variant="locked"`, `plan` and a `secondaryAction` | `Locked` |
| Waiting | `status="waiting"` and `statusText` | `Waiting` |
| Received, completed | `status="received"`, `statusText` and `evidence` | `Received` |
| Problem, error | `status="problem"`, `statusText` and `statusDetail` | `Problem` |
| Action loading | `loading: true` on an action | `Loading` |
| Hover | pointer over a button. The card itself does not change, because it is not clickable. | `Hover` |
| Focus visible | reach a button with the keyboard | `FocusVisible` |
| Channel grid | 16 channels, 1 to 4 columns by width | `ChannelGrid` |
| Live task | waiting, then received | `TestMessage` |
| All states | every variant, tag and status, and a selected choice | `AllStates` |
| Both themes | `data-theme` on a wrapper | `Themes` |

Received: this is the moment the setup works, so it shows proof, not only a tick. A green `check-circle`, a bold "Verified." and the status text sit on one line. Under it, the user's own message appears in the Inbox's incoming bubble (`bg-raised`, `text-reading`), with the time and the channel in `text-caption text-muted`. The bubble enters once: opacity and an 8 px rise over 300 ms, ease-out. With reduced motion it only fades.

Tags in the catalog, as respond.io showed them on 14 Dec 2026: "Popular" on WhatsApp Business Platform (API) and Facebook Messenger, "Beta" on TikTok, "New" on Microsoft 365 and Outlook.

#### SetupCard as a choice

A SetupCard can be one answer to a question when each answer needs its own action and a body, such as steps. For a question with one answer to pick, then one Continue, use ChoiceGroup with `layout="rows"`: native radios, one tab stop, and a tag for the recommended answer. "Where is this number now?" on `/channels/whatsapp` works that way. It moved off SetupCards because 4 equal action buttons, "Recommended." hidden in a description and a pick that still needed Continue were hard to read.

- Give every card in the set `selected`: `true` on the picked card, `false` on the others. Give each card one action, a `secondaryAction` that says what the pick does: "Keep the app", "Use a new number".
- The picked card shows the selected border, `border-border-focus`, and a bold `tick-circle` with the word "Selected" in the footer. The tick and the word mean the border is never the only signal.
- To recommend one answer, keep every card `default`. Put the recommended card first and start its description with "Recommended.", then say why: "Recommended. You keep your number and your chats." Do not use `variant="recommended"`. It needs the screen's one primary button, and the answers must stay equal.
- Keep a StatusBanner mounted under the cards and change its `title` when the user picks, so a screen reader hears what happens next.

Accessibility of the choice: the card's action is a toggle button with `aria-pressed`. A screen reader says "Keep the app, toggle button, pressed, In the WhatsApp Business app". The visible "Selected" is hidden from screen readers, because `aria-pressed` says it. A radio group was the other option. It would need one tab stop for the whole set, arrow keys between cards and a radio role on a button inside a card with a heading and text. That pattern is hard to get right and does not match the card's layout. Each card keeps its one button in the tab order, and the pressed state is read on it. If the answers fit in one line each, ChoiceGroup gives native radios.

```tsx
<ul className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 md:grid-cols-2">
  {ROUTES.map((option) => (
    <li key={option.route} className="flex">
      <SetupCard
        headingLevel={4}
        mark={option.mark}
        title={option.title}
        description={option.description}
        selected={route === option.route}
        secondaryAction={{ label: option.action, onClick: () => setRoute(option.route) }}
        className="w-full"
      />
    </li>
  ))}
</ul>
```

Rules:

- One primary button per screen. In a channel grid, the recommended card has `primaryAction`. Every other card has `secondaryAction` "Connect".
- Not a `primaryAction` on a locked card, use `secondaryAction` "See plans". The types block it.
- Not "Connected" or "Successfully connected" when a channel is set up, use a task card with `status="waiting"` until the first message arrives.
- Not a status word for `problem` such as "Error", use words that say why and what happens next: "We review some new accounts before messages can arrive. This can take a while. We will email you when it is done."

Brand wash: the card sets `--wash` to the channel's `--rio-wash-*` value, and the `channel-wash` utility in `src/tokens/tokens.css` draws `linear-gradient(225deg, wash 18%, transparent 60%)`. The values are each brand colour at 8%, as respond.io's catalog shows them, and the same tint sits on the dark and the light canvas.

Accessibility:

- The buttons are the only controls. The card is not a link or a button, so nothing interactive is nested.
- The title is a heading, an `h3` by default, so screen reader users can jump from card to card. The tag follows the heading in the DOM, so the title is read first.
- The logo is decorative, because the title names the channel.
- Each button's name is its label, then the card title: "Connect Website Chat", not sixteen bare "Connect" buttons. The label comes first, so voice control finds the button by the word on it.
- The status area is a `role="status"` region. It is always rendered, empty while `idle`, so a change from waiting to received or problem is announced. Do not announce it again from the screen. On `received` the region holds only "Verified." and the status text, so a screen reader says "Verified. Your test message arrived." The bubble sits after the region, as a `figure` with the message in a `blockquote` and the time and channel as its caption.
- Each status has its own mark: a spinner for waiting, `check-circle` with the word "Verified." for received and `alert-triangle` for problem. The words say the same, so colour is never the only signal. A hidden "Problem:" goes before a problem's text.
- The recommended border is backed by the "Recommended for you" tag and the reason, and the locked state by the plan tag with a lock and the missing main action.
- The status box uses `bg-raised` with `text-primary` and `text-secondary`, which pass 4.5:1 in both themes. The tone colour sits only on the icon.

```tsx
import { SetupCard } from "@/components/onboarding/setup-card";

<ul className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 sm:grid-cols-2 lg:grid-cols-3">
  <li className="flex">
    <SetupCard
      variant="recommended"
      mark={{ channel: "website-chat" }}
      title="Website Chat"
      description="Add a chat widget to your website and reply to visitors from the Inbox."
      reason="You said customers message you on your website."
      primaryAction={{ label: "Connect", onClick: connectWebsiteChat }}
      className="w-full"
    />
  </li>
  <li className="flex">
    <SetupCard
      mark={{ channel: "whatsapp-cloud" }}
      title="WhatsApp Business Platform (API)"
      description="Use the official WhatsApp API to message customers at scale."
      tag="popular"
      secondaryAction={{ label: "Connect", onClick: connectWhatsApp }}
      className="w-full"
    />
  </li>
  <li className="flex">
    <SetupCard
      variant="locked"
      mark={{ channel: "custom-channel" }}
      title="Custom Channel"
      description="Connect any messaging platform through our API."
      plan="Advanced plan"
      secondaryAction={{ label: "See plans", onClick: openPlans }}
      className="w-full"
    />
  </li>
</ul>

<SetupCard
  mark={{ icon: "send" }}
  title="Send yourself a test message"
  description="Check that your Website Chat works before a customer writes."
  status="received"
  statusText="Your test message arrived."
  evidence={{ text: "Hi, do you deliver to Nasr City?", meta: "10:42, Website Chat" }}
  primaryAction={{ label: "Open the chat", onClick: openChat }}
>
  Open the test page on your phone and send any message. It arrives in your Inbox as a test contact.
</SetupCard>
```

### TextField

Path: `src/components/primitives/text-field.tsx`

Purpose: a text input with a visible label, a hint on why we ask, an error that says how to fix it, and an optional prefix such as `https://` or a leading icon.

A search field above a list or a catalog is a TextField with `type="search"`, `icon="search-normal"` and a visible label, such as "Search channels". In a toolbar, as in respond.io's catalog, add `hideLabel`: the label is then for screen readers only, and the search icon shows what the field is for.

Not for: picking from a fixed list. Use ChoiceGroup. A toolbar search uses `hideLabel` with `icon="search-normal"`. No other field hides its label.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `label` | `string` | required | Always visible above the field. A placeholder is never the label. |
| `value` | `string` | required | The field is always controlled. |
| `onChange` | `(value: string) => void` | required | Gets the new text, not the event. |
| `hint` | `ReactNode` | none | One line on why we ask: "We use this to name your workspace." |
| `error` | `string` | none | What is wrong and the fix. Sets `aria-invalid` and a danger border. The hint stays. |
| `optional` | `boolean` | `false` | Shows "Optional" after the label. |
| `required` | `boolean` | `false` | Shows a red asterisk after the label, as respond.io marks required fields, and sets the native `required`. The asterisk is hidden from screen readers, which hear "required" from the input. |
| `prefix` | `string` | none | Fixed text inside the box, before the input. It is not part of `value`. Not with `icon`. |
| `icon` | `IconName` | none | A decorative icon at the start of the box, such as `search-normal`. It is hidden from screen readers, because the label names the field. Not with `prefix`. The types allow one of the two. |
| `hideLabel` | `true` | none | Hides the label visually and keeps it for screen readers. The types allow it only with `icon="search-normal"`, for a search field in a toolbar. |
| `type` | `"text" \| "email" \| "url" \| "tel" \| "search"` | `"text"` | `url` and `email` turn spell check off. |
| `disabled` | `boolean` | `false` | The field cannot be changed. |
| `ref` | `Ref<HTMLInputElement>` | none | Reaches the input, to focus it after a failed submit. |
| `className` | `string` | none | Placement only. |

Every other input prop, such as `id`, `name`, `placeholder`, `autoComplete` and `inputMode`, passes to the input.

States:

| State | How to get it | Story |
| --- | --- | --- |
| Default | no props | `Default` |
| Filled | `value` | `Filled` |
| Hover | pointer over the box. The border turns to the primary text colour. | `Hover` |
| Focus visible | click or tab into it. Blue border and a 2 px ring 2 px outside the box. | `FocusVisible` |
| Disabled | `disabled` | `Disabled` |
| Error | `error` | `Error` |
| Optional | `optional` | `Optional` |
| Required | `required` | `Required` |
| With prefix | `prefix` | `WithPrefix` |
| With icon | `icon` | `WithIcon` |
| Hidden label | `hideLabel` with `icon="search-normal"` | `HiddenLabel` |
| Both themes | `data-theme` on a wrapper | `Themes` |

Accessibility:

- A native `<label>` names the input. The hint, then the error, describe it through `aria-describedby`. With a prefix, the prefix is read first.
- The box is 36 px tall, like a large Button. Text is 14 px with a mouse and 16 px on touch screens, so iOS does not zoom the page on focus.
- The border uses `border-strong`, which passes 3:1 on every surface. respond.io's own 16% border does not, so this is a deliberate change.
- The error line has an icon and words, so colour is never the only signal.

```tsx
import { TextField } from "@/components/primitives/text-field";

<TextField
  ref={nameInput}
  id="business-name"
  label="Business name"
  value={name}
  onChange={setName}
  hint="We use this to name your workspace and your chat window."
  error={nameError}
  autoComplete="organization"
/>

<TextField id="website" label="Website" optional prefix="https://" type="url" value={site} onChange={setSite} />

<div className="w-full sm:w-80">
  <TextField id="channel-search" type="search" icon="search-normal" label="Search channels" value={query} onChange={setQuery} />
</div>
```

### ChoiceGroup

Path: `src/components/primitives/choice-group.tsx`

Purpose: a short set of choices, with a native checkbox or radio in each, inside a fieldset with a legend. Drawn as respond.io's plain list by default, as tiles, or as chips.

Not for: more than about 6 options. Use a select. Not for an on and off setting that saves at once. Use a switch.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `type` | `"checkbox" \| "radio"` | required | `checkbox`: pick any. `radio`: pick one. |
| `value` | `T[]` for checkbox, `T \| null` for radio | required | The picked options. Leave a radio `null` when no answer is a safe default. |
| `onChange` | `(value: T[]) => void` for checkbox, `(value: T) => void` for radio | required | Gets the new list or the new option. |
| `legend` | `string` | required | The question. Screen readers read it before each option. |
| `options` | `{ value: T; label: string; description?: string; disabled?: boolean; media?: ReactNode; tag?: string }[]` | required | In the order they show. `media` is a picture before the label, such as a decorative ChannelMark: `size="sm"` in chips, `size="md"` in rows. `tag` is one or two words after the label, such as "Recommended", drawn as an info Badge. It is part of the label, so a screen reader reads it with the option. Tag one option at most. |
| `instruction` | `string` | none | A short line after the legend: "Pick all that apply". |
| `hint` | `ReactNode` | none | One line under the tiles on why we ask. |
| `error` | `string` | none | What is wrong and the fix. Unpicked tiles get a danger border. |
| `disabled` | `boolean` | `false` | Turns off every option. |
| `legendHeading` | `1 \| 2` | none | Draws the legend as the page heading at this level, for a step whose only question is this group. No second title above it. |
| `required` | `boolean` | `false` | A red asterisk after the legend. Radios also get the native `required`. |
| `layout` | `"list" \| "tiles" \| "chips" \| "rows"` | `"list"` | `list`: respond.io's setup look, a plain vertical list with no border or fill. Rows are 32 px with a mouse and 44 px on touch screens. `tiles`: each option in a bordered tile, in columns. `chips`: a wrapping row of compact bordered chips sized to their labels, 36 px and 44 px on touch, for short labels people scan, such as channels or ranges. The native input is visually hidden but focusable. A picked chip shows a 2 px focus-blue ring (the 1 px border plus a 1 px inset box-shadow ring) and the info tint, with no tick, so its width never changes and the row never moves. A radio group in chips works as a segmented row. `rows`: one column of large bordered rows, at least 64 px, 16 px padding, the radio and a 32 px picture before a semibold title and a full line of text. For the one question of a focused screen, such as "Where is this number now?". A picked row gets the blue border and the selected fill, and its description turns to `text-primary` to keep 4.5:1 on that fill. |
| `size` | `"md" \| "sm"` | `"md"` | Chips only. `sm`: 28 px chips (44 px on touch), 8 px side padding, caption text, a 6 px gap and 14 px media, with a tag one size down. For a narrow panel, such as the Inbox guide's Lifecycle tip. Story `ChipsSmall`. |
| `columns` | `1 \| 2 \| 4` | `2` for checkbox, `4` for radio | Tiles only. Columns from 640 px. Below that, checkboxes stack and radios use 2 columns. |
| `id` | `string` | generated | The fieldset id and the input `name`. Use it as a link target: `/setup#team-size`. |
| `ref` | `Ref<HTMLFieldSetElement>` | none | Reaches the fieldset, to focus its first input. |
| `className` | `string` | none | Placement only. |

States:

| State | How to get it | Story |
| --- | --- | --- |
| Default, list | nothing picked | `Default`, `Radio` |
| Checked | `value` holds the option | `Checked`, `RadioChecked` |
| Required | `required` | `Required` |
| Legend as heading | `legendHeading` | `LegendHeading` |
| Tiles | `layout="tiles"` | `Tiles`, `TilesChecked` |
| Rows with a tag | `layout="rows"`, `media` and `tag` | `Rows`, `RowsError` |
| Chips with logos | `layout="chips"` and `media` | `Chips` |
| Segmented radio | `type="radio"` and `layout="chips"` | `ChipsRadio` |
| Hover | pointer over a tile | `Hover` |
| Focus visible | tab into the group. The ring goes around the whole tile. | `FocusVisible` |
| Disabled | `disabled`, or `disabled` on one option | `Disabled`, `DisabledOption` |
| Error | `error` | `Error` |
| Both themes | `data-theme` on a wrapper | `Themes` |

Accessibility:

- Native inputs in a `<fieldset>` with a `<legend>`, so Tab, arrow keys and Space work with no extra code.
- The whole row or tile is the label, so all of it takes the click. List rows are 32 px tall with a mouse and 44 px on touch screens. Tiles are 40 px and 44 px, chips 36 px and 44 px. Chips press to 0.96 and release in 150 ms, and the ring and tint change in 150 ms. A picked chip has a 2 px ring against the 1 px resting border, so colour is never the only signal.
- A picked option shows a tick or a dot. A picked tile also gets the selected fill and a blue border, so colour is never the only signal.
- The box and circle are drawn from tokens. In forced colours mode they go back to the system control.
- The hint and the error describe the fieldset.

```tsx
import { ChoiceGroup } from "@/components/primitives/choice-group";

<ChoiceGroup
  type="checkbox"
  id="customer-places"
  legend="Where do your customers message you today?"
  instruction="Pick all that apply"
  options={PLACES}
  value={places}
  onChange={setPlaces}
/>

<ChoiceGroup type="radio" id="team-size" legend="How many people work at your organization?" required options={TEAMS} value={team} onChange={setTeam} error={teamError} />

<ChoiceGroup type="checkbox" layout="tiles" legend="Plans" options={PLANS} value={plans} onChange={setPlans} />

<ChoiceGroup
  type="checkbox"
  layout="chips"
  legend="Where do your customers message you today?"
  options={[{ value: "whatsapp", label: "WhatsApp", media: <ChannelMark channel="whatsapp-business" size="sm" decorative /> }]}
  value={places}
  onChange={setPlaces}
/>
```

## Helpers

Helpers are small parts that components use. Screens may use them too.

### Badge

Path: `src/components/primitives/badge.tsx`

Purpose: a short word for the status or kind of a thing, such as Optional or Live. It is 24 px tall with an 8 px radius, never a pill.

Not for: an action. Use Button. Not for a sentence. Use StatusBanner.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger" \| "ai"` | `"neutral"` | Pick it by what the word means. The tone sets the fill and the icon colour. |
| `children` | `string` | required | One or two words. The badge never wraps. |
| `icon` | `IconName` | none | An icon before the word, drawn in the tone colour. |
| `className` | `string` | none | Placement only. |

States: none. It is not a control. The stories are `Default`, one per tone, `WithIcon`, `AllTones` and `Themes`.

Accessibility:

- The word is the content, so screen readers read it. The icon is hidden from them.
- The text is a text token on every tone, so it passes 4.5:1 in both themes. The tone colour sits on the fill and the icon.
- The `neutral` fill is the raised surface. On a raised surface, such as a ChecklistItem, use `info`.

```tsx
import { Badge } from "@/components/primitives/badge";

<Badge tone="info">Optional</Badge>
<Badge tone="success" icon="tick-circle">Live</Badge>
```

### TextLink

Path: `src/components/primitives/text-link.tsx`

Purpose: a link inside a sentence or under a card, such as "Edit answers" or "See all channels". It navigates through `next/link`, so client routing and the base path apply. `PlainLink` has the same look for a page outside the Next.js app, such as the static Storybook.

Not for: an action. Use Button. Not for a link that should look like a button, or a back link. Use Button with `href`.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link goes. |
| `tone` | `"link" \| "quiet"` | `"link"` | `link` is blue and underlined. `quiet` is secondary text, underlined, for a way out that should not compete with the task. |
| `children` | `ReactNode` | required | Words that say where the link goes. Never "click here". |
| `className` | `string` | none | Placement only. |

States: default, hover, focus-visible. The stories are `Default`, `Quiet`, `InSentence`, `Hover`, `FocusVisible`, `Plain` and `Themes`.

Accessibility:

- It is a real link, so it reads as a link and opens with Enter.
- `text-link` passes 4.5:1 on the canvas and surface backgrounds in both themes. In dark, it reaches only 3.9:1 on `bg-raised`, so use `quiet` there.
- The underline is always there, so colour is never the only sign that it is a link.

```tsx
import { TextLink } from "@/components/primitives/text-link";

<TextLink href="/?edit=1">Edit answers</TextLink>
<TextLink href="/channels" tone="quiet">See all channels</TextLink>
```

### Icon

Path: `src/components/primitives/icon.tsx`

Purpose: one icon from the closed set, drawn from Iconsax, the set respond.io's app uses. It wraps `iconsax-reactjs`, which no other file may import.

Not for: a status on its own. Pair a status icon with text, so colour is never the only signal.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `name` | `IconName` | required | See the list below. |
| `variant` | `"linear" \| "bold"` | `"linear"` | `linear` is the outline, the default. `bold` is filled: use it for the active or selected item, as respond.io does, and for marks such as a completed step. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"xs"` | 16, 18, 20, 22 and 24 px. Use `xs` next to 14 px text. Checklist step markers use `lg`. |
| `weight` | `"regular" \| "strong"` | `"regular"` | The stroke of a linear icon. `regular` is Iconsax's own 1.5 on its 24 grid, next to 400 weight text. `strong` draws 2, next to 500 or 600 weight text. The stroke scales with the size, as in respond.io. It does not change bold icons. |
| `label` | `string` | none | Text for screen readers. Leave it out when text next to the icon says the same thing. |
| `className` | `string` | none | A text colour token or placement. The icon draws in `currentColor`. |

Names. Each maps to one Iconsax glyph. Names after the first group are Iconsax names.

- First set, kept so no caller breaks: `check`, `circle`, `circle-dashed`, `loader`, `alert-circle`, `alert-triangle`, `check-circle`, `lock`, `chevron-down`, `chevron-right`, `chevron-left`, `plug`, `message-circle`, `send`, `bot`, `users`, `info`, `x`, `inbox`, `arrow-right`, `external-link`, `copy`.
- Status: `info-circle`, `tick-circle`, `warning-2`, `danger`, `close-circle`. Use them for new work: info `info-circle`, success `tick-circle`, warning `warning-2`, danger `close-circle`.
- App navigation: `book-saved`, `element-2`, `direct-inbox`, `custom-user-square`, `ai-agent`, `custom-broadcast`, `workflow`, `chart-2`, `settings`, `setting-2`, `search`, `search-normal`, `message-question`, `notification-bing`. `ai-agent`, `custom-broadcast` and `workflow` are respond.io's own glyphs, so `icon.tsx` draws them, traced from respond.io's icon font on Iconsax's 24 grid and 1.5 stroke. `custom-user-square` has the same shape as Iconsax UserSquare. `settings` and `search` are respond.io's class names for the gear and the magnifier.
- Resources, as respond.io's Home lists them: `video-circle`, `message-2`, `device-message`, `help-circle`, `book`. Iconsax has no `help-circle`, so `icon.tsx` draws it on the same 24 grid and 1.5 stroke.

The table at the top of `icon.tsx` lists the class name respond.io's live app uses for each place, and the glyph we draw for it.
- People: `people`, `profile-2user`, `user-minus`, `user-tag`, `user-square`, `user-circle-add`.
- Inbox and chat: `sidebar-left`, `sidebar-right`, `call`, `call-calling`, `arrow-down`, `arrow-up`, `arrow-up-right`, `arrow-down-left`, `arrow-left`, `add`, `close`, `more`, `timer`, `clock`, `hierarchy`, `volume-high`, `like`, `award`, `dislike`, `sticker`, `magicpen`, `emoji-happy`, `microphone`, `attach-circle`, `document-text`, `message-text`, `message-programming`.

Use `arrow-left` for every back link, always with a label. See [Common mistakes](#common-mistakes). `chevron-left` is in the set, but it is not a back control, and no screen uses it now. Use `award` for the Popular tag. To add an icon, add it to the map in `icon.tsx` and to this list. Iconsax has no plain X, so `x` and `close` draw its plus turned 45 degrees.

States: none. The `AllIcons` story shows every icon, linear and bold. `Variants` and `Weights` show the two styles and the two strokes.

Accessibility:

- Without `label`, the icon has `aria-hidden` and cannot take focus.
- With `label`, the icon has `role="img"` and the label as its name.

```tsx
import { Icon } from "@/components/primitives/icon";

<Icon name="tick-circle" variant="bold" size="lg" className="text-success" />
<Icon name="direct-inbox" variant={active ? "bold" : "linear"} size="md" />
<Icon name="lock" label="Locked" />
```

### ChannelMark

Path: `src/components/primitives/channel-mark.tsx`

Purpose: a channel's logo, such as WhatsApp or Website Chat. The logos are respond.io's own files, loaded from its CDN with a plain `<img>`, so they match the catalog exactly. Nothing is copied into this repo.

Not for: an action, a status or any other picture. Use Icon.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `channel` | `ChannelName` | required | One of `CHANNEL_NAMES`: `whatsapp-business`, `whatsapp-cloud`, `messenger`, `instagram`, `telegram`, `tiktok`, `viber`, `line`, `wechat`, `website-chat`, `custom-channel`, `google-workspace`, `gmail`, `outlook`, `yahoo`, `other-email`. `CHANNEL_LABELS` holds the names the catalog shows. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 20, 32 and 48 px. Chips use `sm`. Catalog cards use `lg`. |
| `label` | `string` | none | The alt text: the channel's name, such as "WhatsApp". Give `label` or `decorative`. |
| `decorative` | `true` | none | Empty alt text. Use it when text next to the mark names the channel, such as a card title. |
| `className` | `string` | none | Placement only. |

Source: `https://cdn.respond.io/platform/web/assets/static/images/channels/normal/<file>.svg`. Outlook has no file in that set, so it uses `channels/circle/outlook.svg`. `google-workspace` is the catalog's `gmail.svg`, and `gmail` is `smtp_gmail.svg`. `whatsapp-cloud`, labelled "WhatsApp Business Platform (API)", uses the green `whatsapp_business.svg`, as respond.io's catalog shows that card. The Meta mark, `whatsapp_cloud.svg`, belongs to its separate WhatsApp Cloud API card, which this prototype does not list. The image has `width` and `height` set, so it takes no layout shift, and it loads with `loading="lazy"` and `decoding="async"`. The static export does not optimise images, so it skips `next/image`. The file disables Next's `no-img-element` rule for that one line.

States: none. It is not a control. The stories are `Default`, `AllChannels`, `Sizes` and `Themes`.

Accessibility:

- With `label`, the image's alt text is the channel's name.
- With `decorative`, the alt text is empty, so screen readers skip it.
- The types require one of the two, so no mark is left without a choice.

```tsx
import { ChannelMark } from "@/components/primitives/channel-mark";

<span className="flex items-center gap-2">
  <ChannelMark channel="website-chat" decorative />
  Website Chat
</span>
<ChannelMark channel="whatsapp-business" size="lg" label="WhatsApp" />
```

### Spinner

Path: `src/components/primitives/spinner.tsx`

Purpose: shows that work is running. Button uses it for `loading`.

Not for: work with a known amount left. Use a progress component.

| Prop | Type | Default | Note |
| --- | --- | --- | --- |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"xs"` | The icon sizes, so a spinner can take an icon's place. |
| `label` | `string` | none | Text for screen readers. Leave it out when the parent already says it is busy. |
| `className` | `string` | none | A text colour token or placement. The spinner draws in `currentColor`. |

States: none. With reduced motion, the spinner pulses slowly in place of a spin.

Accessibility:

- Without `label`, the spinner has `aria-hidden`.
- With `label`, the spinner is a `role="status"` region, and screen readers say the label.
- A region that mounts with its text may not be read. To announce work that starts later, put the words in a live region that is already on the page, such as a StatusBanner title.

```tsx
import { Spinner } from "@/components/primitives/spinner";

<Spinner size="lg" label="Connecting channel" />
```
