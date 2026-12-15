# Task 3: the prompt and the corrections

The screen "Pick your first channel", titled "Channel catalog" like respond.io's, in `src/screens/second-screen/` was built by an AI coding tool from the component docs only. This file holds the exact prompt, what the checks caught, what I corrected, and what the test showed about the docs.

## The tool

Claude Code, in a fresh agent session. The agent could read:

- `docs/components.md`, its main source
- `AGENTS.md`, `lint/rio-plugin.mjs` and `src/tokens/tokens.css`
- `package.json`
- the props and types that `src/components/` exports

It could not read the other screens in `src/screens/` or the routes in `src/app/`. That is the point of the test. A newcomer, person or AI, has the docs and nothing else. It worked only in `src/screens/second-screen/` and `src/app/channels/`, kept a log of every guess as it went, and had to pass `pnpm lint`, `pnpm typecheck` and `pnpm build`.

## The prompt

This is the exact text the tool received.

> Build the screen 'Pick your first channel' for respond.io's onboarding, at `src/screens/second-screen/` with a route at `/channels` (`src/app/channels/page.tsx`, a thin wrapper). Use only components from the library in docs/components.md. The user has a fictional workspace 'Nilewood Home'. Top: a back link to Home, the title 'Pick your first channel', and one line under it. Then a ProgressIndicator showing step 1 of 3 of the setup guide. Then one recommended SetupCard for Website Chat with the reason 'You said customers message you on your website.' Then the catalog grouped by section (Business messaging: WhatsApp Business Platform (API) with the Popular tag, Facebook Messenger with Popular, Instagram, Telegram, TikTok with Beta, Viber, LINE, WeChat; Email: Google Workspace, Gmail, Microsoft 365 and Outlook with New, Yahoo, Other Email; Live chat: Custom Channel, locked to the Advanced plan with 'See plans'). WhatsApp needs one extra decision first, because Task 1 found the WhatsApp Business app route is hard to find: when the user clicks Connect on WhatsApp, show a StatusBanner or inline section asking 'Where is this number now?' with three equal SetupCards: 'In the WhatsApp Business app on my phone' (keep your chats and number, recommended route: coexistence, Beta), 'Not used on WhatsApp yet' (new number), 'In another provider' (move it). Each card says in one short line what happens to the chats. Add a search field that filters the catalog by name and shows an EmptyState when nothing matches, naming the search and suggesting Custom Channel. Dark and light themes must work, and 390px mobile. Keyboard must reach everything. Keep copy short and plain, sentence case, no em dashes.

## What the checks caught

| Check | Result |
| --- | --- |
| `pnpm lint` | 0 errors and 0 warnings on the first run. |
| Lint probe | A clean first run can mean the plugin did not load. The agent added a throwaway file with `bg-[#fff]` and a raw `<button>`. The gate gave 4 errors, then the file was deleted. |
| `pnpm typecheck` | 2 errors on the first run, both in generated route types under `.next/types`, not in the screen. A route had been removed elsewhere. `pnpm build` regenerated the types, and typecheck passed. |
| `pnpm build` | Passed. `/channels` is a static route. |
| axe, WCAG 2.2 AA and best practice | 0 violations on 7 states: 1440 px dark and light, 390 px dark, the WhatsApp question at 1440 px dark and 390 px light, the empty search in both themes. |
| Keyboard walk | Back to Home, the search field, then every card button in order. Connect on WhatsApp moves focus to the question. Cancel returns focus to the WhatsApp Connect button. |

The 4 probe errors, quoted:

```
rio(no-arbitrary-value): "bg-[#fff]" is a one-off value. Use a token step from src/tokens/tokens.css. If a value is missing, add a token there first.
rio(known-token): "bg-[#fff]" is not a token. Use a colour, type or radius name from src/tokens/tokens.css.
rio(no-raw-color): Raw colour "#fff". Use a token class, for example bg-bg-surface or text-text-secondary.
rio(no-rebuilt-primitives): <button> rebuilds a primitive. Use <Button> from @/components/primitives. It owns size, colour, focus and states. See docs/components.md.
```

One honest note on the clean lint run. The agent read the lint source before it wrote code, so it knew `max-w-*` is not allowed in `className` and wrapped TextField in a sized `div` instead. An agent that read only `docs/components.md` would likely have written `<TextField className="max-w-sm">` and hit `rio(placement-only)`. The docs say `className` may set width, and a reader takes `max-w-*` as width. That is a docs gap, listed below.

## My corrections

I checked the AI's work in two ways. A second AI session reviewed it: it read the agent's screenshots, clicked through the running screen, and compared it with the docs and with my respond.io screenshots. And I walked the flow myself. I decided which corrections to make. These are the 14 rounds, R1 to R13 with R7b. The building agent made each change, except R11, a two-word copy fix made directly. R7, R12 and R13 came from my own walks.

| # | What was wrong | How it was found | What changed | Checks |
| --- | --- | --- | --- | --- |
| R1 | The progress read "Step 1 of 3" next to three empty segments. It looked like nothing had started. | AI review of the screenshots | Value 0 of 3, label "0 of 3 done", the default bar. This matches Home, which counts results done, not the current step. | lint, typecheck, build. axe 0 on 7 states. |
| R2 | "Connect" on the recommended Website Chat card did nothing. The flow stopped. | AI review, clicking through the screen | Connect now saves the channel in the shared onboarding store with the phase "waiting", stamps the setup time and opens Home. Home shows "Waiting for your message". | Playwright: Connect lands on /home with the store set. Same gates. |
| R3 | After a WhatsApp route was picked, nothing on screen showed the choice. The banner that said it was mounted on the click, so a screen reader might not read it. | AI review, against the StatusBanner docs on live regions | The banner is now mounted while the question is open. Its text changes from "Pick where the number is now to see the next step." to "You picked: keep the app. Next, scan a code in the WhatsApp Business app to link it." SetupCard had no selected state, so the card stayed plain. Version 0.2.0 added `selected`, and the picked card now shows it. | The banner text changed in place, read from its live region. Same gates. |
| R4 | The search field had no search icon. | AI review of the screenshots | No change at first. TextField had a text prefix but no icon slot, and a magnifier character as a prefix would be a hack. Version 0.2.0 added the `icon` prop, and the field now shows `search-normal`. | Same gates. |
| R5 | The WhatsApp question missed the case Task 1 found most painful: a number on personal WhatsApp, which must be deleted or replaced before it can connect. | Against my Task 1 findings | A fourth route card, second in the list: "In personal WhatsApp on my phone", with "This number cannot connect as it is. Use a new number, or switch it to the Business app first." The four cards sit 1 column on phones and 2 by 2 from 768 px, never 4 across, so titles do not wrap to 3 lines. | Same gates, after other agents' broken files compiled again. |
| R6 | The catalog looked weaker than respond.io's own: the search sat alone at the top left, one large recommended card stood in an empty row, and the headings were oversized. | Side by side with my respond.io screenshots from 14 Dec | Section tabs on the left and search on the right, a 1 to 4 column grid, 14 px section labels, sections 40 px apart. The WhatsApp question opens under the row that holds the WhatsApp card, inserted there in the DOM so reading order matches. Skill checks fixed 4 more: at 320 px the tabs hid "Live chat", so they wrap; the phone toolbar used `flex-col-reverse`; tab text did not sit on the content edge; straight quotes. | lint, typecheck, build. Storybook 137 tests. axe 0 on 9 states. Keyboard: one tab stop, arrows and Home and End move. |
| R7 | I clicked Connect on Home, landed here and did not know why. Six channels and "See plans" did nothing useful. | My own walk of the flow | A context line under the title. `?connect=<channel>` from Home opens the WhatsApp question, or scrolls to the named card. Every Connect saves the channel and fires `channel_setup_completed`. WhatsApp gets a Continue after a route is picked. "See plans" shows the prototype note. | Playwright flow for each Connect type and both deep links. Same gates. axe 0 on 11 states. |
| R7b | The store could not name 6 catalog channels, and the event could not say how WhatsApp connected. The deep link used `selected`, so a screen reader heard "Connect, toggle button, pressed". Two primary buttons showed at once. The Suspense boundary left the static HTML empty. The search had a visible label respond.io does not have. | The agent's own gap log from R7 | `ChannelId` widened and `install_route` added in the store and analytics. SetupCard gained `highlighted` and a recommended card that takes `secondaryAction`, used while the WhatsApp question holds Continue. `?connect=` read with `useSyncExternalStore`, no Suspense. TextField gained `hideLabel`, allowed only with the search icon. Heading rule: page title 16 px, catalog labels 14 px, card titles stay 16 px. | Playwright: each install route, no `aria-pressed` on the linked card, static HTML holds the page. Storybook 140 tests, 3 new. axe 0 on 11 states. |
| R8 | The header took 3 rows and pushed the grid down. The recommended card left the rest of its row empty. The WhatsApp API card showed the wrong logo. The reason line moved from card to card. The business name was a constant. | Side by side with respond.io | One header block. A "For {business}" row filled to 4 cards from the setup answers and Popular channels, with no card shown twice. The green WhatsApp logo that respond.io uses on that card. The reason sits in one place under the description. The name comes from `answers.businessName`, with "Nilewood" as the fallback. | Playwright: rows for 2 answer sets, no repeats. Same gates. axe 0 on 11 states. |
| R9 | The WhatsApp API card still had a blue brand tint. The count said "0 of 3" for every channel, but Website Chat has 4 guide steps. | Side by side, and the new shared steps rule | `--rio-wash-whatsapp-cloud` is the WhatsApp green at 8%. The count comes from `guideSteps` and `guideProgressLabel` in `onboarding-rules.ts`, the same rule Home uses. | Fresh session "0 of 4", WhatsApp answer "0 of 3", stored Telegram "0 of 3". Same gates. |
| R10 | 4 points from a cold review, each checked in the code first. 1: search matched titles only, so "live" and "widget" gave the empty state and "email" found 1 of 5 email cards. 2: the catalog always recommended Website Chat, but Home uses `recommendChannel`, so with only WhatsApp picked the two screens named different channels. 3: the Business app route said "Recommended" and hid its Beta limits. 4: the back control was a bare chevron, against the back-link rule. | Cold review by a fresh AI session | 1: keywords per channel in `channel-catalog.ts`; a real miss still shows the empty state. 2: the recommended card and its reason come from `recommendChannel(answers)`. Website Chat now lives in the Live chat section when it is not recommended. 3: one muted line from the Task 1 report, WhatsApp Fact 3: "Beta. Meta checks the number first, you open the app at least every 14 days, and past chats stay in the app." 4: "Back to Home" with the arrow, above the title. The rule was right: a trial user who came from the guide cannot tell where a bare chevron goes. `docs/components.md` now says it holds in in-app headers too. | Search: "live" and "widget" find Website Chat, "chat" 6 cards, "email" 5, "wa" WhatsApp, "zalo" the empty state. With only WhatsApp picked, the WhatsApp card is recommended with Home's reason, and Continue fires `recommended: true`. lint 0, typecheck, build, Storybook 140, axe 0 on 11 states. |
| R11 | Two route titles ended in "on my phone". That detail is not needed to answer "Where is this number now?" and reads oddly specific. | QA pass against my notes | The titles are now "In the WhatsApp Business app" and "In personal WhatsApp". | Lint, typecheck and build pass. |
| R12 | Connect on WhatsApp from Home opened the whole catalog. The question panel opened among 20 cards. Inside it, "Beta" was said twice, "Recommended" was hidden in a description, 4 equal action buttons competed, and a pick then a Continue were two hidden steps. Cancel sat far away at the bottom right. Personal WhatsApp ended in "See my options". | My own walk of the flow | A focused screen at `/channels/whatsapp`, with no catalog. One question, "Where is this number now?", as radio rows. ChoiceGroup gained `layout="rows"` and an option `tag` for "Recommended". A "What happens next" panel shows 3 numbered steps after a pick, and the Beta limits once. Personal WhatsApp gets "Use a new number" and "Move it to the Business app first". One Continue in the footer, never disabled: with no pick it shows "Pick where the number is now. It decides how we connect it." Home's Connect and the catalog's WhatsApp card go straight to this screen. The catalog lost its inline question. A query bug on client navigation was fixed with `useSearchParams`. | Each route, then Continue, sets the right `install_route` and lands on Home at 0 of 3. lint 0, typecheck, build, Storybook 142, 2 new. axe 0 on 21 states at 1440, 1024 and 390 px, dark and light. |
| R13 | Parts of the flow moved or jumped as state changed. Picked chips grew wider when a tick appeared, and the effect line pushed the form down when it arrived. Some guide steps opened with nothing in them. Lifecycle sat in Resources and a popover, so it could not be counted, and respond.io's own Lifecycle step ticks when it is opened. | My own walk of the flow | Chips show a pick with a 2 px ring and a tint, with no tick, so the width never changes. The effect line keeps a fixed slot with a hint before the pick. Every guide step has a body. Lifecycle is an uncounted "Tip" in the Inbox guide only, "Track this customer's stage", after Reply: one line, the stage chips and the 1:27 video. It ticks only on a real stage change, from a chip or the chat header's stage menu, and never blocks the AI step. "Show stages" in the chat opens it. The Resources row and the popover are gone, and Home does not show it. New event `lifecycle_stage_set` with `stage` and `from`. Website Chat has 4 counted steps, other channels 3. | By eye, on the running screen. |

After R10: lint 0 errors, typecheck and build pass, Storybook 140 tests pass, axe 0 violations on all 11 states.

## Docs and component gaps the test found

Each line is a place where the agent had to guess, or where the right part does not exist.

1. **No heading component.** The rules say not to rebuild a component with raw elements, but there is none for a page title or a section title. The agent used raw `h1` and `h2` with token classes and guessed the weights.
2. **No page layout.** No page container, width or padding is documented. The agent copied the SetupCard grid example and guessed the rest.
3. **`max-w-*` in `className`.** The docs say width is allowed, but the lint rejects `max-w-*`. The docs must say which width classes pass.
4. **No search field.** TextField says "Not for: a search box in a toolbar" but does not say what to use instead. TextField also has no icon slot for `search-normal`.
5. **No way to announce a result count.** The agent added its own live region for "N channels match".
6. **No left arrow or left chevron icon** for a back link.
7. **`Button href` routing is not stated.** The docs do not say that `href` renders `next/link`, so the agent read the source to check that the base path applies.
8. **ProgressIndicator: "done" or "current step".** The docs do not say the product counts steps done. The `label` default "1 of 4" hides the "done" wording. This caused R1.
9. **SetupCard has no selected state.** A card used as an answer to a question cannot show that it was picked. This caused R3.
10. **SetupCard cannot mark a recommended option among equals.** `variant="recommended"` needs a primary action, and one screen allows one primary button, which Website Chat already holds.
11. **SetupCard actions cannot take `aria-expanded` or a ref.** The WhatsApp Connect button opens a question, but the action type has only label, click and loading. The agent moved focus by querying the DOM instead.
12. **StatusBanner has no children and no empty mounted state.** It cannot hold the three route cards, and a banner that mounts with its text may not be announced. The agent built the question as a raw `section` with token classes.
13. **No panel or container component** for a bordered area such as the WhatsApp question.
14. **The shared onboarding store and the hand-off between screens are not documented.** The reviewer had to point the agent to `src/lib/onboarding-store.ts` for R2.
15. **Theme switching on a screen is not described.** The docs say how `data-theme` works, not where the app sets it.

Guesses that were content, not system gaps: the descriptions of 12 channels, and the "Next" line for each WhatsApp route, which describe Meta's flows from the agent's own reading.

## What changed in the system because of this

Each change closes a numbered gap above. Released as 0.2.0 in `CHANGELOG.md`.

- **Gaps 1, 3, 7, 8, 9, 10, 12.** `docs/components.md` opens with "Common mistakes", a list of the real errors from this test.
- **Gap 3.** The `className` rule now says it is for placement and outer spacing only, and that `max-w-*` and other widths go on a wrapper. The `rio(placement-only)` message says the same.
- **Gap 1.** A "Page headings" section gives the `h1`, `h2` and intro line classes, and says there is no Heading component.
- **Gap 15.** A "Theme" section says the theme lives on `<html data-theme>` and that screens do not set it.
- **Gap 7.** The Button docs now say `href` renders `next/link`, so client routing and the base path apply.
- **Gap 8, R1.** In ProgressIndicator, `value` is steps done, and the label example is "0 of 3 done", never "Step 1 of 3".
- **Gap 12.** The StatusBanner docs say it takes text, not children, and how to pair it with choice cards.
- **Gap 9, R3.** SetupCard has a new `selected` prop for choice cards. It shows the selected border and a tick, and gives the action `aria-pressed`. New `Selected` story.
- **Gap 10.** The SetupCard docs say how to recommend one option among equal choices, without the screen's primary button.
- **Gap 4, R4.** TextField has a new `icon` prop, a decorative icon at the start of the box, and a `WithIcon` story. The docs say a search above a catalog is a TextField with `type="search"` and `icon="search-normal"`.
- **Gap 6.** Icon has two new names, `arrow-left` and `award`. The Popular tag on SetupCard now uses `award`.
- **Gaps 4, 6, 9.** The screen now uses all three: the search icon, the arrow on "Back to Home", and `selected` on the picked WhatsApp route card.

Five gaps are still open. Gap 2 is a page layout component and gap 5 a result count region. Gap 11 is `aria-expanded` and a ref on SetupCard actions. Gap 13 is a panel component, and gap 14 is docs for the onboarding store.

### Open gaps on the screen today

The prompt says to use only components from the library. These parts of the two screens are still built by hand, because the set has nothing for them. Each is a gap, not a fix.

- **No Tabs component in the set.** The catalog's category tabs are ghost Buttons with `role="tab"`, roving focus and arrow keys, in a raw `div role="tablist"`. A raw 2 px `span` underline marks the selected tab.
- **No panel component** (gap 13). The "What happens next" panel on `/channels/whatsapp` is a raw `section` with a border, the surface colour and padding.
- **No numbered step list.** The 3 steps in that panel are a raw `ol` with hand-built number circles.
- **No page header or page layout** (gap 2). Both screens share a local `page-header.tsx` with the back link, the title, the line and the guide progress. It lives in the screen folder, not in the set.
- **No result count region** (gap 5). The catalog's search count is a raw `p role="status"` with `sr-only`.
- **Raw headings and grids.** The `h1`, the section `h2` labels and the card grids are raw elements with token classes. The docs allow this, since there is no Heading or Grid component.
- **Spacing that follows a component, not the scale.** `-ms-3.5` and `inset-x-3.5` on the tabs equal the Button's 14 px side padding, so the tab text lines up with the page edge and the underline with the text. A Tabs component would own this. The one real off-scale value, `gap-2.5` in the step list, is now `gap-3`.

The WhatsApp question itself is no longer hand-built. It uses ChoiceGroup with `layout="rows"` and an option `tag`, added in R12.

## Second run, with the agent layer

On 15 Dec 2026 a fresh agent got the exact prompt above again. It worked in a copy of the repo with `src/screens/second-screen/`, `src/app/channels/` and this file removed, so it could not copy the first answer. It read `CLAUDE.md`, `AGENTS.md` with its new component index, and the design system skill in `.claude/skills/respond-io-design-system/`. It ran the lint on each file after each edit, as the hook in `.claude/settings.json` does in a session started in the repo.

| Check | Result |
| --- | --- |
| Lint after each edit | 0 errors on all 4 files. A probe file with `p-[13px]` gave `rio(no-arbitrary-value)`, so the gate was live. |
| First full `pnpm lint` | 0 errors. The 4 complexity warnings are in files that existed before. |
| `pnpm typecheck`, `pnpm build` | Pass. `/channels` is static. |
| Screens | 12 screenshots: 1440 and 390 px, dark and light, the WhatsApp question open, and an empty search. |

Run 1 needed 5 corrections because the docs were missing something. Run 2 got all 5 right on its own:

| Run 1 correction | Run 2 |
| --- | --- |
| R1: "Step 1 of 3" next to an empty bar | `value={0}`, "0 of 3 done" |
| R3: no picked state on a route card | `selected`, with "Selected" and the tick |
| R4: no search icon | `icon="search-normal"` |
| R10: a bare chevron for back | "Back to Home" with the arrow, above the title |
| R7b: two primary buttons at once | One primary: Connect on the recommended card |

It logged 8 unclear spots, against 15 in run 1. The biggest one is a good sign. It saw that the prompt asks for route cards, while `docs/components.md` says the WhatsApp question moved to ChoiceGroup rows on its own screen. It followed the prompt and wrote the conflict down, and did not guess silently.

What run 2 still got wrong, and what changed:

- The catalog used the narrow setup frame, `max-w-160`, so cards sat 2 across. The skill named only that frame. It now names two, the setup frame and the in-app frame, `max-w-7xl`.
- Connect on the other cards and "See plans" did nothing, and search skipped the recommended card. That is product wiring, as in R2 and R10 of run 1. Docs cannot give it.
- The first skill test, an "Invite your team" screen, found 7 more gaps the same day. Six were missing guidance: the EmptyState action when the next step is a form on the page, the panel surface, plain lists, where a success banner goes, the page frame and the back-link edge. The seventh was a lint rule that read `border-b-0` as a colour. I fixed all 7 in the skill and the lint.

## Third run: Haiku, in its own Claude Code session

After the frame fix, a third agent got the same prompt on Claude Haiku, the smallest model. It ran as a real Claude Code session started in a fresh copy, so `CLAUDE.md`, `AGENTS.md`, the skill and the lint hook loaded on their own. It took 42 turns and 6 minutes.

Haiku is a smaller, faster model than Opus, and less capable. That makes it the harder test: if the instructions and the lint carry a small model, they carry a large one. It still finished with 0 lint errors, a passing build and 4 of the 5 run 1 corrections right on its own.

| Check | Result |
| --- | --- |
| First full `pnpm lint` | 0 errors. I ran it again on its files and got 0. |
| Lint hook | No errors came back on its 8 edits. The hook reports only errors, so this shows no mistakes, not that it fired. |
| `pnpm typecheck`, `pnpm build` | Pass. I ran typecheck again and got 0 errors. |
| Screens | 10 screenshots: 1440 and 390 px, dark and light, the WhatsApp question before and after a pick, and an empty search. |

Of the 5 doc-gap corrections from run 1, it got 4 right on its own: "0 of 3 done", the search icon, "Back to Home" with the arrow, and the selected route card. It missed one. The empty search shows a primary "Clear search" while the recommended card keeps its primary Connect. The rule is in the skill and in `docs/components.md`, but nothing checks it, so a small model can miss it. A lint rule that counts primary buttons on a screen is the next step.

It used the in-app frame, so the catalog sits 4 across, like respond.io. Its log lists 24 guesses with file and line, and a list of what it did not verify, such as axe and a full keyboard pass. It also reported one slip of its own: an `ls -R` showed file names in the folders it was told not to read. It opened none of them.

