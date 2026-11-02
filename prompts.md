# prompts.md — Relish living archive of objectives, features and prompts

A running record of everything we have asked Claude to build, research, or decide for Relish,
in the owner's words where possible, with status and outcome. Append; never delete. One entry
per objective. Newest at the bottom of each section.

Status legend: `idea` → `researched` → `specified` → `building` → `shipped` → `retired`

---

## How to use this file
- **Add an entry** whenever a new objective, feature, or research direction is stated (by Amit
  or discovered by an agent). Keep the original phrasing in *Ask (verbatim)*.
- **Update status** when something moves. Link the research folder, spec, PR, or commit.
- Claude reads this at session start (see CLAUDE.md) so it never re-proposes what was already
  decided, and never forgets what was asked.
- A future session should be able to reconstruct *why* Relish looks the way it does from this
  file plus `research/`.

---

## 1. Platform & infrastructure objectives

### P-001 · Newsletter signup → Notion database
- **Date:** 2026-09-23 · **Status:** specified → building
- **Ask (verbatim):** "Somebody should be able to sign up for Relish by inputting [their email],
  and they should be automatically routed to a Notion database which collects their email."
- **Research:** `research/06-growth-email-community/`
- **Spec:** `research/ONE-PAGER.md` → Feature F-01
- **Needs from Amit:** Notion internal integration token, share the Subscribers DB with the
  integration, Cloudflare Pages env vars, Turnstile site key (see one-pager).

### P-002 · Claude + Notion + Resend newsletter automation
- **Date:** 2026-09-23 · **Status:** specified
- **Ask (verbatim):** "Set up an automation through Claude with Notion so that, anytime you want
  to send out a newsletter, it fetches all the emails from your Notion database and then uses
  Resend to push an email to all those people."
- **Constraint (verbatim):** "The only problem is that if Claude ever responds to the machine" —
  i.e. no loops, no accidental sends, no auto-replies to inbound mail.
- **Alternative raised:** "things that link to my Outlook that could email" — evaluated in
  research; Outlook/M365 is not suitable for bulk newsletter sending (see 06 README).
- **Research:** `research/06-growth-email-community/` · **Spec:** one-pager F-02

### P-003 · Article-triggered digest email
- **Date:** 2026-09-23 · **Status:** specified
- **Ask (verbatim):** "Every single time I post an article, I want to send out email to everyone
  that follows. ... there's: the article here, a couple more articles that are related, a new
  recipe to try, the latest letter."
- **Also:** "If we could set up co-work to automatically send out email on a certain day, that
  would be good." → scheduled (weekly) mode alongside the on-publish mode.
- **Research:** `research/06-growth-email-community/` · **Spec:** one-pager F-02/F-03

### P-004 · CLAUDE.md as a lessons-learned log
- **Date:** 2026-09-23 · **Status:** shipped (this session)
- **Ask (verbatim):** "Create a Claude.md file to track everything that we learned in this
  session so that future users can avoid making the same mistakes."

### P-006 · Everything under Diya's ownership
- **Date:** 2026-09-24 · **Status:** specified (handoff checklist written; migration pending)
- **Ask (verbatim):** "The true owner of Relish is my sister Diya Shenoy so I'd like for all the
  automations and integrations to live under her account and her Notion and all of that. ... The
  newsletters and all that stuff, and anything that you also found in your research, should
  basically all be routed through her so she can manage everything herself (or at least be set up
  in a way such that she can access it easily and have full edit access)."
- **Output:** `docs/HANDOFF-TO-DIYA.md`, `docs/OWNER-GUIDE.md`, ONE-PAGER Part D as owner/operator,
  CLAUDE.md "Who you are working with". Notion DBs to be recreated in Diya's workspace once she
  shares the page with Amit.

### P-007 · Educator mode for Diya
- **Date:** 2026-09-24 · **Status:** shipped (CLAUDE.md rule + `docs/LEARNING-TO-DEVELOP.md`)
- **Ask (verbatim):** "She's newer to this coding thing so explain to her the meta concepts and
  hidden curriculum of coding, like loop engineering, prompt engineering, how to ask for meta kings
  and queens and subagents essentially, and using Claude in Slack or any of these tips and tricks
  for both. Workflow style, ways of working, tools, or bookmarking things: if there is anything
  that you are typically assuming that a good developer already has, you should give her that sort
  of guidance. Every time you do, remind her that she's receiving it because you're in
  semi-educator mode. If she wants to toggle it off because she feels like she's more experienced,
  then she should be able to tell you that and you should be able to change that as well."
- **Mechanism:** `EDUCATOR_MODE: Diya=on, Amit=off` line in CLAUDE.md; Claude edits it on request.

### P-008 · The Nutrient Atlas (evolutionary + geospatial map of nutrition)
- **Date:** 2026-09-24 · **Status:** shipped to preview (branch `feat/nutrient-atlas`, https://relish-nutrient-atlas.vercel.app; not yet merged into Relish)
- **Ask (condensed, verbatim fragments):** "the evolutionary and geospatial map of nutrition ... on a
  separate branch and deployed to my personal Vercel for now, with the flexibility to be deployed as a
  subpage within Relish later on ... a focus on India ... where are nutrients concentrated, and why is
  that causal? Fish have a ton of omega-3s. Why? ... an atlas of all the micronutrients at the top
  that's drop-downable ... structure ... key reactions ... cell type, cell state, how often ...
  conditional nutrients ... a geothermal [geospatial] map ... causal reasoning as to why certain
  nutrients are scarce in certain areas because of the climate ... evolution ... ethnicity or culture
  may predispose them ... thought experiments ... bacteria, fungi ... circular snapshot [images] ...
  seasons ... civilizations cut off from certain nutrients ... an exhaustive list of every single
  nutrient a human needs and ... would want ... the next protein ... Mediking, Queens, and research
  agents ... look like National Geographic ... voice of David Attenborough ... concise, dropdowns ...
  a second pass over everything to make sure there are no hallucinations, that everything has a link,
  and that there are no empty dropdown bars ... a human body spatial map ... archetypes (gym-goer vs
  thinker) ... civilizations ... how much we need vs what labels say ... nutrient preservation at the
  store ... label accuracy."
- **Follow-up (verbatim):** "one of the big sells of Relish is that it is credible and it has
  recommendations sourced from experts: both experts in psychology ... and experts in nutrition ...
  include the links to all of those sources and associate credibility with them ... match the style
  of Relish ... if you come across any interesting ideas ... add them in."
- **Reframed honestly:** "intellectual vs barbaric civilizations" is not an evidence-based category;
  the atlas tells specific civilizations' documented diet stories instead.
- **Output:** `/atlas` route (`src/atlas/`), data in `src/atlas/data/*.json`, research logs and
  protocol in `research/atlas/`, scripts in `scripts/atlas/` (World Bank + Passarelli 2024 layers,
  Wikipedia images, validator with link check).

### P-009 · Atlas round 2: practical answers, cascades, cells, chemistry, illness
- **Date:** 2026-09-24 · **Status:** shipped to preview (same branch and URL as P-008)
- **Ask (condensed, verbatim fragments):** "How many times a week can I get takeout before I'm
  screwed ... What is the minimum amount of vegetable AKA effort ... how do ethnicity, genetics play
  into the nutrients I need ... is there any other way to tell without getting blood work ...
  people can order rotational, custom meals ... 'I want to live a good life till everything goes
  wrong' ... what are the major nutritional causes of unhappiness ... Gametime decisions: rush to a
  meeting ... snarfing down half my lunch ... How much can I really 'trust my body'? ... How often
  do 'feel fine' and 'I'm about to obtain a chronic condition' overlap? ... case studies of what if
  I contract a particular disease, pathogenic or genetic ... the chemistry side ... pentose
  phosphate pathway, glycolysis ... organizing by cell type ... What happens when you're lacking
  vitamin A? How does the body compensate? ... exhaustively for every case ... a 3D holistic
  approach ... here's what eye cells look like ... drop-down-able, but the skim should still give
  people a good sense."
- **Interpretation:** "3D holistic" was built as an organ → tissue → cell zoom with photographs,
  plus a drawn cell whose compartments light up per pathway, rather than a WebGL model.
- **Corrections to the ask found by research:** "salt appetite" is not a reliable body signal in
  healthy people; there is no evidence-based safe number of takeout meals per week.
- **Output:** plates II Questions, III Gametime, XI Cell atlas, XII Chemistry, XIII Illness; a
  "If you go without it" takeaway and a cascade drop-down in every index entry.

### P-010 · Plan builder: combinable prototypes, knobs, and a month of batch cooking
- **Date:** 2026-09-25 · **Status:** shipped to preview (plate IV of the atlas)
- **Ask (verbatim):** "Now take this one step further and construct prototypes that we can combine.
  The weightlifting thinker is for different things to do. Construct the diet that should go on for
  that particular thing and then we can move knots to commit to different levels and different
  activities. The nutritional plan for that should change too. That should improve the variety of
  nutritional information we should offer, assuming we work twice a week for 4 weeks (so that's 8
  batches of 3 unique meals each and keeping each meal week). Build that."
- **Interpretation:** "knots" = knobs; "work twice a week" = batch-cook twice a week; "keeping" =
  how long each dish keeps. 8 cooking sessions × 3 dishes (morning, midday, evening) = 24 unique
  dishes a month, none repeated. Twice a week matches USDA's 3–4 day leftover rule.
- **Built:** 6 stackable prototypes (weightlifter, runner/rider, thinker, night-shift worker, heat
  worker, walker) with knobs (days, minutes or hours, intensity); personal knobs (sex, age, weight,
  height, goal, diet pattern, exclusions, household size); targets with reasons and evidence grades;
  74-recipe library (44 South Asian, 30 global) whose nutrients are computed from USDA SR Legacy and
  IFCT 2017; portions scaled per person; add-ons to close gaps; shopping list per batch; freeze notes
  when a dish keeps fewer days than its batch; month coverage and an honest gaps panel.
- **Relish policy kept:** no calorie counting. Energy only sizes portions and sits in a drop-down.

### P-011 · Atlas part 4: regions, the bare-minimum three, timing, the table, treats, your body
- **Date:** 2026-09-27 · **Status:** built on `feat/nutrient-atlas`, verification in progress
- **Ask (summary of a long voice-dictated message):** typical foods and gaps by region with
  complementary foods ("if people in Texas don't get enough selenium, what should they eat");
  a bare-minimum rotation of one breakfast, one lunch and one dinner that covers every micronutrient
  for someone lifting; snacking; Ayurveda researched deeply but labelled a pseudoscience with the
  grounded intuitions kept; meal timing (biggest breakfast? nothing 3 h before bed? sugar at night);
  the core message "everybody's body is different, and other bodies are still good models", with
  case studies and self-tracking; mindful eating (water, tea/coffee, chewing, screens, speed,
  temperature, fullness); eating out; treats and the thinking traps before them, as a mini-game;
  nostalgic snacks; ED-safe framing throughout.
- **Built:** `research/atlas/PROTOCOL-4.md`; `regions.json`, `minimum.json` + an LP solver
  (`scripts/atlas/solve-minimum.mjs` → `minimum-solved.json`), `timing.json`, `table.json`,
  `treats.json` (thought-pattern escape room), `models.json` (case studies, 14-day self-experiment
  tracker with no streaks); "Start here" doors under the cover.
- **Honest findings:** the Texas-selenium premise is not supported (US intake ≈ 2× the RDA; Texas's
  real gap is produce). Jakubowicz big-breakfast trials flagged as one group with outsized effects.

### P-012 · Cost as a factor
- **Date:** 2026-09-27 · **Status:** built (`cost.json`, plate "Cost, and eating away from home")
- **Ask:** budget vs not, is it worth it, Indian and convenience stores, cooking large portions
  economically, principles for vacations ("I'm away, I can do whatever").

### P-013 · Part 5: the kitchen plan, creator treats, recipe triage, groceries, household
- **Date:** 2026-09-27 · **Status:** UI built; queens still researching
- **Ask (summary):** short-form creator treats (protein muffins, pancakes, cookies) embedded with the
  recipe; when not to listen to a recipe (AI recipes, halve the oil?, what to skip, what goes first
  when things hit the fan); cook types; is prep worth it; quickest ingredients; a time-vs-cost slider;
  flavours; optional Ayurvedic lean; height/weight scaling; monthly lineups; Notion import; a
  copy-paste Claude prompt that emails before each prep (weekly/biweekly/bimonthly with freezing);
  kitchen and one-time-cost checklist with deal links; prep-frequency and "off the rails" bars;
  starter pantry for people who just moved; allergies; household portions by age; coupon day;
  grocery channel cost-benefit by location. "Somebody should be able to come there and instantly
  understand what the site is about to give them."
- **Decisions:** video = official embeds only (YouTube nocookie on click, TikTok link-out); ingredients
  only from the creator's written recipe, steps in our words; buy links are plain store searches, no
  affiliate tags; Ayurvedic lean is a flavour preference only.
- **Built:** `PROTOCOL-5.md`; plan builder v2 (cook type, cadence twice/weekly/biweekly/monthly,
  time↔money slider, flavours, allergies, household members by age, off-the-rails, coupon day,
  location → Maps links, moved-in pantry); outputs: equipment + pantry checklists, Notion CSV and
  Markdown, shopping CSV, Claude automation prompt.

### P-014 · Mythbusters, fasting and hunger, schedule personas
- **Date:** 2026-09-27 · **Status:** shipped and fact-checked (`PROTOCOL-6.md`); not yet committed
- **Ask:** mythbusters across all of history and recent trends (sleepy-girl mocktail, lemon juice,
  juice cleanses); how often to fast; eat when not hungry? wait when hungry?; how full after a meal;
  heavy breakfast and lunch, not hungry for dinner: skip it? effects? compensatory math? eat the next
  breakfast earlier and space meals out?; personas: the flexible riser, and the commuter with a
  two-hour train each way who packs lunch and dinner.
- **Built:** `myths.json` (85 claims, 8 categories, every one fact-checked); `hunger.json` (17
  sections, 8 scenarios with sourced "math", 6 schedule personas incl. the flexible riser and the
  two-hour commuter). Plates "Mythbusters" and "Hunger, fullness and fasting".
- **Honest findings:** skipping dinner after a heavy breakfast and lunch left 24-hour blood sugar
  unchanged in a chamber study; the body only compensates loosely and over days, not meal to meal.

### P-015 · A rapid, persona-sorted animated tour of the atlas
- **Date:** 2026-10-10 · **Status:** shipped (not yet committed)
- **Ask (verbatim):** "Add an animation to the nutrition atlas screen showing all the different
  features and the main takeaways from each thing, and build it for different personalities. If
  somebody's trying to gain a more aesthetic physique, then they should be most interested in these
  areas. If they're more of a scientist or a curious person, then they may want to look at these
  aspects. If they are a nutritionist or somebody who wants to learn more about nutrition
  specifically, they should look at these aspects. Walk them through the main features of the site
  rapidly with an animation."
- **Built:** `src/atlas/Tour.jsx`, a "Take the tour" button in the nav. Opens a picker for four
  paths — a leaner/stronger look, the mechanism (scientist/curious), nutrition studied properly
  (nutritionist), or just the shape of it (no agenda) — each a 7–8 stop auto-advancing sequence
  (Instagram-story-style progress bars, ~5s/stop, click a bar or use arrow keys to jump) with a
  one-line "why this, for you" angle per stop plus a neutral description, and an "Open this
  section" button that closes the tour and scrolls there. Respects `prefers-reduced-motion`
  (no autoplay; manual next only).
- **Content choices (not fabricated data, just framing of what each plate already contains):**
  physique → plan, minimum, timing, appetite, body, treats, cost. Scientist → index, chemistry,
  cells, world, civilizations, myths, frontier. Nutritionist → index, hunger, regions, minimum,
  groceries, cases, method.

### P-005 · prompts.md living archive
- **Date:** 2026-09-23 · **Status:** shipped (this file)
- **Ask (verbatim):** "Start a prompts.md file so that we can have a living archive of all the
  different objectives that we want and all the features that we wanted developed with you."

---

## 2. Research objectives

### R-001 · Full lay of the land (king → queens → workers)
- **Date:** 2026-09-23 · **Status:** researched
- **Ask (verbatim, condensed):** "I want a [meta] king that manages queens that manage workers.
  The king should steer the queens so they don't get stuck in local minima and continue to
  explore serendipitously different topics. Each queen should own their own topic and structure.
  ... Creating a research folder in this repository and depositing all of that research in a way
  that is both agent- and human-readable. Translating all of that research into a compact
  one-pager. ... meta, double meta, and triple meta trees of knowledge ... the hidden curriculum
  ... adjacent fields like law or art ... This should cover all of human knowledge ... race and
  [ethnicity] ... how does air [relate] to hibiscus in the context of this? ... each folder should
  have its own condensed, summarized README ... an overall README ... a one-pager/compact
  takeaways and implementation slide ... Every feature implementation also has what you basically
  need from me: maybe the API key, maybe it's permission ... and also some steps on how to do that."
- **Output:** `research/README.md`, `research/ONE-PAGER.md`, `research/<01..11>/README.md`,
  `research/<01..11>/raw/*.md`, `research/PROTOCOL.md`
- **Queens:** 01 product-ux · 02 nutrition-science-data · 03 coaching-behavior-change ·
  04 content-editorial · 05 equity-culture-identity · 06 growth-email-community ·
  07 platform-analytics-tech · 08 adjacent-fields · 09 innovation-frontier ·
  10 business-strategy-legal · 11 claude-meta-system

### R-002 · The Claude meta-system as its own research direction
- **Date:** 2026-09-23 · **Status:** researched
- **Ask (verbatim):** "Part of the research would also be the meta system of Claude itself,
  right? Like how we're developing the system itself, it should also be proposing skills and
  Claude MDs, and how you would develop Relish on the coding side, and what systems you use. All
  from the say, 'I'm sitting down, ready, getting ready to develop,' what it should look like."
  "As just one of the maybe queens or directions."
- **Output:** `research/11-claude-meta-system/`

---

## 3. Feature backlog (from research; see ONE-PAGER for specs and needs-from-Amit)

| ID | Feature | Status | Source |
|----|---------|--------|--------|
| F-01 | Real email signup → Notion Subscribers DB (Pages Function; Turnstile + double opt-in switch on with env vars) | scaffolded — code shipped 2026-09-23, needs Notion token + Pages env vars | 06 |
| F-02 | Newsletter send (Notion → Resend) via `npm run newsletter`: dry-run default, approval file, ledger, caps | scaffolded — script + `/newsletter-send` skill shipped, needs Resend + DNS | 06 |
| F-03 | Article-triggered + weekly scheduled sends (Worker cron, KV ledger, optional Claude drafting routine) | specified | 06, 04 |
| F-04 | Three-signal evidence rating (certainty · effect · our call) + `/how-we-grade` page | specified | 02, 01, 08 |
| F-05 | Content architecture: typed content files, citations registry, generated content index | specified | 07, 02 |
| F-06 | Rendering: prerender now (React Router v7), Astro when F-05 lands; JSON-LD, sitemap, `_headers` | specified | 07, 04, 01 |
| F-07 | Privacy-first analytics (Cloudflare Web Analytics now, Plausible for events) | specified | 07 |
| F-08 | Legal/policy pages + coaching agreement + WISP + breach runbook | specified | 10, 06 |
| F-09 | Cited chatbot (Claude API citations feature, prompt-cached corpus) — needs a name other than "Ask Relish" | idea | 07, 11 |
| F-10 | `/evidence-check` skill + monthly citation/retraction recheck cron | specified | 02, 11 |
| F-11 | Goal picker + two-week steps + weekly check-in + bad-week script | specified | 03, 01, 08 |
| F-12 | South Asian hub, waist-to-height, food data (USDA + INDB), budget layer | specified | 05, 02, 09 |
| F-13 | Content program: formats, 12-week calendar, 50-title backlog, recipes-with-reasons, guide PDF, frontier series | specified | 04, 09, 08 |
| F-14 | Repo hygiene + dev loop: CLAUDE.md, agents, skills, hooks, legacy cleanup, CI | partly shipped (CLAUDE.md, 2 agents, 1 skill, hook example) | 11 |
| F-15 | Coaching ladder redesign (member → cohort → real-RD 1:1 → maintenance) with intake screen and state gate | specified — blocked on a real RD | 03, 10 |
| F-16 | Site search (Pagefind), related articles, reading list, front-of-book strip | specified | 07, 01 |
| B-01…B-10 | The "truth pass" (remove fake testimonials/stat/personas, 13 wording fixes, language lint, a11y batch) | specified — no keys needed, do first | see ONE-PAGER Part B |

(Rows get updated by whoever changes status. Add rows as research produces proposals. Full specs and needs-from-Amit: `research/ONE-PAGER.md`.)

---

## 4. Decisions log (things Amit decided, so we don't relitigate)

| Date | Decision | Why |
|------|----------|-----|
| 2026-09-23 | Email store = Notion database (not a hosted ESP audience) | Owner wants to see/own the list in Notion |
| 2026-09-23 | Sender = Resend (not Outlook/M365) | Bulk sending, deliverability, unsubscribe headers |
| 2026-09-23 | Research lives in-repo under `research/` | Agent- and human-readable, versioned |
| 2026-09-23 | Newsletter default send day = Tuesday (pending Amit's confirmation) | Site copy already promises "Tuesday notes"; a fixed weekday is an adherence device (03) |
| 2026-09-23 | Keep ≥10% CPU/RAM headroom before launching agents or scripts | Amit's rule, stated mid-session |
| 2026-09-24 | Diya owns, Amit operates: all accounts/keys/DBs/automations under Diya's accounts; Amit invited as admin | Diya is the true owner and must be able to manage everything herself |
| 2026-09-24 | Educator mode on for Diya by default, off for Amit; toggle by asking | Diya is newer to coding |

## 6. Session log

| Date | Session | Objective | Outcome |
|------|---------|-----------|---------|
| 2026-09-23 | king session (Claude Fable 5.1) | Lay of the land + living docs + newsletter feature | 11 queens, 80 raw files, `research/README.md`, `research/ONE-PAGER.md`, `CLAUDE.md`, this file; F-01/F-02 code scaffolded; Notion Subscribers + Campaigns DBs created; nothing committed (Amit to commit) |
| 2026-10-21 | Amit | Atlas: move preview Vercel → Cloudflare Pages; quick start with auto-built plan, flying-nutrient bar "beyond the Healthy Eating Plate", interlinks + back trail | `npm run deploy:atlas`; `src/atlas/planner/{QuickStart.jsx,planStore.js,quickstart.css}` (quick start and plate VI share one plan state); bar columns and gap notes open the nutrient's index entry; "Back to …" pill + browser Back return to the exact spot; Harvard plate page fetched and cited (`hsph-plate`); uncommitted |
| 2026-10-21 | Amit | Atlas: calmer fly-in (cloud → arc → permanent clickable tokens); garden theme (moving grass, fruit friends that wave and open their nutrient, a margin vine, a nav sprout, 13 Gemini-painted illustrations in mixed print styles); "Ask Relish" chat on Groq with exports to other assistants, Instacart, recipe apps | `src/atlas/garden/`, `public/atlas/garden/*.webp` (manifest `art.js`; plate-frontier has no image yet); `functions/api/{chat,instacart}.js`, `src/atlas/chat/`; Groq key is a Pages secret (prod + preview), model `openai/gpt-oss-120b` (the only large chat model on the key); Instacart needs `INSTACART_API_KEY` or falls back to copy + open; Method plate credits Gemini; uncommitted |
| 2026-10-23 | Amit | "The Short Version": NYT-style scroll story for laypeople on top of the atlas, in Diya's sassy voice (humour by register, no celebrity names), minimal text, things sliding in from the sides, handwritten/fruit lettering, voxel characters and animated clips, checkpoints to check understanding, and exports (meal plan to Notion, AI-coach prompt to ChatGPT/Claude/Gemini, shopping list to notes/Alexa/Amazon/Instacart) | Plan `docs/story-plan.md`; route `/story` (`src/story/`), preview `/` → `/story`; copy `src/story/copy.js` checked by `scripts/story/check-copy.mjs` (every fact paraphrases a data entry, URLs must exist in data refs); export behaviour per `docs/story-exports.md` (Alexa list API closed 2024, Amazon Fresh POST unspecified → search links, Gemini has no prefill); art: 15 Gemini images + 4 Flow (Veo) clips in `public/story/`; progress is a garden bed, not a bar; uncommitted |
| 2026-10-23 | Amit | Delete the old Vercel atlas project; an exhaustive, citable persona set (end users, small use cases, generic/onboarding visitors, partners) ahead of a conversation with a manager about food, focus and meetings | Vercel `relish-nutrient-atlas` deleted; `research/12-personas/` (5 raw files, 79 personas, ~122 sources; all 51 DOIs resolved and title-matched; README with index, coverage-by-surface, asset backlog, decisions; `interview-guide-manager.md`); personas are internal composites, never published as people; uncommitted |
| 2026-10-24 | Amit | Turn the personas into scrollable, animated, practical mini-articles themed on the Boston year (seasons, festivals, vacations as quick reminders, the burnout stretches), exhaustive coverage, searchable; "I'm coming to Relish because…" recommends one article + more; end every article with the AI-coach export, a "some things can't be done by agents" block and a reusable, editable Diya/community/free-consultation block; Gemini art + Flow clips | 56 articles (`src/articles/content/*.json`, 7 writer agents; all 62 end-user personas covered; ~61 new sources link-checked), `/articles` library (finder, month ribbon, search, filters) and `/articles/:slug`; finder also on the homepage under the hero (path cards fill it) and `/home` on the preview; exports per article: checklist (Notion/notes/print/.md), shopping list (share/Alexa/Amazon/Instacart), calendar reminders (.ics/Google), AI-coach prompt (ChatGPT/Claude/Gemini); blocks in `src/content/community.json` (weight line hidden on sensitive articles; CTA href is a placeholder until Diya gives a booking link); 23 Gemini images + 6 Flow clips in `public/articles/`; article pages don't load the 2.8 MB atlas data; uncommitted |
| 2026-10-24 | Amit | "get lean" found nothing and "look good" found menopause: do an exhaustive sweep of how people say things, a king → queens → workers persona sweep for missing practical use cases (incl. people who want to look good; looking good is a side effect of eating well, eating healthy and feeling good), and fill the gaps with research-grounded articles | `research/13-gap-sweep/` (king brief, queens A/U/S/Q, 12 workers, ~240 sources; 61 new personas); 43 new articles (99 total; all 123 end-user personas covered; 197 new sources, 0 dead, DOI titles match); new finder engine (phrase-first matching, stemming, rarity weighting, Hinglish phonetic key, typo repair, honest fallback) over a generated 173-topic / ~3,800-phrase lexicon; safety help cards (crisis 988 + Tele-MANAS 14416, ANAD, medical red flags) in `src/content/safety.json`; tests: 47 golden queries + 12 safety cases + 99% lexicon reach; 8 new Gemini images; Gawash 2023 (retracted) added to do-not-cite; uncommitted |
| 2026-10-27 | Amit | Explore recovery: real life goes off the rails (forgot to prep, need something quick, the fridge spoiled, eating out: how full to eat, where the protein and vegetables are; how to cope when it all derails). An equally deep, exhaustive king → queens → workers search of everything that can go wrong, then an article for each recovery use case, in context | `research/14-off-the-rails/` (king brief; queens K kitchen fails, E eating out, D derailed days, C coping; 12 workers; ~220 failure rows; 47 personas; ~240 sources); 47 new kind=`rescue` articles (146 total; shelf "When it goes off the rails" opens on the hub `back-on-track`; all 170 end-user personas covered; 326 new sources, 0 dead, DOI titles match); new food-money help card (National Hunger Hotline, Project Bread, 211) + ~120 new ED-compensation / food-poisoning / botulism / CO / fasting red-flag safety phrases; help cards now also on the library search; lexicon 230 topics / ~5,100 phrases; tests: 75 golden queries + 22 safety cases + 99% lexicon reach; 9 new Gemini images; uncommitted |
| 2026-10-28 | Amit | (1) NYT-style formatting: big text, images in the background/side/popping up, each scroll adds words, skimmable; research how attention media capture and keep attention and apply it to every article; same article in different voices by age and goal, with a toggle and a first-visit ask. (2) Go-live gap analysis: what's missing, what stops people starting, who tried this before (right/wrong), big-picture lifestyle levers. (3) Landing pages per audience (gym, scientists, dads 40+, high schoolers, athletes…) in their own words; a scientist track (food journeys bite to excretion, genes × geography, drugs vs diet, UPF/soda/alcohol/coffee/Celsius molecularly, unknowns, who funds research); fitness (strength, endurance, hypertrophy, protein, recipes, pantry, party food made at home); sleep × muscle × appetite; deals vs cooking, falling in love with cooking by personality, kitchen safety; side quests (Volo, intramurals, school sports, Ironman ladder) and loving sleep; meta/hidden curriculum (commitment, implementation intentions, Type B ordering out with a budget slider, protein timing, when to trust your body, why believe any of this); mini-games | Research `15-attention-and-voice` (newsrooms, readability & media, attention elsewhere, voices), `16-go-live/b-landscape-and-levers`, `17-audiences` (j journeys, g genes, m drugs, s sleep/unknowns/funding, f fitness, q side quests & sleep, c cooking life, x meta, o ordering out). Big-read engine (`ReadScrolly.jsx`: 22–31px text, beats revealed per scroll, highlighter marks, art beside/corner, 10-second version, progress bar, video pause buttons); every article has beats/marks/skim; 5 voices (Didi, Quick, Easy read, Playful, Deep dive) for all 234 articles with locks (sensitive → Easy only; money → no Playful), checker enforces numbers/helplines; 88 new round-4 articles (234 total, 6 new kinds, 194 personas covered); `/for` audience pages (10); 3 games (Which has more?, Complete the set, budget slider); lexicon 306 topics; finder 95 golden + 22 safety pass; 621 new sources, 0 DOI title problems, 12 dead links fixed (Trader Joe's URL format, CDC move); `docs/go-live-analysis.md`. Corrected beliefs: dal isn't leucine-poor, habits ~2 months, good habits ≠ guaranteed sleep, all-or-nothing backfires, Type A/B weak; uncommitted |
| 2026-10-28 | Amit | What's still missing for the three goals (reliable info that changes a routine; feeling you need a coach like Diya; fun)? Many more mini-games across genres (world-building, RTS, MOBA, exploration, puzzle, matching, memory) with really good, 3D, poppy graphics (Gemini assets OK). Then: a "build your character" Future You (height/weight/activities; effort → who you'll be in 3/6/12 months with off weeks counted; outcome → what it takes), an API activity finder near you (rank, cost filter, three to try + plan B), calendar preview/connection, and "ask a friend" | `/play` arcade: hub with tilting cabinets, sticker book, printable pantry-poster prize; 6 new games (Thali Crush match-3, Twin Plates memory, Order Up! real-time, The Long Way Down exploration canvas, Guard the Night lane defence, Plot Twist isometric garden) + 2 classics; `/you` Future You (CSS-3D voxel avatar, abilities not a body, 24 sourced rates, adherence modelled as our assumption, outcome verdicts, week grid, .ics import/export, Google Calendar links, Web Share friend nudge, Diya block); `functions/api/activities.js` (OSM Overpass/Nominatim, Groq-worded but name-checked). MOBA → single-player lane defence (a MOBA needs multiplayer). Weight is optional, on-device, used only for a protein range; no projected body (hard rule). Gemini sprite sheets failed (org account blocked; /u/1 freezes under CPU load); emoji tokens stand in. Overpass down at deploy time; committed (ee105b3, ffbc68f, 82b3c70) |
| 2026-10-28 | Amit | Commit. Make the site readable by chatbots. Phone feedback: "needs some more clear organization… a clear headline here or there saying what ur acc looking at"; fix strange/overlapping UI; strip text on main pages, clear icons, dropdowns (preview first, expand if interested, still minimal); underlined terms with meaning + connotation + images/links. Then: explicit articles on evolution (what bodies evolved for, how the food industry and eating changed, life expectancy over time, who lives longest, what "cavemen" did for exercise, evolution's timescale) Then: headers better spaced, 3D, cool → more Relish (scrapbooky, food/exercise/sleep, pixely), a custom font, food-related 3D animations/transitions | Pre-render (256 HTML pages, JSON-LD, sitemap, robots, llms.txt + llms-full.txt, .md twins; catch-all removed from `_redirects`); shared `src/ui` kit (TopBar, PageHead, Fold, MoreList, Icon, PixelIcon, RouteTransition) + `docs/ui-mobile.md`; `scripts/ui/phone-shots.mjs`. Phone heights: story 59k→25k px, library 36k→3.6k, atlas 377k→8.6k; 0 sideways scroll, 0 real overlaps on 11 routes; atlas "Â·" fixed at source. Glossary 177 terms (74 fetched authority links, 45 images) + `/glossary`. Look: kraft-paper/washi top bar, pixel keys, Pixelify Sans, pixel food stickers, food-tile route transition. 6 evolution articles (timescale, built to move, how eating changed, food industry, life expectancy, who lives longest) + voices; evidence audit 58/16/1 → fixed. Corrected belief: Indian lifespans weren't long until recently: e0 ≈ 23 in 1911 and even a 20-year-old could expect ~28 more years (MoSPI Table 2.9); 72 today. Arcade/You background lost to CSS chunk order → fixed |
| 2026-11-02 | Amit | v2: trim text (keep the full version), selective visuals; atlas → bite-sized nutrient articles released over time; keep the interactive plate; dial back scroll animations and branching trips; credible not cute; narrow scope; versions on branches with an on-site switcher (easy to disable); ≤6 entities per screen. Then: two worlds (professional ↔ cutesy, every entity has both; first-visit "Make the site cutesy for me!! / No thanks, leave it professional"); a draggable "UV lens" to see the other world; more games with rigor; photo-real images; Blender food cross-sections with nutrients per part; a digestion simulator (3D, chewing/moving/lifting controls, energy ledger, "Sims for nutrition", side quests later); accounts (Google/email → Firebase); domain relish.org.uk | Branch `v2/clean`, tag `v1-scrapbook`; `docs/v2-plan.md` (contract). Worlds = CSS scopes (`data-world`, nearest wins; `<W>`, `WorldImage`, `WorldIcon`; tokens only) so `Lens.jsx` clones the page into the other world; `WorldAsk.jsx`; `VersionSwitch` (VITE_VERSION_SWITCH). New pages: `/` home, `/diya`, `/nutrients` (78, 6 released, 2 per Tuesday via `release.json`), `/plate`, `/foods` (7 Blender cross-sections rendered on Explorer; 133 USDA numbers traced), `/body` (three.js sim, 66 rates, 19 flagged assumptions; corrected belief: kidneys/liver don't clear spare energy, it's stored; glucose in urine only above ~180 mg/dL), `/account` + `/privacy` (Firebase, flag off until config; rules tested 47/47 on the emulator). Reader: skim + folds + Full version, no beat reveals. Arcade 14 games (6 new, sourced). 236/240 article photos (Commons, licences stored; 8 non-free images dropped). Every route ≤6 entities at 390 and 1280 in both worlds; all 12 checks pass. Gaps: cozy nutrient illustrations (no image generator available), a shorter warm voice, Diya's booking link |

---

## 5. Prompt snippets that worked (reusable)

- **Spawn a research queen:** see `research/PROTOCOL.md` + the queen briefs recorded in
  `research/README.md` → "How this research was produced".
- **Fact-check a claim:** "Verdict / best source / suggested wording fix" triplet (used by 02).
