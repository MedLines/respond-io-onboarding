# respond.io onboarding: from sign-up to the first reply

A new respond.io user connects a channel, and the first customer message lands in a view that says "Looks Like Your Inbox Is Empty". I fixed that step in a prototype built from a small design system. An AI tool built a second screen from the components and docs, and I corrected it, as [`docs/prompt.md`](docs/prompt.md) records.

![The fixed flow in 26 seconds: setup, the test message arrives and the step ticks, Open the chat, the reply shows Delivered, the stage is set, AI Agent turns on, and Home says You're all set](docs/images/flow.webp)

*The fixed flow, recorded from the live prototype. It runs from setup to the first reply, then "You're all set". [Full-quality video](https://respond-io-onboarding.vercel.app/flow.mp4).*

| | |
| --- | --- |
| Live prototype | https://respond-io-onboarding.vercel.app |
| Storybook | https://respond-io-onboarding.vercel.app/storybook/ |
| Repo | https://github.com/MedLines/respond-io-onboarding |

**In short**

- **Task 1.** I walked the flow 5 times on three new trial accounts, 2 times myself and 3 times with an AI browser agent. The biggest issue: the first message goes to Unassigned, but the Inbox opens on Mine, so a new user sees "empty" next to their first chat.
- **The fix.** A channel counts as connected only when a test message arrives. The user opens that chat in one click and replies, with no popups before the first reply.
- **Measure.** The number to move is the share of new workspaces that reply to a real customer within 7 days. The PostHog events for it are listed below.
- **Task 3.** The design system has 13 components, docs, 18 lint rules and an agent layer for AI tools. With that layer, a smaller model built the second screen and needed 1 correction, where the first run needed 5.
- **Not done.** No tests with real users yet, and the WhatsApp route skips Meta's own screens. The plan is under "Next, with more time".

**How to try it**

1. Open the prototype. It starts at setup, after sign-up.
2. The **Prototype** panel at the bottom of the screen plays the customer and lists the last 8 analytics events.
3. The Task 3 screen is at `/channels/`.

---

## Task 1. Find the problem

I walked the onboarding on three new trial accounts on 13 and 14 December 2026, 2 times myself and 3 times with an AI browser agent. The user is a business lead at a small B2C team. A number such as "2 of 6" is what I saw in these 5 walks. It is not a rate measured across many users.

**What respond.io gets right.** The prototype keeps all of these.

- The trial needs no credit card.
- Website Chat needs no outside account. Wati, for example, asks for a connected WhatsApp channel before its widget works.
- Each channel's success screen offers a test, by QR code or link.
- WhatsApp Coexistence lets a shop keep the WhatsApp Business app on the phone and still use respond.io. The problem in issue 2 is only that this route is hard to find.
- The welcome video closes with one click, and every channel page has a Back link.
- Closing a chat takes one click, and respond.io adds an AI summary and a category by itself.

### Issue 1. The first customer message arrives in a view that says the Inbox is empty

**Where.** The Inbox, on the first visit after connecting a channel.

**What goes wrong.** A new chat goes to a list called Unassigned, because nobody owns it yet. But the Inbox opens on another list, Mine, which shows only the chats assigned to you. So Mine says "Looks Like Your Inbox Is Empty", while the first customer message waits one click away. The only sign of it is a small "1" next to Unassigned in the side menu. A user who does not know how respond.io assigns chats will not find it. Then a survey, a tour and an AI Agent tip open, one after the other, and the tip covers the reply box.

**Who and why it matters.** Every new user meets this, at the moment they signed up for. It is the first message from a customer. In a trial there is no team to assign chats, so nothing moves the chat into Mine. The user believes the screen and decides the channel does not work. For respond.io, this is the moment a trial shows its value, or ends.

| Mine says empty, Unassigned has 1 | The chat waits in Unassigned | The AI Agent tip covers the reply box |
| --- | --- | --- |
| <a href="docs/evidence/i1-01-mine-says-inbox-empty.png"><img src="docs/images/t1-i1-01.png" width="300" alt="Mine says empty"></a> | <a href="docs/evidence/i1-03-chat-waits-in-unassigned.png"><img src="docs/images/t1-i1-03.png" width="300" alt="Chat in Unassigned"></a> | <a href="docs/evidence/i1-04-ai-agent-tip-over-reply-box.png"><img src="docs/images/t1-i1-04.png" width="300" alt="AI Agent tip over the reply box"></a> |

### Issue 2. WhatsApp: the Business app route is hard to find

**Where.** Channels, WhatsApp Business Platform (API), the eligibility check.

**What goes wrong.** One answer joins two cases: "a personal WhatsApp account or the WhatsApp Business app". The next screen says "delete that account first", with a blue button. That is Meta's rule for a personal number only. A Business app number can keep the app through Coexistence, but that route is a text link.

**Who and why it matters.** I read all 52 stories on respond.io's [customer stories page](https://respond.io/customer-stories). Every one mentions WhatsApp, and at least 15 describe a move off the WhatsApp Business app. So this route is common for the users respond.io wins. A user who follows the blue button can lose the chats on the phone.

| Two WhatsApp cards, both API | One answer for two cases | "Delete that account first" |
| --- | --- | --- |
| <a href="docs/evidence/i2-01-catalog-two-whatsapp-api-cards.png"><img src="docs/images/t1-i2-01.png" width="300" alt="Two API cards"></a> | <a href="docs/evidence/i2-03-one-answer-two-cases.png"><img src="docs/images/t1-i2-03.png" width="300" alt="One answer for two cases"></a> | <a href="docs/evidence/i2-04-delete-account-first.png"><img src="docs/images/t1-i2-04.png" width="300" alt="Delete the account first"></a> |

### Issue 3. The app says a channel is "connected" before any message has come through

**Where.** The channel success screen and the onboarding checklist.

**What goes wrong.** Here "connected" means the user saved the setup form, not that messages can arrive. Take the chat widget on a website. After setup, the screen says "You Have Successfully Connected Website Chat!", and the checklist ticks "Connect a channel". No message has come through yet. On two new accounts, the widget could not send messages for about 15 minutes. Its error was `403 "Organization is in prohibited stage"`, because respond.io was still reviewing the new account. The app said "connected" the whole time. Also, no checklist step is "get your first message" or "send your first reply".

**Who and why it matters.** A business lead reads "Successfully Connected", waits for customers, and nothing arrives, with no reason given. Of the 6 checklist ticks I saw, only 2 matched something that had really happened. For respond.io, the checklist reports progress that is not real, so it cannot show who is stuck.

| The channel step ticks before proof | Same minute: the widget gets a 403 | After the first reply: still 2 of 4 |
| --- | --- | --- |
| <a href="docs/evidence/i3-03-channel-ticked-before-proof.png"><img src="docs/images/t1-i3-03.png" width="300" alt="Channel step ticked"></a> | <a href="docs/evidence/i3-04-widget-403-account-review.png"><img src="docs/images/t1-i3-04.png" width="300" alt="Widget gets 403"></a> | <a href="docs/evidence/i3-06-still-2-of-4-after-first-reply.png"><img src="docs/images/t1-i3-06.png" width="300" alt="Still 2 of 4"></a> |

More screenshots: [`docs/evidence/`](docs/evidence/).

### Smaller issues

I also saw these. They slow a user down but do not stop them, so I did not rank them. The prototype fixes 2 of them: setup answers and new tabs.

- **Google sign-up asks for more than email sign-up.** After signing in with Google, the user must still set a password and type an email code. Email sign-up asks only for the code. Google should be the faster route.
- **Setup answers are not used.** Setup asks 8 questions, but every answer gets the same checklist. respond.io names the workspace "My New Workspace", not the organization name, and customers see that name in the chat header. The AI Agent template still says "&lt;your company name&gt;".
- **A search for "live" finds the wrong channel.** A user who looks for live chat gets only Custom Channel, which needs the Advanced plan. The plan shows only in an upgrade message after the click. Website Chat is under another tab. This cost me about 4 minutes.
- **Some errors have no words.** Saving the website domain can show a blank red message. The sign-up form marks fields in red with no text. The user cannot tell what to fix.
- **Every checklist action opens a new browser tab.** All 4 do. After a few steps the user has several respond.io tabs and loses their place.
- **The website visitor hears nothing back.** The widget shows no greeting, and after a message the visitor gets no "we got your message". The new contact then shows with a label that looks like a phone number.

### Ranking and the issue I chose

1. **Empty Inbox.** The text is false, every user meets it, and respond.io controls the whole fix.
2. **WhatsApp route.** It can cost data, but my evidence stops at Meta's screens.
3. **"Connected" and the checklist.** It misleads more than it blocks.

I chose issue 1. Its fix needs a true "first message arrived" event, which also fixes the core of issue 3. Issue 2 became the Task 3 screen.

### How to measure it in PostHog

My proposed events, per workspace. The prototype fires all of them through [`src/lib/analytics.ts`](src/lib/analytics.ts) but sends nothing. To see them, open the Prototype panel at the bottom of any screen. "Last events" lists the last 8 events, by name and time, as they fire.

| Funnel step | Event | Key properties |
| --- | --- | --- |
| 1 | `signup_completed` | `method` |
| 2 | `setup_form_completed` | `customer_places`, `recommended_channel` |
| 3 | `channel_setup_completed` | `channel`, `install_route` |
| 4 | `channel_verified`, the first inbound message | `is_test`, `seconds_since_setup` |
| 5 | `first_conversation_opened` | `source`: `proof_card`, `banner`, `empty_state_link`, `list` |
| 6 | `first_reply_sent` | `is_test`, `seconds_since_message`, `seconds_since_signup` |
| 7 | `lifecycle_stage_set` | `stage`, `from` |
| 8 | `ai_agent_enabled` | `knowledge_source`, `channel` |
| 9 | `teammate_invited` | `count`, `from` |

12 more events explain why users drop between steps: `setup_answered`, `setup_change_opened`, `recommended_channel_shown`, `channel_catalog_opened`, `test_page_opened`, `channel_verification_blocked`, `support_chat_opened`, `first_message_banner_shown`, `ai_agent_preview_shown`, `deferred_prompt_shown`, `invite_opened` and `video_opened`. Each one's properties are in `analytics.ts`.

- **The number to move.** The share of new workspaces that reply to a real customer within 7 days of sign-up. That is `first_reply_sent` with `is_test` false. A reply to the user's own test message does not count, because the prototype makes that reply easy. The test reply is only an early signal, read at 24 hours. First, measure today's flow for 2 weeks. Then show the new flow to half of the new workspaces and compare the two groups. The aim is 20% more first replies than today. The 20% is my assumption.
- **How we know issue 1 is fixed.** Half of users open the first chat within 1 minute of its arrival, from `channel_verified` to `first_conversation_opened`. And no prompt shows before the first reply, so there are 0 `deferred_prompt_shown` before `first_reply_sent`.
- **Second number.** The share of replying workspaces that set a Lifecycle stage within 24 hours.
- **Must not drop.** Channels set up in the first session, setup completion, a real customer message within 7 days, and trial-to-paid conversion.
- **It worked if** the number rises, issue 1's two numbers hold, fewer channels sit with no `channel_verified` after 24 hours, and no guardrail drops.

---

## Task 2. Build the improvement

The Inbox can only tell the truth if the product knows a message arrived. So the prototype covers the path to that message, in respond.io's layout.

| Route | Screen |
| --- | --- |
| `/` | Setup, one screen. Name and website come from the email. The channel pick shows its effect: "We will start you with Website Chat." |
| `/home/` | Home. Website Chat gets 4 steps: Connect, Reply, AI Agent, "Put the chat on nilewood.com". Other channels get the first 3. |
| `/improved-step/` | Inbox, the fixed step. |
| `/channels/` | The channel catalog, the Task 3 screen. |

### Before and after

Each row is the same moment, today and in the prototype.

| Today | Prototype |
| --- | --- |
| **Setup.** 3 screens and 8 questions. This is step 1 of 3. The answers do not change the checklist.<br><img src="docs/images/before-setup.png" width="400" alt="Today: setup step 1 of 3"> | **Setup.** One screen. Name and website come from the email, and the channel pick shows its effect.<br><img src="docs/images/after-setup.png" width="400" alt="Prototype: one setup screen"> |
| **Channel set up.** "Successfully Connected" before any message has arrived.<br><img src="docs/images/ba-i3-02.png" width="400" alt="Today: the success screen before any message"> | **Channel set up.** Step 1 ticks only when the test message arrives.<br><img src="docs/images/after-home-verified.png" width="400" alt="Prototype: Home with step 1 ticked by the test message"> |
| **First message.** The Inbox opens on Mine: "Looks Like Your Inbox Is Empty".<br><img src="docs/images/ba-inbox-empty.png" width="400" alt="Today: Mine says the Inbox is empty"> | **First message.** "Open the chat" opens the Inbox on it, and "Delivered" shows under the reply.<br><img src="docs/images/after-inbox-success.png" width="400" alt="Prototype: the reply delivered, the guide at 2 of 4"> |
| **End of setup.** After the first reply, the checklist still says 2 of 4.<br><img src="docs/images/ba-i3-06.png" width="400" alt="Today: still 2 of 4 after the first reply"> | **End of setup.** Home says "You're all set" and opens "Invite your team".<br><img src="docs/images/after-home-all-done.png" width="400" alt="Prototype: You're all set"> |
| **WhatsApp, the Task 3 screen.** A Business app number leads to "delete that account first".<br><img src="docs/images/ba-i2-04.png" width="400" alt="Today: delete the account first"> | **WhatsApp, the Task 3 screen.** One question: "Where is this number now?" No button leads to deleting an account.<br><img src="docs/images/after-channels-whatsapp.png" width="400" alt="Prototype: the WhatsApp question"> |

Every screen also works at 390 px: [Home on mobile](docs/images/after-mobile.png).

### One goal for the whole flow

The fix is in the Inbox, but I changed every step before it too. They all work toward one goal. The user gets a first customer message and answers it, with as little else to think about as possible. Anything that can wait, waits until after the first reply.

| Where | Today | Prototype |
| --- | --- | --- |
| Setup | 3 screens and 8 questions. The answers change nothing. | 1 screen and 4 questions. Name and website come from the email, and team size is optional. The answers pick the first channel. |
| Arrival | A welcome video opens as a popup. | Nothing opens by itself. The video waits under Resources on Home. |
| Home | The same 4 steps for everyone. Each one opens a new tab. | One recommended channel and the steps that fit it, all in the same tab. |
| Channel | "Connected" as soon as the form is saved. | The user sends a test message, playing the customer. Step 1 ticks when it arrives. |
| Inbox, first visit | Mine says "empty". A survey, a tour and an AI Agent tip open in turn. | "Open the chat" lands on the chat. No survey, tour or popup on day 1. The guide sits in a side tab and never covers the chat. |
| After the first reply | The checklist still says 2 of 4. | The reply step ticks. AI Agent shows how it would answer the same customer. Then "You're all set". |
| Inviting the team | A checklist step for everyone, from the first visit. | Not a step. It shows after the first reply for teams of 11 or more, and on "You're all set" for everyone. |

Surveys still matter to respond.io, so I would move them, not remove them. I would show one survey after the first reply, at the start of a later session, on Home, with a "Later" button. At most one ask per session.

### What changed and why

- **A channel counts as connected only after a message arrives.** The user plays the customer and sends a test message. For Website Chat, respond.io hosts a page with the user's own widget on it. The user opens it with a QR code on their phone, or in the browser, and sends the message there. For WhatsApp, they send it from another phone. Step 1 ticks when the message arrives, not when setup is saved. Analytics marks it `is_test`, so it never counts as a real customer. In the prototype, the Prototype panel plays the customer.
- **No hunt for the chat.** "Open the chat" opens the Inbox on it. Other views say "1 chat is waiting in Unassigned."
- **A clear reply box, then a visible success.** "Delivered" shows under the reply, and the guide says "2 of 4 done".
- **Lifecycle is a tip, not a counted step.** In respond.io, the Lifecycle step ticks as soon as the user opens it. Our tip shows done only when the user really sets a stage.
- **AI Agent on the user's own question.** It shows the answer it would give, with its source. In the prototype that answer is fixed text.
- **The end is a next step.** Home says "You're all set" and opens "Invite your team".

### Main decisions

| Decision | Pattern it took | What I added |
| --- | --- | --- |
| Each step ticks on its own event | SleekFlow's test and reply steps | SleekFlow did not tick them after both happened. |
| A test message proves the channel | Wati's "See Wati work in 30 seconds" | The hosted test page needs no website or second phone. |
| Website Chat first | respond.io's FAQ: WhatsApp "may take longer" | Day 1 ends with a verified channel and a reply. |
| Nothing in the Inbox jumps or covers the chat | SleekFlow opens the new chat | Banners always take the same fixed space. No popup on day 1. |
| The guide is a side-panel tab | Intercom collapses its checklist | It never covers the chat. |
| AI Agent on the user's question | Intercom: "I'm Fin from Nilewood Home" | It ticks only when the agent is on. |

**Trade-offs**

- Website Chat comes first, so a WhatsApp user takes one more click. WhatsApp is still one click away on Home.
- The hosted test page is new work for engineering. Without it, step 1 waits for a real customer message.
- No popups on day 1 means fewer chances to promote AI Agent and invites. The invite prompt comes back after the first reply, for teams of 11 or more.
- Lifecycle no longer counts toward progress, so a user can finish setup without trying it.

### Measured

From the first setup screen to the open first chat, not counting the test message.

| Measure | Today | Prototype |
| --- | --- | --- |
| Screens | 12 | 2, or 3 counting the Inbox |
| Clicks | 27 | 5, or 4 if the default channel is kept |

Other counts, such as interruptions, were not measured on the prototype.

### Next, with more time

1. **Test with 5 shop owners.** Give them today's product and the prototype, and watch where they stop. My walks were by me and an AI agent, not by real users.
2. **Measure it.** Send the events above to PostHog, measure today's flow for 2 weeks, then run the test.
3. **Finish WhatsApp.** Walk it with a real number through Meta's screens, where my evidence stops, and build the Coexistence route in the prototype.
4. **Plan the hosted test page with engineering.** It must send a real message into the new channel.
5. **Check Arabic and right-to-left layouts**, and longer translated text.
6. **Fix the smaller issues** from Task 1, starting with the workspace name that customers see.

---

## Task 3. Make it reusable

### The instructions, for people and for AI tools

The set is 5 onboarding components: ChecklistItem, ProgressIndicator, SetupCard, StatusBanner and EmptyState. They share 8 small primitives, such as Button, TextLink and Icon, so no screen rebuilds them. Tokens live in [`src/tokens/tokens.css`](src/tokens/tokens.css).

**For designers and engineers.** [`docs/components.md`](docs/components.md) gives the rules, then each component's purpose, "Not for", props, states, accessibility and an example. Storybook shows every component in each state.

**For AI tools.** Three files, which I call the agent layer:

- [`AGENTS.md`](AGENTS.md) lists every component in one line each. AI coding tools read this file first.
- The [design system skill](.claude/skills/respond-io-design-system/SKILL.md) says which component fits each job and gives every rule as "not X, use Y". It also names the exact page frames and spacing steps, with a full checklist example. An AI tool reads it before it builds UI.
- A [hook](.claude/settings.json) runs the lint on every file the AI tool changes. Each error names its fix, so the tool corrects itself before anyone reviews it.

**For both.** The lint rules in [`lint/rio-plugin.mjs`](lint/rio-plugin.mjs) block one-off values and rebuilt components, and CI runs them on every push.

I wrote the agent layer after the first AI run, from the gaps it found. The second run below shows the difference it made.

### The second screen: the channel catalog

[`src/screens/second-screen/`](src/screens/second-screen/), at `/channels/` and `/channels/whatsapp/`. The prompt called it "Pick your first channel". The title is respond.io's own, "Channel catalog", and that line sits under it. It answers Task 1 issue 2. WhatsApp asks one question, "Where is this number now?", as four radio rows, and a panel shows what happens next. No button leads to deleting an account.

An AI tool built it from the components, docs, lint rules and tokens, without seeing the other screens. The prompt, the 14 corrections and the 15 gaps are in [`docs/prompt.md`](docs/prompt.md).

Not all of it comes from the set. The set has no Tabs, panel or numbered list component, so three parts are built by hand: the category tabs, the "What happens next" panel and its numbered steps. Each is logged as a gap, and each is the next component to add.

### The same prompt, after the fixes

The first run showed where the docs failed. So I wrote the agent layer described above: `AGENTS.md`, the skill and the hook. Then I ran the same test again.

**How I ran the test.**

1. I copied the repo and deleted the second screen and `docs/prompt.md`, so the AI tool could not copy the answer.
2. I gave it the same prompt as run 1, word for word. Nobody helped it during the run.
3. Run 2 was a Claude Opus agent. I ran the lint after each of its edits, to do what the hook does. Run 3 was Claude Haiku, the smallest Claude model, in a new Claude Code session started inside the copy. It loaded `AGENTS.md`, the skill and the hook by itself, as it would for another team.
4. Each run wrote a log of every guess it made. Then I ran the lint and the typecheck myself and looked at its screenshots.

| | Run 1 | Run 2, agent layer | Run 3, agent layer, Haiku |
| --- | --- | --- | --- |
| Lint, first run | 0 errors, after it read the lint source | 0 errors | 0 errors |
| Typecheck and build | 2 errors in generated types, then pass | Pass | Pass |
| The 5 corrections caused by doc gaps: progress label, picked state, search icon, back link, one primary | 5 needed | 0 needed | 1 needed: two primary buttons on the empty search |
| Catalog layout | Narrow, I fixed it by hand | Narrow: the skill named one page frame | 4 across, like respond.io |

Run 2 used the narrow setup frame, because the skill named only that frame. I added the in-app frame to the skill, and run 3 used it. Haiku is smaller and less capable than Opus, so run 3 is the hard test. It still matched run 2 on lint and build, and needed 1 correction where run 1 needed 5. No run could wire the Connect buttons. That is product work, not docs. Details: [`docs/prompt.md`](docs/prompt.md#second-run-with-the-agent-layer).

### How another team adopts it

This is an agent-first design system. I expect most new screens to start in an AI coding tool, so I wrote every rule for the tool first, and people read the same files. A rule that lives only in a designer's head does not exist for an agent.

**What makes it agent-first.**

- **One index.** [`AGENTS.md`](AGENTS.md) lists every component in one line, so the tool finds the right one before it writes code.
- **Rules as choices.** The skill gives each rule as "not X, use Y", with the exact class or prop. An agent can follow that. It cannot follow "keep it consistent".
- **Errors that name the fix.** Each of the 18 lint rules says what to write instead. The hook runs the lint on every edit, so the tool fixes its own mistake in the same turn.
- **Docs that cannot fall behind.** The `index-in-sync` rule fails any component with no entry in `docs/components.md`. When I moved TextLink into the set, the lint refused it until I wrote its docs.
- **A test any team can repeat.** The prompt in [`docs/prompt.md`](docs/prompt.md) rebuilds a real screen. After a change, a team runs it again and compares the lint errors, the corrections and the logged guesses.

**Start, today.** There is no package yet. A team copies `src/components`, `src/tokens`, the lint plugin and the three agent files, and runs the lint in CI with [`ci.yml`](.github/workflows/ci.yml). Its AI tools load `AGENTS.md`, the skill and the hook in their next session, with no setup. The plan is one versioned package that holds the agent files too, so code and rules update together.

**Get updates.** [`CHANGELOG.md`](CHANGELOG.md) announces every change, with semantic versions. A renamed prop or a removed component is a major version. Storybook deploys with each release. A change to a component updates its docs, the skill and `AGENTS.md` in the same pull request, and the lint checks that the docs entry exists. So the next agent session follows the new rule, and nobody has to tell it.

**Ask for a change.** Open an issue with the [Component request](.github/ISSUE_TEMPLATE/component-request.yml) template. The plan is one owner who reviews requests weekly. A part stays in its screen until a second screen needs it. TextLink shows the path: four places used it from the shared screen folder, so it moved into the set, with stories and docs. AI runs feed requests too. Each run logs its guesses, and each guess is a gap in the docs. Run 1 logged 15 gaps, and release 0.2.0 closed 10 of them.

**How we know it works.** Three numbers per team: lint errors per pull request, lint rules turned off in code, and the share of AI-built screens that pass the lint on the first run.

---

## Run locally

```bash
pnpm install
pnpm dev          # prototype at http://localhost:3000
pnpm storybook    # Storybook at http://localhost:6006
pnpm lint
pnpm typecheck
```
