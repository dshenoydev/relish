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

---

## 5. Prompt snippets that worked (reusable)

- **Spawn a research queen:** see `research/PROTOCOL.md` + the queen briefs recorded in
  `research/README.md` → "How this research was produced".
- **Fact-check a claim:** "Verdict / best source / suggested wording fix" triplet (used by 02).
