# Relish — the one-pager: takeaways, implementation specs, and what each needs from Amit

**Date:** 2026-09-23 · **Source:** 11 research domains, 80 raw files (~168k words, ~1,400 sources), 2 integrity passes ([README.md](README.md)) ·
**Living archive of asks:** [`prompts.md`](../prompts.md) · **Rules for future sessions:** [`CLAUDE.md`](../CLAUDE.md)

Read Part A for the picture, Part B for what to do this week, Part C for each feature's spec and
what it needs from a human, Part D for the consolidated checklist you can work through in one sitting.

**Ownership (decided 2026-09-24):** Relish belongs to **Diya Shenoy**. Every account, key,
database and automation is created under her accounts; **Amit** is invited as administrator and
does the terminal-side steps. Wherever Part C says "needs from Amit", read it as "needs from the
owner (Diya), with Amit operating". The migration checklist is `docs/HANDOFF-TO-DIYA.md`; the
Notion database links and IDs below are the placeholders in Amit's workspace and will change once
the databases are recreated in Diya's workspace.

---

## Part A — Twelve takeaways

1. **Relish's whitespace is real and specific:** evidence-first + warm + South Asian-first + no supplements/ads. Examine is rigorous and cold; Healthline/Zoe/Huberman are warm and conflicted; HealthifyMe is an Indian app that is now also a GLP-1 channel. Nobody occupies the quadrant. (04, 10)
2. **The current site asserts trust but cannot show it.** Readers judge health sites in seconds by in-page cues and never open "about" pages; the trust bar, grey placeholder photos, dead hero buttons and a form that discards emails are each a trust cost. (01, 10)
3. **Three things on the homepage are FTC exposure today**, not placeholders: the three testimonials, "438 articles / 27 contributors", and fictional credentialed personas (Dr. Mehra RD, Dr. Wei PhD, Mira Solanki RD). Fake testimonials carry civil penalties since Oct 2024. Remove, do not "mark illustrative". (10, 08, 04)
4. **Roughly half the site's numeric claims overstate** in one fixable pattern (association → mechanism, precise numbers without provenance, "full stop" absolutism). Two are unsupported: "slow loss regains less" (Purcell 2014 says no) and "low-carb leaves 15% of every session on the table" (no source exists). (02)
5. **The 1–5 evidence pip conflates certainty, effect size and recommendation.** Split it (GRADE-style certainty + Examine-style effect + "our call"), add a "we don't know" state, and publish `/how-we-grade`. Rate outcomes, never whole diets. (02, 01, 08)
6. **Every URL currently serves an empty HTML shell with a 200.** For YMYL search that is a soft-404 with no author, reviewer, date or citation in the served HTML. Prerender with JSON-LD before writing twenty more articles. (07, 04, 01)
7. **What changes eating behavior is unglamorous:** ≥12 human contacts front-loaded in year one, self-monitoring frequency, if-then plans ("add" beats "remove"), a real person, and a lapse ≠ relapse script. MI is the right register but adds ~0 kg. Streaks, deposits, calorie counters and weight graphs harm exactly this audience. (03, 01)
8. **$320/mo coaching is top-of-market and currently unsupportable** because the named RD is a persona. It works only as a precisely dosed real-RD tier above a $120/mo cohort tier; Massachusetts is title-protection-only (coach habits, never say "dietitian/MNT" without a real RD); Florida-type practice-act states must be gated at checkout. (03, 10)
9. **South Asian readers need different defaults:** diabetes risk at BMI ~23.9 (use waist-to-height), ~70% B12 deficiency among vegetarian Indians, 57% anaemia in Indian women, coconut oil +10 mg/dL LDL, fried snacks/sweets (not dal) as the MASALA risk pattern. The Indian Nutrient Databank (open, recipe-level) is a data moat no US site uses. (05, 02, 09)
10. **Email is the only owned channel; the pipeline must be structurally loop-proof.** Form → Pages Function → Notion → Resend with double opt-in and one-click unsubscribe; Claude drafts, code sends, a human approves in Notion; no send-capable key ever lives in an agent environment; Outlook/M365 is not a bulk sender. (06, 11)
11. **Frontier topics Relish can own:** the GLP-1 food-first companion track, chrononutrition ("last bite ≥3 h before bed"), indoor air from tadka/frying ("a fan, not a detox"), commensality ("who you eat with is a nutrient"), and honest personalization (phenotype beats genotype). The air ↔ hibiscus bridge: shared NO-pathway mechanism is plausible, "hibiscus protects from pollution" is unsupported, say exactly that. (09)
12. **The development process is the team.** CLAUDE.md is advisory, hooks are interlocks, `/evidence-check` (resolve → read → quote → grade → independent audit → human) is the keystone; LLMs fabricate 18–55% of references when allowed to. The research system itself converges on the obvious unless the king steers into foreign fields, which round 2 did. (11)

---

## Part B — The truth pass (this week, no keys needed)

| # | Change | Why | Where |
|---|--------|-----|-------|
| B1 | Delete the three testimonials; replace `CommunitySection` with "Ask Relish" (question inbox → "You asked" column) | FTC 16 CFR 465 | `src/home-part2.jsx` |
| B2 | Replace "438 articles / 27 contributors / 0 fad diets" with non-numeric or live-computed copy | FTC Act §5 | `src/home-part1.jsx` Hero aside |
| B3 | Personas: either recruit real reviewers or present Diya/Anjali/Marcus/Lin as *editorial voices* with no credentials claimed and `reviewedBy: null`; remove "RD/PhD/CSCS" until a real holder signs | §255.3 expert endorsement; state title protection | `src/home-part2.jsx`, `src/creator.jsx`, `src/article.jsx`, `src/config/*.js` |
| B4 | Apply the 13 wording fixes from the claim audit (protein 1.6 plateau/2.2 CI; one fiber number; egg verdict "Half True"; delete "15% of every session"; soften "30 plants"; metabolic adaptation "real but modest") | Accuracy | `src/config/{lean,strength,longevity}.js`, `src/home-part1.jsx` ← [02 claim audit](02-nutrition-science-data/raw/claim-audit-current-site.md) |
| B5 | Retire "Mostly vibes"; scope diet labels to outcomes ("Keto for epilepsy 5, for long-term CVD: we don't know") | Calibration | `src/home-part1.jsx` DIETS |
| B6 | Step 06 of each track becomes the lapse ≠ relapse worksheet; audit every if-then for negations ("I won't eat X" backfires) | Behavior science | `src/config/*.js` |
| B7 | Language lint: remove "junk", "clean", "cheat", "detox", "reset", "crash"; check the tagline's "honest/real" | Moralized food words | site-wide grep |
| B8 | A11y batch: `<nav aria-current>` not `role="tab"`, `prefers-reduced-motion`, remove 6px/11px text, 24px targets, skip link | WCAG 2.2 AA; ADA suits | `src/home-part1.jsx`, `*.css` |
| B9 | Move the medical disclaimer onto track, coaching and calculator pages with ED and emergency resources (ANAD, 988; NEDA helpline is closed) | Harm mitigation | `src/goal.jsx` |
| B10 | Copy the two reviewer agents into your workflow: run `article-reviewer` and `evidence-auditor` on every content edit | Process | `.claude/agents/` (done) |

---

## Part C — Feature implementation specs

Legend: **Status** = shipped in this session / scaffolded / specified. **Effort** S/M/L.

### F-01 · Email signup → Notion Subscribers database — **scaffolded (code done, keys needed)**
**What:** Both forms (homepage `EmailCapture`, goal-page `GoalSignup`) POST to `/api/subscribe`, a Cloudflare Pages Function that creates a row in the Notion **Subscribers** database. Honeypot field included; Turnstile and double opt-in switch on automatically when their env vars exist.
**Files (in repo):** `functions/api/subscribe.js`, `confirm.js`, `unsubscribe.js`, `functions/_lib/{notion,resend,http}.js`, `src/lib/subscribe.js`, `src/lib/useSubscribeForm.js`, `src/welcome.jsx` (+ `/welcome` route), `.dev.vars.example`.
**Notion (created in this session, in your workspace):**
- Page "Relish — Newsletter Ops": https://app.notion.com/p/3e4b647699e88144a635c8a707c16417
- Subscribers DB: https://app.notion.com/p/cbc0deaf66254696ba6968663ff7406b · data source ID `ac4e03ce-a88d-4e1e-9711-f0656fafac93`
- Campaigns DB: https://app.notion.com/p/932d818bfbc34278b719a21ed9afe1a1 · data source ID `db7dc7b1-4a6b-4baf-8f3e-2b6286de08c2`
**Needs from Amit (stage 1, ~10 minutes):**
1. Notion integration: go to https://www.notion.so/profile/integrations → **New integration** → name "Relish site", your workspace, type Internal → Capabilities: Read, Insert, Update content → Save → copy the secret (`ntn_…`).
2. Share both databases with it: open the Subscribers DB → `•••` (top right) → **Connections** → add "Relish site". Repeat for Campaigns.
3. Cloudflare: dash.cloudflare.com → Workers & Pages → your `relish` Pages project → Settings → **Variables and Secrets** → add for Production *and* Preview: `NOTION_TOKEN` (Secret), `NOTION_SUBSCRIBERS_DS_ID` = `ac4e03ce-a88d-4e1e-9711-f0656fafac93`, `NOTION_CAMPAIGNS_DS_ID` = `db7dc7b1-4a6b-4baf-8f3e-2b6286de08c2`.
4. Commit and push this branch (or ask Claude to). Pages detects `functions/` automatically.
5. Test: submit the homepage form with your email → a row appears in Subscribers with Status = confirmed.
**Stage 2 (bot protection, optional, 5 min):** Cloudflare → Turnstile → Add widget (hostname = your Pages domain, mode Managed) → add `VITE_TURNSTILE_SITE_KEY` (plain, Production + Preview) and `TURNSTILE_SECRET` (Secret) → redeploy.
**Stage 3 (double opt-in):** see F-02 step 1–3; once `RESEND_API_KEY`, `EMAIL_FROM`, `SITE_URL` exist, new signups are `pending` until they click the confirmation link.
**Decisions:** keep Notion as mirror and add KV/D1 as system of record later (06 recommends KV at >1k writes/day). Effort remaining: S.

### F-02 · Newsletter send: Notion → Resend, human-approved — **scaffolded (script done, keys needed)**
**What:** `npm run newsletter` reads confirmed subscribers and an Approved campaign from Notion, renders the digest (letter + article + 2 related + recipe), and sends via Resend batch with one-click unsubscribe headers. Defaults to dry run. Five guards: Status=Approved, `DRY_RUN=false`, a dated approval file a human creates, a ledger refusing a slug already Sent, `MAX_RECIPIENTS`. Skill: `/newsletter-send`.
**Files:** `scripts/newsletter/{send,digest}.mjs`, `content/index.json`, `.claude/skills/newsletter-send/SKILL.md`.
**Needs from Amit:**
1. Resend: https://resend.com → sign up (free: 3,000 emails/mo, 100/day) → **Domains** → add `news.<yourdomain>` → it shows 3–4 DNS records.
2. Cloudflare DNS (your zone) → add them: MX `send.news` → `feedback-smtp.<region>.amazonses.com` (priority 10); TXT `send.news` = `v=spf1 include:amazonses.com ~all`; TXT `resend._domainkey.news` = the DKIM value (**proxy off / DNS only**); TXT `_dmarc.news` = `v=DMARC1; p=none; rua=mailto:dmarc@<yourdomain>`. Click Verify in Resend.
3. Resend → API Keys → create **two** sending-only keys restricted to `news.<domain>`: one for the site (confirmation emails) and one for campaigns. Put the first in Pages env `RESEND_API_KEY`; put the second in your local `.dev.vars` as `RESEND_API_KEY` (copy `.dev.vars.example`).
4. Fill `.dev.vars`: `NOTION_TOKEN`, both DS IDs, `EMAIL_FROM="Relish <letters@news.<domain>>"`, `EMAIL_REPLY_TO=<a human mailbox>`, `SITE_URL`, `POSTAL_ADDRESS` (CAN-SPAM requires a physical address; a PO box/CMRA is fine), `DRY_RUN=true`.
5. First run: `npm run newsletter -- --draft protein-explained` → edit Subject + Letter in Notion → `npm run newsletter -- --campaign <id> --test you@…` → when happy: Status=Approved, `DRY_RUN=false`, create `.claude/approvals/newsletter-<YYYY-MM-DD>.approved`, run with `--send`.
**Decisions:** weekly-only for the first 3 months (06 recommends, protects complaint rate) vs per-article; send day/time (default **Tuesday 08:00 ET**, because the goal pages already promise "Tuesday notes" and 03 found a fixed weekday is itself an adherence device); open tracking off (trust-first). Effort remaining: S.

### F-03 · Article-triggered and scheduled sends (automation) — **specified**
**What:** A Cloudflare Worker cron (`7 * * * *` UTC) diffs `content/index.json` against a KV ledger, creates Draft rows in Campaigns for new slugs, creates a weekly Draft on Sundays, and sends only Approved rows through the same guards as F-02. Optional Claude routine (weekly, Notion connector only) writes subject + letter into Draft rows; it never touches Status or Resend. "LLM proposes, code disposes."
**Spec:** [06 orchestration](06-growth-email-community/raw/newsletter-automation-orchestration.md) (decision matrix, guard list, files: `workers/campaigns/src/index.ts`, `wrangler.toml` with `[triggers] crons`, KV `relish-camp`, `SENDING_ENABLED` flag).
**Needs from Amit:** Cloudflare: create Worker `relish-campaigns`, KV namespace `relish-camp` with key `SENDING_ENABLED=false`, add the cron trigger, set secrets (`NOTION_TOKEN`, both DS IDs, campaign `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `DRY_RUN=true`, `MAX_SENDS_PER_DAY=2`, `ALERT_TO`, `POSTAL_ADDRESS`). If you want Claude to draft letters on a schedule: claude.ai/code → Routines → weekly → attach *only* the Notion connector → prompt "write Subject and Letter for Draft campaigns; never change Status". Decision: is the hourly Worker worth it before ~200 subscribers, or is the manual `npm run newsletter` enough? (Recommendation: manual until 200.) Effort: M.

### F-04 · Evidence system: three-signal rating + `/how-we-grade` — **specified**
**What:** Replace the single pip with certainty (1–5, GRADE-mapped), effect (↑ ↓ ↔ with size), and "our call"; add "we don't know"; publish the rubric, the vocabulary (IPCC-style calibrated words), and "what would change our mind" per verdict; reviewer bios written like voir dire (credential, licence, years, conflicts).
**Spec:** [02 evidence grading](02-nutrition-science-data/raw/evidence-grading-systems.md), [01 reading UX](01-product-ux/raw/reading-ux-evidence-display.md), [08 law](08-adjacent-fields/raw/law-evidence-and-disclosure.md).
**Needs from Amit:** decision to adopt the rubric; a named methodology owner (must be a real person). Effort: M.

### F-05 · Content architecture: articles out of JSX, typed schema, citations registry — **specified**
**What:** `src/content/{articles,recipes,contributors,citations,tracks}` with a Zod schema (evidence, `reviewedBy`, `lastReviewed`, `nextReviewDue`, `citations[]` keyed by PMID/DOI, `related[]`, `status`); `citations.json` + `[[cite:DOI]]`; build-time Vancouver rendering via Crossref; `content/index.json` generated, not hand-edited. Notion stays a drafting surface imported by script.
**Spec:** [07 CMS options](07-platform-analytics-tech/raw/content-architecture-cms-options.md), [02 literature tooling](02-nutrition-science-data/raw/pubmed-literature-tooling.md).
**Needs from Amit:** decision JS modules now → MDX later (recommended); free NCBI API key (https://account.ncbi.nlm.nih.gov → API Key Management) and a contact email for polite pools. Effort: M.

### F-06 · Rendering: prerender now, Astro when F-05 lands — **specified**
**What:** Step 1: React Router v7 framework mode with `prerender: true, ssr: false` so every route ships real HTML with per-page `<head>`, JSON-LD (`Article`, `MedicalWebPage.reviewedBy/lastReviewed`, `ProfilePage`, `Recipe`), sitemap, robots, real 404, `_headers` (HSTS, CSP). Step 2: Astro static output with React islands once content is typed.
**Spec:** [07 SEO/rendering](07-platform-analytics-tech/raw/seo-rendering-and-cloudflare-pages.md).
**Needs from Amit:** accept a build change; Google Search Console verification (DNS TXT or HTML file); decision Astro vs stay-in-React. Effort: M (step 1), L (step 2).

### F-07 · Analytics, privacy-first — **specified**
**What:** Cloudflare Web Analytics now (free, no events); Plausible ($9–14/mo, cookieless) for a 20-event funnel (section dwell, TL;DR expand, evidence-pip hover, quiz pick, signup, track entry, coaching CTA). No session replay on health pages. Resend webhooks join campaign stats.
**Spec:** [07 analytics](07-platform-analytics-tech/raw/analytics-privacy-first.md).
**Needs from Amit:** Cloudflare dashboard toggle (Web Analytics → enable for the Pages site); Plausible account + billing, or self-hosted Umami decision. Effort: S.

### F-08 · Legal and policy pages — **specified**
**What:** Privacy (Notion + Resend + Cloudflare + analytics processors, consumer-health-data section), Terms, Medical Disclaimer, Editorial Policy, Contributor & COI, Sponsored Content, Corrections log, Last-reviewed policy, Accessibility statement, "How we make money", AI-use disclosure (`/how-we-write`), WISP (MA 201 CMR 17), breach runbook, coaching agreement + intake screen + state gate.
**Spec:** [10 policies](10-business-strategy-legal/raw/privacy-terms-and-editorial-policies.md), [10 legal must-fix table](10-business-strategy-legal/README.md), [06 email law](06-growth-email-community/raw/email-law-and-consent.md).
**Needs from Amit:** a Massachusetts health-law lawyer for the coaching agreement (~$1–2.5k) and a policy review (~$0.5–1.5k); an insurance broker (professional liability, general, media/E&O, cyber) before the first paid client; LLC hygiene (registered agent, annual report, EIN, business bank); a `privacy@` mailbox. Everything else can be templated by Claude for lawyer review. Effort: M.

### F-09 · "Ask Relish" cited chatbot — **specified (idea stage)**
**What:** One Worker at `/api/ask`; Turnstile + rate limit; Anthropic Messages API with the citations feature; the whole article corpus as custom-content documents under a 1-hour prompt cache (no vector DB under ~300k tokens); answers only from Relish articles, with section-level citations; refer-out triggers; no numbers that measure a person. ~$0.025/query on Sonnet 5.
**Spec:** [07 chatbot](07-platform-analytics-tech/raw/claude-chatbot-rag-with-citations.md), [11 content ops](11-claude-meta-system/raw/content-ops-with-claude.md).
**Needs from Amit:** Anthropic Console account (console.anthropic.com) → API key → set a monthly spend cap (~$100) → store as Cloudflare secret `ANTHROPIC_API_KEY`; model-choice decision; a reviewer for the 60-question golden set. Do after F-05 (needs typed content). Effort: L.

### F-10 · Citation tooling: `/evidence-check` skill + monthly recheck cron — **specified**
**What:** `resolve.mjs` (PubMed E-utilities, Crossref `update-to` retraction flags, OpenAlex `is_retracted`, Unpaywall); the skill enforces resolve → read → quote span → grade → `evidence-auditor` → human; a monthly Cloudflare cron rechecks `citations.json` and opens GitHub issues; "Sources rechecked on <date>" and retraction banners on pages. Do-not-cite list at `00-king/do-not-cite.json`.
**Spec:** [11 skills](11-claude-meta-system/raw/skills-to-author-for-relish.md), [02 literature tooling](02-nutrition-science-data/raw/pubmed-literature-tooling.md).
**Needs from Amit:** NCBI API key (free); GitHub fine-grained token with `issues:write` for the cron; decision on LLM-assisted "does this abstract support this sentence" checks. Effort: M.

### F-11 · Goal-setting and check-ins (the coaching-lite feature) — **specified**
**What:** Three-question localStorage goal picker replaces the dead hero paths and the scroll quiz; each track's six steps become checkable two-week steps with a when/where (if-then) field; weekly "most days" check-in (5 questions, weight hidden by default); printable bad-week script per track; "Week n of ~12" and an explicit off-season/maintenance block. Do-not-build: streaks, calorie counter, weight graphs, deposits.
**Spec:** [03 goal setting](03-coaching-behavior-change/raw/goal-setting-science.md), [01 habit UI](01-product-ux/raw/habit-tracking-progress-ui.md), [08 games](08-adjacent-fields/raw/game-design-and-progression.md).
**Needs from Amit:** nothing for the client-side version; a form backend decision (Pages Function → Notion, like F-01) for check-ins; copy review by a real coach. Effort: M.

### F-12 · South Asian-first tracks, budget layer, food data — **specified**
**What:** A top-level South Asian hub; waist-to-height instead of BMI; B12/iron/ApoB/Lp(a) "ask if this applies" checklist; cost-per-serving and SNAP/HIP flags on recipes; a curated ~2,000-food JSON (USDA FDC + Indian Nutrient Databank) in KV powering a protein calculator, grocery list and "30-groups" (MDD-W) tracker; culturally coded myth cards (MSG, white rice, ghee, "Asians and dairy" with the 2025 retraction as a literacy story).
**Spec:** [05 README](05-equity-culture-identity/README.md), [02 open data](02-nutrition-science-data/raw/open-data-apis-food.md), [09 microbiome](09-innovation-frontier/raw/microbiome-fermentation-and-food-as-ecosystem.md).
**Needs from Amit:** positioning decision (South Asian hub as top-level section); data.gov API key (free, https://fdc.nal.usda.gov/api-key-signup); decision to include IFCT/INDB-derived data with attribution; a physician (MD/DO) reviewer for the bloodwork page; an advisory/community reviewer panel (budget or volunteers). Effort: L.

### F-13 · Content program: formats, calendar, backlog, recipes, lead magnet — **specified**
**What:** Ten fixed formats (Cochrane-PLS-shaped), a 12-week calendar (2 articles + 1 recipe/week on a Foundations spine), a 50-title backlog in Relish's voice, "recipe with reasons" template with `because` lines as claim nodes and non-hideable safety strips (kidney beans, oil reuse, acrylamide), the 22-page myth-busting guide made real (Markdown → PDF in CI), a 9-lesson hidden-curriculum series, the "guideline says X, internet says Y" series (seed oils, alcohol, sweeteners, soy, eggs, vitamin D testing), frontier bets (GLP-1 companion, chrononutrition, indoor air, commensality, water/arsenic in rice).
**Spec:** [04 README](04-content-editorial/README.md), [09 README](09-innovation-frontier/README.md), [08 cooking chemistry](08-adjacent-fields/raw/cooking-chemistry-and-food-science.md).
**Needs from Amit:** decisions on photography vs illustration and on AI images (recommend none on evidence pages); who writes the guide; a food-scientist reviewer contact for tadka/fermentation claims; sign-off on the language lint (it touches the tagline). Effort: ongoing.

### F-14 · Repo hygiene and dev loop — **partly shipped**
**Shipped:** `CLAUDE.md`, `prompts.md`, `.claude/agents/{article-reviewer,evidence-auditor}.md`, `/newsletter-send`, `.claude/settings.example.json` + `hooks/block-placeholders.sh`, `.gitignore` (`.idea/`, `.dev.vars`, approvals, state).
**Specified:** legacy cleanup PR (move root `*.css` into `src/styles/`, fix six imports in `src/main.jsx`, tag `v0-design-export`, delete root `*.jsx`/HTML/uploads); ESLint 9 + Prettier + Vitest route smoke + Playwright/axe + lychee link check + `check-citations.mjs` + GitHub Actions CI; `/evidence-check`, `/new-article`, `/deploy-check`, `/research-sweep` skills; `docs/decisions/` ADRs; cloud routines (weekly citation re-resolve, monthly research sweep, dependency bumps).
**Spec:** [11 dev loop](11-claude-meta-system/raw/dev-loop-and-quality-gates.md), [11 hooks](11-claude-meta-system/raw/hooks-agents-workflows-and-automation.md).
**Needs from Amit:** copy `settings.example.json` → `settings.json` to opt into hooks (needs Git Bash on PATH); GitHub Actions enabled on the repo; decision delete-vs-`legacy/` for root exports; for routines: claude.ai Pro/Max login + install the Claude GitHub App on `dshenoydev/relish`. Effort: M.

### F-15 · Coaching product redesign — **specified**
**What:** Ladder: free library → $8/mo member (tools, templates) → $120/mo 8-person cohort with one RD (dated 8-week runs with an ending, à la Ramadan's adherence container) → $320/mo 1:1 RD tier dosed as intake + 2×30-min video + weekly written + 24-h text → maintenance tier. ESP+SCOFF intake with medical gating and refer-out rules; alliance check at week 4; state-eligibility gate; "we don't have a secret, we have a schedule" copy.
**Spec:** [03 README](03-coaching-behavior-change/README.md), [10 revenue](10-business-strategy-legal/raw/revenue-models-and-unit-economics.md).
**Needs from Amit:** one real RD/LDN under contract (nothing else can ship first); Stripe account; Practice Better or Healthie decision for scheduling/notes; the lawyer from F-08; pricing decision. Effort: L.

### F-16 · Search, related articles, reading list — **specified**
**What:** Pagefind post-build search with facets (track, evidence band, topic, contributor, type); related articles = editorial picks → tag Jaccard → shared-PMID Jaccard; localStorage reading list; front-of-book strip ("new / updated / corrected this week").
**Spec:** [07 search](07-platform-analytics-tech/raw/search-and-navigation.md), [01 README](01-product-ux/README.md).
**Needs from Amit:** nothing (after F-06). Effort: S–M.

---

## Part D — Consolidated checklist: what Diya (owner) does, what Amit (operator) does

Order of operations: do `docs/HANDOFF-TO-DIYA.md` §0–§6 first (password vault, GitHub org,
Cloudflare account, domain, Notion workspace, Resend, Claude account), then this list.

**Accounts to create** (all under Diya's Relish email; invite Amit as admin/member)
| Item | Diya (owner) | Amit (operator) | Feature |
|---|---|---|---|
| Password-manager vault "Relish" | create, share | use for every key | all |
| GitHub org `relish-media` + repo transfer | create org, accept transfer | transfer repo, re-point remote | F-14 |
| Cloudflare account, Pages project, domain | create, invite Amit | configure build, env vars, DNS | F-01, F-06 |
| Notion workspace page "Relish — Newsletter Ops" | create, share with Amit as guest | recreate Subscribers + Campaigns DBs, update IDs in docs | F-01 |
| Resend | sign up, verify domain, mint keys → vault | add DNS records, wire webhook | F-02 |
| Claude Pro/Max + her Notion connector; routines | create; create routines herself | write routine prompts, review PRs | F-03, F-14 |
| Anthropic Console + API key with spend cap | create, set cap → vault | store as Cloudflare secret | F-09, F-10 |
| Plausible (or Umami) | create, billing | install snippet, event taxonomy | F-07 |
| Stripe | create | checkout flow, state gate | F-15 |
| Google Search Console | create, verify via DNS | sitemap submission | F-06 |
| PO box / CMRA address | obtain | put in `POSTAL_ADDRESS` | F-02 |

**Keys and tokens** (Diya mints → vault; Amit installs)
- [ ] Notion internal integration secret → Pages env `NOTION_TOKEN` + `.dev.vars` — F-01
- [ ] Turnstile site key + secret → Pages env — F-01 stage 2
- [ ] Resend: two sending-only keys (site, campaigns) + webhook signing secret — F-02
- [ ] NCBI API key (free) → Actions secret / `.dev.vars` — F-05, F-10
- [ ] data.gov / USDA FDC key (free) → Pages env — F-12
- [ ] GitHub fine-grained token (`issues:write`) → Worker secret — F-10
- [ ] Optional: EPA AirNow key (free) for an AQI banner — 09

**DNS and infrastructure** (Amit, inside Diya's Cloudflare account)
- [ ] `NOTION_*` env vars on the Pages project (Production + Preview) — F-01
- [ ] Resend DNS records on `news.<domain>` (MX, SPF TXT, DKIM TXT DNS-only, DMARC) — F-02
- [ ] Email Routing: `hello@`, `privacy@`, `unsub@` → Diya's mailbox (human-only) — F-02, F-08
- [ ] Cloudflare Web Analytics on — F-07
- [ ] Worker `relish-campaigns` + KV `relish-camp` + Tuesday cron, so sending never needs a terminal — F-03
- [ ] Later: KV `relish-subs` as system of record — F-01 hardening

**Decisions** (Diya decides; Amit or Claude implements)
- [ ] Personas: recruit real reviewers / present as voices without credentials / drop medical-review claims — B3 (blocks F-04, F-15)
- [ ] Weekly-only newsletter for 3 months (recommended) vs per-article too — F-02
- [ ] Send day/time (default Tue 08:00 ET); open tracking off — F-02
- [ ] "Ask Relish" = the human question inbox now (B1); the chatbot (F-09) needs a different name later
- [ ] Adopt the three-signal evidence rubric — F-04
- [ ] Content model: JS modules now, MDX later (recommended) — F-05
- [ ] Rendering: React Router prerender now, Astro later (recommended) — F-06
- [ ] South Asian hub as a top-level section — F-12
- [ ] Photography vs illustration; no AI images on evidence pages — F-13
- [ ] Language lint that touches the tagline ("honest", "real") — B7
- [ ] Delete vs `legacy/` for root-level design exports — F-14
- [ ] Planetary-health stance ("co-benefits, never guilt", no carbon calculator) — 09
- [ ] GLP-1 companion: a track or a branch of Lean — 09

**People to recruit** (Diya)
- [ ] One real RD/LDN (contract) — F-15, and any "reviewed by" byline
- [ ] A physician (MD/DO) reviewer for the bloodwork page — F-12
- [ ] A food-scientist contact for cooking-chemistry claims — F-13
- [ ] A community reviewer panel / advisory board (South Asian, budget-conscious, weight-inclusive readers) — F-12
- [ ] Bilingual reviewer (Hindi/Tamil/Gujarati) if translation starts — 08

**Money** (Diya; approximate)
- [ ] MA health-law lawyer: coaching agreement ~$1–2.5k; policy review ~$0.5–1.5k — F-08
- [ ] Insurance (professional liability, general, media/E&O, cyber) before the first paid client — F-08
- [ ] Plausible $9–14/mo; Resend $0 → $20/mo at ~5k subs; Anthropic ~$60–100/mo when the chatbot ships — F-07, F-02, F-09
- [ ] Photography/illustration budget (~$1.5–3k) — F-13

---

## Part E — Suggested order (first 90 days)
1. **Week 1:** Part B truth pass; F-01 stage 1 (10 minutes of your time; Claude does the rest); commit.
2. **Weeks 2–3:** F-02 (Resend + DNS), first test send to yourself; F-08 policy drafts for lawyer review; F-07 Cloudflare analytics toggle.
3. **Weeks 3–6:** F-05 + F-06 step 1 (typed content + prerender + JSON-LD), F-04 rubric page, F-13 first 6 articles on the Foundations spine, the guide PDF.
4. **Weeks 6–10:** F-11 goal picker + check-ins; F-12 waist-to-height + South Asian hub; F-16 search.
5. **Weeks 10–13:** F-15 only once a real RD is signed; F-03 automation once subscribers > 200; F-09 chatbot once content is typed.
