# Changelog

Every change to a token or a component is listed here. The newest version is at the top.

Versions follow [Semantic Versioning](https://semver.org):

- Major: a prop, token or component is removed or renamed. Screens must change.
- Minor: a new component, prop, state or token. Screens keep working.
- Patch: a fix to a look or a behaviour. The API stays the same.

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
