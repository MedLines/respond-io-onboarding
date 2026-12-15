# respond.io onboarding: from sign-up to the first reply

A new respond.io user connects a channel, and the first customer message lands in a view that says "Looks Like Your Inbox Is Empty". I fixed that step in a prototype built from a small design system. An AI tool built a second screen from the components and docs, and I corrected it, as [`docs/prompt.md`](docs/prompt.md) records.

| | |
| --- | --- |
| Live prototype | https://respond-io-onboarding.vercel.app |
| Storybook | https://respond-io-onboarding.vercel.app/storybook/ |
| Repo | https://github.com/MedLines/respond-io-onboarding |

**How to try it**

1. Open the prototype. It starts at setup, after sign-up.
2. The **Prototype** panel at the bottom of the screen plays the customer and lists the last 8 analytics events.
3. The Task 3 screen is at `/channels/`.

---

## Task 1. Find the problem

I walked the onboarding on three new trial accounts on 13 and 14 December 2026, 2 times myself on Loom and 3 times with an AI browser agent. The user is a business lead at a small B2C team. The numbers are counts, not success rates.

respond.io gets a lot right: no credit card for the trial, a welcome video that one click closes, and a test by QR code or link on each success screen.

### Issue 1. The first customer message arrives in a view that says the Inbox is empty

**Where.** The Inbox, on the first visit after connecting a channel.

**What goes wrong.** The Inbox opens on Mine: "Looks Like Your Inbox Is Empty". The chat waits in Unassigned, shown only as a small "1". Then a survey, a tour and an AI Agent tip open. The tip covers the reply box.

**Who and why it matters.** Every new user, at the goal moment. In a trial nobody works Unassigned, so a business lead concludes the channel failed.

| Mine says empty, Unassigned has 1 | The chat waits in Unassigned | The AI Agent tip covers the reply box |
| --- | --- | --- |
| ![Mine says empty](docs/evidence/i1-01-mine-says-inbox-empty.png) | ![Chat in Unassigned](docs/evidence/i1-03-chat-waits-in-unassigned.png) | ![AI Agent tip over the reply box](docs/evidence/i1-04-ai-agent-tip-over-reply-box.png) |

### Issue 2. WhatsApp: the Business app route is hard to find

**Where.** Channels, WhatsApp Business Platform (API), the eligibility check.

**What goes wrong.** One answer joins two cases: "a personal WhatsApp account or the WhatsApp Business app". The next screen says "delete that account first", with a blue button. That is Meta's rule for a personal number only. A Business app number can keep the app through Coexistence, but that route is a text link.

**Who and why it matters.** At least 15 of 52 public customer stories describe a move off the WhatsApp Business app. A user who follows the blue button can lose the chats on the phone.

| Two WhatsApp cards, both API | One answer for two cases | "Delete that account first" |
| --- | --- | --- |
| ![Two API cards](docs/evidence/i2-01-catalog-two-whatsapp-api-cards.png) | ![One answer for two cases](docs/evidence/i2-03-one-answer-two-cases.png) | ![Delete the account first](docs/evidence/i2-04-delete-account-first.png) |

### Issue 3. "Connected" is never checked, and the checklist counts the wrong things

**Where.** The channel success screen and the checklist.

**What goes wrong.** No checklist step is the first message or reply. The channel step ticks when setup is saved. On two new accounts the widget got `403 "Organization is in prohibited stage"` for about 15 minutes while the app said "connected".

**Who and why it matters.** A business lead reads "Successfully Connected" and waits. Only 2 of 6 observed ticks matched a real result.

| The channel step ticks before proof | Same minute: the widget gets a 403 | After the first reply: still 2 of 4 |
| --- | --- | --- |
| ![Channel step ticked](docs/evidence/i3-03-channel-ticked-before-proof.png) | ![Widget gets 403](docs/evidence/i3-04-widget-403-account-review.png) | ![Still 2 of 4](docs/evidence/i3-06-still-2-of-4-after-first-reply.png) |

More screenshots: [`docs/evidence/`](docs/evidence/).

### Ranking and the issue I chose

1. **Empty Inbox.** The text is false, every user meets it, and respond.io controls the whole fix.
2. **WhatsApp route.** It can cost data, but my evidence stops at Meta's screens.
3. **"Connected" and the checklist.** It misleads more than it blocks.

I chose issue 1. Its fix needs a true "first message arrived" event, which also fixes the core of issue 3. Issue 2 became the Task 3 screen.

### How to measure it in PostHog

My proposed events, per workspace. The prototype fires them through `src/lib/analytics.ts` and sends nothing.

| Funnel step | Event | Key properties |
| --- | --- | --- |
| 1 | `signup_completed` | `method` |
| 2 | `setup_form_completed` | `customer_places`, `recommended_channel` |
| 3 | `channel_setup_completed` | `channel`, `install_route` |
| 4 | `channel_verified`, the first inbound message | `is_test`, `seconds_since_setup` |
| 5 | `first_conversation_opened` | `source`: `proof_card`, `banner`, `empty_state_link`, `list` |
| 6 | `first_reply_sent` | `seconds_since_message`, `seconds_since_signup` |
| 7 | `lifecycle_stage_set` | `stage`, `from` |
| 8 | `ai_agent_enabled` | `knowledge_source`, `channel` |
| 9 | `teammate_invited` | `count`, `from` |
| side | `first_message_banner_shown`, `deferred_prompt_shown`, `channel_verification_blocked`, `ai_agent_preview_shown`, `video_opened` | view, prompt, reason |

- **The number to move:** the share of new workspaces with a first reply within 24 hours of sign-up. After a 2-week baseline, an A/B test targets a 20% relative lift. The 20% is an assumption.
- **The signal for issue 1:** median time from `channel_verified` to `first_conversation_opened` under 1 minute, and 0 `deferred_prompt_shown` before `first_reply_sent`.
- **Second metric:** the share of replying workspaces that set a Lifecycle stage within 24 hours.
- **Guardrails:** a channel set up in the first session, setup completion, a real customer message within 7 days, trial-to-paid conversion.
- **It worked if** the number rises, the signal holds, fewer channels sit with no `channel_verified` after 24 hours, and no guardrail drops.

---

## Task 2. Build the improvement

The Inbox can only tell the truth if the product knows a message arrived. So the prototype covers the path to that message, in respond.io's layout.

| Route | Screen |
| --- | --- |
| `/` | **Setup**, one screen. Name and website come from the email. The channel pick shows its effect: "We will start you with Website Chat." |
| `/home/` | **Home**. Website Chat gets 4 steps: Connect, Reply, AI Agent, "Put the chat on nilewood.com". Other channels get the first 3. |
| `/improved-step/` | **Inbox**, the fixed step. |
| `/channels/` | **Pick your first channel**, the Task 3 screen. |

### Before and after

| Before: today's Inbox | After: setup |
| --- | --- |
| ![Today: Mine says the Inbox is empty](docs/images/before-inbox-empty.png) | ![After: one setup screen with name and website filled in and the effect of the pick](docs/images/after-setup.png) |
| **After: Home, the message arrived** | **After: the reply sent** |
| ![After: Home with step 1 ticked and step 2 open on the test message](docs/images/after-home-verified.png) | ![After: the Inbox with Delivered under the reply, and the guide at 2 of 4 with the Lifecycle tip open](docs/images/after-inbox-success.png) |
| **After: all done, invite the team** | **After: mobile** |
| ![After: Home says You're all set, with Invite your team above the finished steps](docs/images/after-home-all-done.png) | ![After: Home at 390 px with the test message in the Reply step](docs/images/after-mobile.png) |
| **After: the WhatsApp question (Task 3 flow)** | |
| ![After: Connect WhatsApp, one question as radio rows with What happens next](docs/images/after-channels-whatsapp.png) | |

### What changed and why

- **Proof before "connected".** Step 1 ticks only when the test message arrives.
- **No hunt for the chat.** "Open the chat" opens the Inbox on it. Other views say "1 chat is waiting in Unassigned."
- **A clear reply box, then a visible success.** "Delivered" shows under the reply, and the guide says "2 of 4 done".
- **Lifecycle is an uncounted tip.** respond.io's step ticks when it opens. Ours ticks when a stage is really set.
- **AI Agent on the user's own question.** It shows the answer it would give, with its source. In the prototype that answer is fixed text.
- **The end is a next step.** Home says "You're all set" and opens "Invite your team".

### Main decisions

| Decision | Pattern it took | How it goes further |
| --- | --- | --- |
| Each step ticks on its own event | SleekFlow's test and reply steps | SleekFlow did not tick them after both happened. |
| A test message proves the channel | Wati's "See Wati work in 30 seconds" | The hosted test page needs no website or second phone. |
| Website Chat first | respond.io's FAQ: WhatsApp "may take longer" | Day 1 ends with a verified channel and a reply. |
| The Inbox never moves | SleekFlow opens the new chat | Banners use one reserved row. No popup on day 1. |
| The guide is a side-panel tab | Intercom collapses its checklist | It never covers the chat. |
| AI Agent on the user's question | Intercom: "I'm Fin from Nilewood Home" | It ticks only when the agent is on. |

### Measured

From the first setup screen to the open first chat, not counting the test message.

| Measure | Today | Prototype |
| --- | --- | --- |
| Screens | 12 | 2, or 3 counting the Inbox |
| Clicks | 27 | 5, or 4 if the default channel is kept |

Other counts, such as interruptions, were not measured on the prototype.

### Next, with more time

1. Test with 5 shop owners on today's product and the prototype.
2. Walk WhatsApp with a real number, and build the Coexistence route.
3. Check Arabic and right-to-left layouts.
4. Plan the hosted test page with engineering.

---

## Task 3. Make it reusable

### What `docs/components.md` gives

The set is 5 onboarding components: ChecklistItem, ProgressIndicator, SetupCard, StatusBanner and EmptyState. They share 7 small primitives, such as Button and Icon, so no screen rebuilds them. [`docs/components.md`](docs/components.md) gives the rules, then each component's purpose, "Not for", props, states, accessibility and an example. Tokens live in [`src/tokens/tokens.css`](src/tokens/tokens.css). The lint gate, [`lint/rio-plugin.mjs`](lint/rio-plugin.mjs), blocks one-off values and rebuilt components.

### The second screen: Pick your first channel

[`src/screens/second-screen/`](src/screens/second-screen/), at `/channels/` and `/channels/whatsapp/`. It answers Task 1 issue 2. WhatsApp asks one question, "Where is this number now?", as four radio rows, and a panel shows what happens next. No button leads to deleting an account.

An AI tool built it from the components, docs, lint rules and tokens, without seeing the other screens. The prompt, my 14 corrections and the 15 gaps are in [`docs/prompt.md`](docs/prompt.md).

### How another team adopts it

**Start, today.** There is no package yet. A team copies `src/components`, `src/tokens` and the lint plugin, runs the lint in CI with [`ci.yml`](.github/workflows/ci.yml), and copies [`AGENTS.md`](AGENTS.md) for their AI tools. The plan is one versioned package.

**Get updates.** [`CHANGELOG.md`](CHANGELOG.md) announces every change, with semantic versions. Storybook deploys with each release.

**Ask for a change.** Open an issue with the [Component request](.github/ISSUE_TEMPLATE/component-request.yml) template. The plan is one owner who reviews requests weekly. A part stays in its screen until a second screen needs it.

---

## Run locally

```bash
pnpm install
pnpm dev          # prototype at http://localhost:3000
pnpm storybook    # Storybook at http://localhost:6006
pnpm lint
pnpm typecheck
```
