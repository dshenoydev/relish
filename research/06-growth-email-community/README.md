# Growth, Email & Community Infrastructure
**Queen:** 06-growth-email-community · **Workers:** 6 (executed in-queen; subagent pool was saturated) · **Raw files:** 6

## Why this domain matters for Relish (3 sentences)
Relish currently has an email form that does nothing, a "community" that is copy, and a lead magnet that is a promise; every other domain's output (articles, tracks, coaching) needs a channel it owns to reach people twice. Email is the only distribution channel that is not rented from a platform, and a nutrition audience engages with it above average (opens ~48 %). The owner's requirement is precise — form → Notion → Resend, per-article and scheduled digests, orchestrated with Claude but *never* looping — so this domain's job is to turn that sentence into files, secrets, DNS records and guardrails.

## The map
```
BASE   ── raw/signup-pipeline-cloudflare-notion.md      form → Pages Function → Turnstile → Notion (+KV) → DOI
       ── raw/resend-sending-and-deliverability.md      Resend API/pricing, DNS at Cloudflare, Gmail/Yahoo rules, why not M365
       ── raw/community-platforms-and-moderation.md     Discord/Discourse/Circle/Skool matrix, moderation policy, phases
META   ── raw/newsletter-automation-orchestration.md    triggers, digest builder, ledger, approval gate, loop defence, decision matrix
       ── raw/email-law-and-consent.md                  CAN-SPAM / GDPR-PECR / CASL / COPPA / WA MHMDA, consent record, privacy ops
DOUBLE ── raw/growth-loops-for-editorial-health-sites.md how editorial health lists are actually built (magnets, upgrades, quizzes, referrals, Pinterest)
TRIPLE ── this README §"Meta layers": what postal law, direct-mail history, broadcast licensing and pharmacovigilance teach email
```

## Top 10 takeaways
1. A Cloudflare Pages Function at `functions/api/subscribe.js` is all the backend the form needs; Functions override `_redirects`, so the SPA catch-all survives — [signup-pipeline](raw/signup-pipeline-cloudflare-notion.md).
2. Notion is the owner-facing mirror, not the system of record: 3 req/s, no unique constraint; put KV (later D1) in front for tokens and idempotency — [signup-pipeline](raw/signup-pipeline-cloudflare-notion.md).
3. Use the 2025-09-03+ Notion API shape (`data_source_id` parent, `/v1/data_sources/{id}/query`), or the integration breaks the first time a second data source is added — [signup-pipeline](raw/signup-pipeline-cloudflare-notion.md).
4. Resend free tier (3,000/mo, 100/day) covers year 1; Pro $20 covers 5k subscribers × weekly; send from `news.<domain>` with DKIM on DNS-only, DMARC p=none→quarantine — [resend-deliverability](raw/resend-sending-and-deliverability.md).
5. Microsoft 365/Outlook is not a newsletter sender: 10,000 recipients/day, 30 msg/min, and Microsoft's own docs say use a bulk provider; keep M365/Gmail for *replies only* — [resend-deliverability](raw/resend-sending-and-deliverability.md).
6. One-click unsubscribe (RFC 8058 headers), <0.3 % complaint rate and SPF+DKIM+DMARC alignment are Gmail/Yahoo baseline; every send carries the headers via Resend's `headers` field — [resend-deliverability](raw/resend-sending-and-deliverability.md).
7. "LLM proposes, code disposes": Claude drafts campaign rows in Notion; a deterministic Worker cron sends only `Status=Approved`, behind DRY_RUN, a KV kill switch, recipient caps and an idempotency ledger — [orchestration](raw/newsletter-automation-orchestration.md).
8. Loops are prevented structurally, not by prompting: no-reply sending subdomain, `reply_to` to a human mailbox no agent can read, no send key in any Claude environment — [orchestration](raw/newsletter-automation-orchestration.md).
9. Double opt-in is the burden-of-proof mechanism for GDPR Art. 7 and CASL; it costs 20–60 % of raw sign-ups and returns ~70 % higher opens; the confirmation email must carry no marketing — [email-law](raw/email-law-and-consent.md).
10. No community platform until ~1,000 confirmed subscribers; "Ask the RD" via a Notion form answered in the letter *is* the community and the content — [community](raw/community-platforms-and-moderation.md).

## RECOMMENDED ARCHITECTURE

```
                     relish site (Cloudflare Pages, Vite+React)
  ┌──────────────────────────────────────────────────────────────────────────┐
  │ EmailCapture ──POST /api/subscribe {email,source,turnstile,hp}──┐        │
  │ /welcome (guide PDF link)     /api/confirm?t=   /api/unsubscribe?t=      │
  └────────────────────────────────────────────┬─────────────────────────────┘
                                               ▼
                       functions/api/*.js  (Pages Functions, same repo)
              ┌────────────────────────────────────────────────────────────┐
              │ Turnstile siteverify → rate-limit → KV idempotency          │
              │ → Notion create page (Subscribers, Status=pending, Token)   │
              │ → Resend: confirmation email (List-Unsubscribe headers)     │
              │ confirm: KV tok→sub, Notion PATCH Status=confirmed          │
              │ unsubscribe: GET page / POST one-click → Status=unsubscribed│
              │ resend-webhook: Svix verify → bounced/complained → Status   │
              └───────────┬───────────────────────────┬────────────────────┘
                          ▼                           ▼
             KV  relish-subs (sub:, tok:)     Notion  Subscribers DB (owner-visible mirror)
                                                       Campaigns DB (Draft→Approved→Sent)
                                                       Content DB or public/content/index.json
                                               ▲                     ▲
   git push article ─► Pages build ─► content/index.json             │ owner flips Approved
                                               │                     │
                       Worker relish-campaigns (cron "7 * * * *", UTC)
              ┌────────────────────────────────────────────────────────────┐
              │ SENDING_ENABLED? → new slugs → create Draft campaigns       │
              │ Sunday weekly Draft → Approved campaigns → guards           │
              │ (DRY_RUN, MAX_RECIPIENTS, MAX_SENDS_PER_DAY, ledger key)    │
              │ → render digest → Resend /emails/batch ×100, Idempotency-Key│
              │ → Status=Sent + batch ids; breach → Failed + alert          │
              └────────────────────────────────────────────────────────────┘
   Claude Code routine (optional, weekly): Notion connector ONLY → writes subject/intro into Draft rows.
   Inbound: hello@<domain> via Cloudflare Email Routing → owner's Gmail/Outlook. No agent reads it.
```

**Components**
| Component | Where | Purpose |
|---|---|---|
| `functions/api/subscribe.js`, `confirm.js`, `unsubscribe.js`, `resend-webhook.js`, `_middleware.js` | this repo | capture, DOI, suppression, bounce/complaint sync |
| `wrangler.toml` (`pages_build_output_dir="./dist"`, `compatibility_date`, `[[kv_namespaces]] SUBS`, rate-limit binding `RL`) | this repo | bindings as code; no secrets |
| `.dev.vars` (gitignored) | local | local secrets for `wrangler pages dev ./dist` |
| `scripts/build-index.mjs` → `public/content/index.json` | this repo | content index (slug, title, dek, tags, track, type, publishedAt, url) |
| `workers/campaigns/` (`src/index.ts`, `wrangler.toml` with `[triggers] crons`) | this repo, separate Worker | digest builder + sender, cron |
| `templates/digest.html.js`, `templates/confirm.html.js`, `templates/welcome.html.js` | this repo | email HTML (600 px, text part, footer address, unsubscribe) |
| `content/guides/myth-busting.md` + GitHub Action (Pandoc→Typst) → `public/guides/myth-busting-v1.pdf` | this repo | the lead magnet, made real |
| `docs/privacy-ops.md`, `/privacy`, `/community-rules` pages | this repo | consent text v1, deletion process, rules |
| Notion: Subscribers, Campaigns, (Content), Privacy requests, Ask-the-RD form | Notion workspace | owner-visible state and approval surface |
| KV: `relish-subs`, `relish-camp`; flag `SENDING_ENABLED` | Cloudflare | idempotency, tokens, ledger, kill switch |
| Resend: domain `news.<domain>`, keys `relish-transactional`, `relish-campaigns` (sending-only, domain-restricted), webhook | Resend | delivery |
| Cloudflare Turnstile widget; Email Routing for `hello@` | Cloudflare | bot protection; inbound replies |

**Environment variables / secrets (Pages project → Settings → Variables and Secrets, Encrypt)**
`NOTION_TOKEN`, `NOTION_SUBSCRIBERS_DS_ID`, `TURNSTILE_SECRET`, `RESEND_API_KEY` (transactional key), `RESEND_WEBHOOK_SECRET`, `SITE_URL`, `DAILY_SALT`, `CONSENT_TEXT_VERSION="v1-2026-09"`.
Worker `relish-campaigns`: `NOTION_TOKEN`, `NOTION_CAMPAIGNS_DS_ID`, `NOTION_SUBSCRIBERS_DS_ID`, `RESEND_API_KEY` (campaign key), `FROM="Relish <letters@news.<domain>>"`, `REPLY_TO="hello@<domain>"`, `DRY_RUN="true"`, `MAX_SENDS_PER_DAY="2"`, `MAX_RECIPIENTS_FACTOR="1.2"`, `ALERT_TO=<owner email>`, `POSTAL_ADDRESS`.
Client (public): `VITE_TURNSTILE_SITE_KEY`.

**Owner (Amit) step-by-step checklist**
*Accounts*
1. Resend account (free). 2. Notion workspace (existing) with a developer-portal internal integration. 3. Cloudflare account already owns the Pages project; add Turnstile, KV, one Worker. 4. A CMRA/PO box for the CAN-SPAM footer address. 5. Optional: Google Postmaster Tools, Substack mirror (Phase 2).
*Keys / secrets*
6. Notion: developer portal → new internal integration (Read/Insert/Update content) → copy `ntn_…`. 7. Notion: create Subscribers + Campaigns DBs, `•••` → Connections → add integration; copy each *data source ID*. 8. Cloudflare Turnstile → widget for the site host → site key + secret. 9. Resend → two API keys: sending-only, restricted to `news.<domain>`. 10. Resend → webhook → copy signing secret. 11. Cloudflare → KV namespaces `relish-subs`, `relish-camp`; put `SENDING_ENABLED=false`. 12. Enter all secrets in Pages + Worker settings (Production and Preview; Preview gets `DRY_RUN=true` permanently).
*DNS (Cloudflare zone)*
13. `MX send.<domain> 10 feedback-smtp.<region>.amazonses.com`; `TXT send "v=spf1 include:amazonses.com ~all"`; `TXT resend._domainkey <p=…>` **DNS only**; `TXT _dmarc "v=DMARC1; p=none; rua=mailto:dmarc@<domain>"` (→ `p=quarantine` after 30 clean days). 14. Email Routing: `hello@`, `privacy@`, `unsub@` → owner mailbox.
*Decisions*
15. Weekly-only for the first 3 months, or per-article too? (Recommendation: weekly-only.) 16. Send day/time (default Sunday 08:00 ET). 17. Turnstile invisible (`interaction-only`) vs visible. 18. Content index: JSON-in-repo (recommended now) vs Notion Content DB. 19. Open-tracking on or off (trust-first brand: off; click tags on). 20. Homepage community copy softened until Phase 1. 21. Who writes the 22-page guide, and by when. 22. Whether a Claude routine drafts campaign copy (needs Pro/Max; Notion connector only).

**Feature / content / data proposals**
| Proposal | Type | Effort | Needs from Amit | Raw source |
|---|---|---|---|---|
| Real subscribe pipeline (Functions + Turnstile + KV + Notion + DOI) | feature | M | Notion integration, Turnstile keys, Pages secrets | signup-pipeline |
| Resend domain + two scoped keys + webhook sync | feature | S | Resend account, 4 DNS records | resend-deliverability |
| `content/index.json` build step + campaigns Worker cron + Campaigns DB approval | feature | L | KV, Worker, cron, Campaigns DB, send-day decision | orchestration |
| Claude routine "draft this week's letter" (Notion-only connector) | process | S | Pro/Max plan, routine creation | orchestration |
| Kill switch + DRY_RUN + alert email + audit ledger | policy/feature | S | Nothing (defaults) | orchestration |
| Consent text v1, privacy policy paragraphs, `docs/privacy-ops.md`, 16+ rule | policy | S | Lawyer skim; postal address | email-law |
| Separate store + consent for coaching intake (health data) | policy | M | Decision | email-law |
| Myth-busting guide PDF via Pandoc→Typst in CI | content | M | Writing time or approval for Claude draft | growth-loops |
| Protein-per-dollar PDF content upgrade; printable track protocols | content | S each | Nothing | growth-loops |
| "Which track?" quiz → email result | feature | M | Quiz copy sign-off | growth-loops |
| 5-email welcome series (Resend `scheduled_at`) | feature | M | Copy | growth-loops |
| Pinterest + Substack mirror (Phase 2) | process | M | Accounts | growth-loops |
| DIY milestone referral at ≥1,000 subs | feature | M | Reward decisions | growth-loops |
| "Ask the RD" Notion form → answered in the letter | process | S | Notion form, RD time | community |
| Discourse at ≥1,000 subs; Circle if paid cohorts | feature | L | $12–199/mo, mod volunteers | community |
| Community rules page + FTC/UGC licence terms | policy | S | Nothing | community |

## RISK section
**Loops / unintended sends (the owner's stated fear).** Four independent failures are required for a mass accidental send: `SENDING_ENABLED` must be true, `DRY_RUN` false, a Campaigns row Approved by a human, and the KV ledger key absent. The LLM never holds a send-capable key; routines run autonomously with all connector writes enabled by default, so the routine's environment is scoped to the Notion connector only and its prompt forbids touching Status (see [orchestration](raw/newsletter-automation-orchestration.md)). Reply loops are impossible by construction: the sender is a no-reply subdomain, the reply-to mailbox has no automation reading it, Resend's inbound is not enabled, and Cloudflare Email Routing forwards to a human. Per-recipient `Idempotency-Key` blocks double sends on retry; `MAX_SENDS_PER_DAY=2` blocks a runaway cron. Residual: a human approving the wrong draft — mitigated by the ledger's stored HTML and a mandatory test-list send.
**Spam / reputation.** New domain, no history: warm up under Resend's 100/day free cap; DOI keeps bounces low; suppression sync via webhooks; watch Postmaster v2 compliance (0.10 % / 0.30 % lines). One bad send with a 0.3 %+ complaint rate degrades Gmail delivery for at least a week. Never buy or import lists; never add coaching clients without a tick.
**Legal.** CAN-SPAM footer address and 10-day opt-out; GDPR/CASL provable consent (DOI + consent record); WA MHMDA-style health-data statutes reach nutrition inferences — keep goals/quiz answers out of subject lines and coaching data out of the newsletter store; 16+ rule for COPPA/Art. 8; DPAs with Notion/Resend/Cloudflare are click-through. Not legal advice; lawyer skim before launch.
**Vendor / platform.** Notion API version drift (data sources), Resend pricing changes, Pages Functions free-tier CPU (10 ms) — the subscribe path is I/O-bound and fine, but rendering large digests belongs in the Worker, not in a Function. Geneva-style platform death argues for owning the list and choosing open-source (Discourse) for community.
**Trust.** A trust-first brand that sends a fake "22-page guide" or a "community" that is copy loses more than it gains; Phase 0 is making promises true before growing them.

## Meta layers (triple-meta): what older channels teach email
- **Postal law → the mailbox belongs to the reader.** *Rowan v. U.S. Post Office* (1970) held that an addressee has "sole, complete, unfettered and unreviewable discretion" to stop a sender, and that a mailer's right to communicate "ceases at the mailbox of an unwilling addressee" — the constitutional root of every unsubscribe rule since. The DMA's Mail Preference Service (1971) and the FTC's Do Not Call Registry (2003, 200 M+ numbers, business-relationship exemption 18 months) show industry self-regulation arriving first and statute arriving when self-regulation failed. Lesson: treat suppression as a *right the reader holds*, not a feature you grant; keep the suppression list forever, honour it in hours not days, and never make it harder to leave than to join (GDPR Art. 7(3) says the same in law).
- **Direct-mail history → the list is the asset; the creative is rented.** Catalogue houses learned that response is a function of list quality × offer × creative, in that order; a clean, consented, engaged list beats any subject line. Hence DOI, engagement-based hygiene, and never renting lists.
- **Broadcast licensing → identification and sponsorship disclosure.** Every US broadcaster must identify itself hourly (47 CFR 73.1201) and disclose sponsors (sponsorship-ID rules) to keep a licence granted in "the public interest, convenience, and necessity." Email's equivalents are accurate From/headers, the physical address, and labelled sponsored content — Relish's existing "sponsored content labeled" policy extends naturally to every email. The deeper lesson: a channel that borrows public trust owes periodic, visible accountability (a "last reviewed" date on each digest item; an annual "how we sent this year" note).
- **Pharmacovigilance → treat complaints as adverse-event signals.** FDA's MedWatch is a *spontaneous* reporting system: reports are voluntary, under-reported, and used for *signal detection*, not proof. Spam complaints are the same: a 0.1 % complaint rate is dozens of silent unhappy readers, so treat every `email.complained` webhook as a signal to review the cohort (source page, send type, subject), keep a per-campaign "safety table" (bounces, complaints, unsubscribes, opens) in the Campaigns row, and set threshold alarms (0.1 % warn, 0.3 % halt) exactly as Postmaster does. Pharmacovigilance also teaches *causality assessment*: ask which change (new source, new cadence, new template) preceded the signal before acting.

## Serendipity log
- Notion's data-source split (2025-09) means "share the DB with the integration" is no longer sufficient — the *data source ID* is the key. Anyone else writing Notion code in 07/11 needs this.
- Cloudflare Email Routing + Email Workers make a *receive-only* agent trivial; that is exactly the capability to withhold. Send this to 11-claude-meta-system as a worked example of "capability you can have but must not wire".
- Pinterest's evergreen half-life for recipes resembles library catalogue retrieval more than a social feed; 08-adjacent-fields might chase "recipes as a catalogue with subject headings".
- Interact's 40 % quiz-to-lead rate suggests the goal-track picker (01-product-ux) is a growth surface, not just onboarding.
- MHMDA's reach into "nutrition inferences" collides with 03-coaching's intake design — the two need a joint data map.
- Postmaster's 0.10 %/0.30 % lines and MedWatch signal detection are the same statistical object; a "sender pharmacovigilance" dashboard is a small Worker away.

## Gaps (what we did not get to)
- No hands-on test against the live Notion workspace or a Resend sandbox (no keys); version strings should be verified at implementation.
- Postmark/Loops/Buttondown prices were spot-checked via secondary sources, not all re-fetched from vendor pages.
- Claude Code routines' daily run cap and the exact behaviour of connector scoping per routine were read from docs, not exercised.
- The 22-page guide's editorial content is out of scope (04-content-editorial).
- No A/B evidence for Turnstile's effect on opt-in conversion; interaction-only mode should make it negligible.
