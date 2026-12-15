# Changelog

Every change to a token or a component is listed here. The newest version is at the top.

Versions follow [Semantic Versioning](https://semver.org):

- Major: a prop, token or component is removed or renamed. Screens must change.
- Minor: a new component, prop, state or token. Screens keep working.
- Patch: a fix to a look or a behaviour. The API stays the same.

## 0.3.1

### Components

- `ChecklistItem`: a `kind="tip"` item keeps its info-circle mark when done, never the green tick, and its line stays neutral. A done tip no longer looks like a counted step.
- `SetupCard`: each footer button's name is its label, then the card title, such as "Connect Instagram". Before, the title was only the description.

## 0.3.0

### Agent layer

- New design system skill, `.claude/skills/respond-io-design-system/SKILL.md`: structure, which component to pick for each job, conventions, rules as "not X, use Y" with exceptions, and how to check work.
- `AGENTS.md` now opens with a one-line index of every component and points at the skill.
- New Claude Code hook, `.claude/settings.json`: runs the lint on every file an agent edits.

### Storybook

- New Introduction › Welcome page, the first page: what the system is, every component live, the foundations, and the agent layer. Built from the set, `src/stories/welcome-page.tsx`.
- The Storybook frame and the docs use respond.io's dark colours, from `.storybook/theme.ts`.

### Tokens

- New `text-display`, 32 / 38, for docs pages only. The app never goes above `title`.
- New `short:` variant, `max-height: 860px`, for short laptop screens.
- Buttons show the pointer cursor again, and disabled ones show "not allowed". Tailwind 4 had dropped it. The rule is in the base layer of `tokens.css`, so Storybook gets it too.
- Spacing is an explicit token: `--spacing: 4px`, with the step scale in `docs/components.md` and the skill.
- Storybook › Foundations › Tokens now shows every colour group, type, spacing, radius, control heights and motion.

### Components

- New primitive: TextLink, with tones `link` and `quiet`, and PlainLink for pages outside the app. It moved from `src/screens/_shared/` into the set, because four places use it. New docs entry, index line, skill row and 7 stories.
- ChecklistItem, compact: new `bodyOpen` and `aside` props. `onOpen` now shows one chevron that opens and closes the item in the same place. New `CompactCompletedWithTime` and `CompactReopened` stories.
- ChecklistItem, card: a row with nothing inside no longer shows a chevron or opens.

### Screens

- The AI Agent step in the Inbox guide hides its 4 feature rows on short screens, so the guide fits at 1280 by 720 without scrolling. The proof card stays.

### Hosting

- The site and Storybook are on Vercel. The GitHub Pages deploy workflow is removed, and CI now runs on every push to `main` as well as on pull requests.

### Lint

- `known-token` no longer reads border widths such as `border-b-0` or `border-x-2` as colours.
- `.storybook/theme.ts` may hold raw colours, because the Storybook frame cannot load the tokens.
- New rule `rio/stable-scroll`: `overflow-y-auto` fails. Use `scroll-stable`, which reserves the scrollbar gutter.

## 0.2.0

### Components

- Button: new `ai` variant, respond.io's "Set up AI Agent" look: violet fill, black text, with `iconStart="ai-agent"`. New `Ai` story. New tokens `--rio-ai-fill`, `--rio-ai-tile` and `--rio-ai-icon`, with light values that pass contrast.
- Icon: new `messages-1`, `refresh-circle` and `ai-knowledge-source`, for the AI Agent step's feature rows. `ai-knowledge-source` is respond.io's own glyph, drawn in `icon.tsx`.
- Icon: respond.io's own icon names, read from their live app. New `video-circle`, `message-2`, `device-message`, `help-circle` and `book` for Resources, and `settings` and `search`, their class names for the gear and the magnifier. Iconsax has no `help-circle`, so it is drawn on the same 24 grid and 1.5 stroke. `ai-agent`, `custom-broadcast` and `workflow` are respond.io's own glyphs, not in Iconsax. They are now traced from respond.io's icon font on the same 24 grid and 1.5 stroke, and checked against it by overlay. `element-2` now draws Iconsax Element, which is the glyph respond.io's `element-2` class shows. A table at the top of `icon.tsx` lists each place, its respond.io class and our glyph.
- SetupCard: new `selected` prop, for a card used as one answer in a set of choices. It shows the selected border and a tick with "Selected", and gives the card's action `aria-pressed`. New `Selected` story. From the Task 3 test, gap 9.
- SetupCard: the Popular tag uses the new `award` icon in place of `like`.
- TextField: new `icon` prop, a decorative icon at the start of the box, such as `search-normal`. Use `icon` or `prefix`, not both. New `WithIcon` story. From the Task 3 test, gap 4.
- Icon: new `arrow-left`, for back links, and `award`. From the Task 3 test, gap 6.
- ChoiceGroup: new `layout` prop. `list`, the new default, draws respond.io's plain setup list. `tiles` keeps the old look. New `required` prop adds a red asterisk after the legend. New `legendHeading` draws the question as the page heading. New `chips` layout and an optional `media` per option, for channel chips with logos and a segmented radio row.
- ChannelMark: new `sm` size, 20px, for chips.
- TextField: `required` now shows a red asterisk after the label, as respond.io marks required fields.
- ChecklistItem: new `media` prop, a picture on the right of the open step from 768px, as respond.io's checklist rows show.

### Docs and lint

From the Task 3 test, where an AI agent built a screen from `docs/components.md` alone. See `docs/prompt.md`.

- `docs/components.md` starts with "Common mistakes", the real errors from the test.
- The `className` rule says it is for placement and outer spacing only. Widths other than `w-full` and `w-auto` go on a wrapper. The `rio(placement-only)` lint message now says the same.
- New "Theme" and "Page headings" sections: where `data-theme` is set, and the heading classes screens use.
- Button `href` is documented as `next/link`. ProgressIndicator `value` is steps done. StatusBanner takes text, not children. SetupCard explains how to recommend one option among equal choices.

### Prototype

- Pick your first channel: the search field has a search icon, "Back to Home" has an arrow, and the picked WhatsApp route card shows as selected.
- Setup is one screen in respond.io's visual language. Name and website come from the work email, channels are chips with real logos, and picking one shows the first channel at once.
- Home follows respond.io's onboarding page: trial banner, checklist, Resources. Five steps on Website Chat, four on other channels, each ticked by its own event: the test message proves the channel, the reply in the Inbox, a real Lifecycle stage change, AI Agent turned on, then the chat on the real site. The last step is for Website Chat only. The setup answers sit under Resources.
- The prototype panel adds "Start over".

## 0.1.0

The first release of the onboarding design system and prototype.

### Tokens

- Colour in three layers: a raw palette, theme roles for screens and components, and a few values that belong to one component. The values follow respond.io's design language.
- A dark theme, which is the default, and a light theme. `data-theme="light"` on a wrapper switches everything inside it.
- A type scale from caption to title, set in Inter.
- Radius, control height and icon size steps.
- All tokens live in `src/tokens/tokens.css`.

### Components

- Button: every action, and links that look like actions.
- ProgressIndicator: how far the user is through a fixed set of steps.
- ChecklistItem: one step in an onboarding checklist, with its status and actions.
- StatusBanner: a short message about the current page or step.
- EmptyState: what a page or panel shows before it has content.
- SetupCard: one channel or one live setup task.
- TextField: a text input with a label, a hint and an error.
- ChoiceGroup: a short set of checkbox or radio tiles.
- Helpers: Badge, Icon, ChannelMark and Spinner.

Each component has a Storybook entry with its states, works in both themes and passes axe with no violations. `docs/components.md` describes each one.

### Screens

- Setup: the first screen after sign-up. Two short questions shape the workspace, with a live preview.
- Home: the setup guide, with steps that count real results.
- Improved step: the Inbox with the first customer message and the first reply. This is the Task 2 fix.
- Pick your first channel: the second screen, built by an AI coding tool from the components only.

### Tooling

- A lint gate that keeps screens on the tokens and components. `pnpm lint` runs it.
- A pull request check that runs lint, typecheck, both builds and an axe test of every story.
- A deploy to GitHub Pages on every push to `main`.
