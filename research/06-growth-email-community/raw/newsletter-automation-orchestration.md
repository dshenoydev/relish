---
title: Newsletter automation — triggers, digest builder, and a layered defence against loops and accidental sends
queen: 06-growth-email-community
worker: newsletter-orchestration
date: 2026-09-23
topic_tags: [automation, cron, cloudflare-workers, github-actions, claude-code-routines, notion-webhooks, idempotency, human-in-the-loop, prompt-injection, kill-switch]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 11
---

## Summary (5 sentences max)
The owner's "best scenario" (every new article → email to all followers with the article, two related ones, a recipe and the latest letter; plus a scheduled day) is best served by a **pull model**: a Cloudflare Worker cron reads the site's content index and a "Campaigns" ledger, builds the digest deterministically, and sends only campaigns a human has flipped to *Approved* [1][2]. The LLM's role (Claude Code routine or interactive session) is confined to *drafting* the campaign row in Notion, never holding a send-capable credential — this is exactly the least-privilege / human-in-the-loop guidance for prompt-injection risk [3][4]. Claude Code routines run autonomously in the cloud with every connected connector's write tools enabled by default, at least hourly, and count against the subscription; their fire payloads are wrapped as untrusted data, which is useful but not a substitute for keeping the send key out of reach [5]. Loops are prevented structurally: the sender is a no-reply subdomain, `reply_to` is a human mailbox that no automation reads, and inbound mail can never trigger a send. Idempotency (ledger + Resend `Idempotency-Key`), `DRY_RUN` default, recipient caps and a KV kill switch make an accidental mass send require four independent failures.

## Key findings (bulleted, each with an inline source [n])
- **Trigger options.** (a) GitHub Actions `on: push` with `paths: ["content/articles/**"]` or `schedule:` cron (UTC or IANA `timezone:`; ≥5 min; may be delayed; auto-disabled after 60 days without repo activity on public repos) — secrets live in GitHub [6]. (b) Cloudflare Pages *Deploy Hooks* are inbound (they *start* builds), not outbound notifications, so "on deploy success" needs a Worker to poll or a build-step call [7]. (c) Cloudflare Workers Cron Triggers: 5-field cron in UTC, `scheduled(controller, env, ctx)` handler, 5 triggers/account on Free, testable via `/cdn-cgi/local/scheduled` [1][8]. (d) Notion: integration webhooks (`page.properties_updated` etc., HMAC-signed with the verification token) and database-automation "Send webhook" (paid plan) can fire when `Status` changes [9]. (e) Claude Code routines: cloud cron/API/GitHub triggers, min interval 1 h, no permission prompts, all connectors included unless removed, env vars visible to anyone using the environment; `text` in a fire is wrapped as `<routine-fire-payload>` untrusted data [5]. (f) n8n/Make/Zapier: extra vendor, extra secret store, $20–$30/mo for the volume; not needed.
- **Digest builder (deterministic).** Inputs: `content/index.json` generated at build time (slug, title, dek, tags, track, type ∈ {article, recipe, letter}, publishedAt, url). Rules: related = top-2 by Jaccard overlap on tags, tie-break same track then recency, excluding the featured article; recipe = newest recipe whose slug is absent from the last 8 campaigns' `featuredRecipe`; letter = newest `type=letter`. Render with a template literal (or React Email on Node if built in CI), store rendered HTML + recipient count + hash in the ledger before sending.
- **Ledger (idempotency).** A Notion "Campaigns" DB (Name, Type ∈ {article, weekly, test}, Article slug, Status ∈ {Draft, Approved, Sending, Sent, Failed, Cancelled}, Recipients, Sent at, Resend batch IDs, HTML hash, Approved by) mirrored in KV `camp:<slug>:<type>`. The Worker refuses to send if a KV key exists, and writes the key *before* the first Resend call (crash-safe). Each recipient email carries `Idempotency-Key: <campaignId>:<subscriberId>` (24 h window) so a retry cannot double-send [10].
- **Approval gate.** The cron runs hourly; it *only* sends campaigns whose Status = Approved and whose `Approved by` is a human user. Draft creation (by code on new article, or by a Claude routine that writes copy) never sets Approved. Flipping the select in Notion is the owner's one required action per send. Notion webhook can shorten latency but the hourly poll is the ground truth.
- **Guards.** `SENDING_ENABLED` KV flag (kill switch, checkable without a deploy); `DRY_RUN=true` default in env — a live send requires `DRY_RUN=false` *and* `Status=Approved`; `MAX_RECIPIENTS` (e.g. 1.2× confirmed count) and `MAX_SENDS_PER_DAY=2` circuit breakers; a `TEST_LIST` segment for dry runs; alert email to the owner on any run that would exceed a guard.
- **Inbound firewall.** Sender `Relish <letters@news.<domain>>`; `reply_to: hello@<domain>` routed by Cloudflare Email Routing to the owner's mailbox; no Email Worker, no MCP mailbox connector, and no routine has read access to that inbox. An LLM that can both read an inbox and send mail is the canonical indirect-prompt-injection setup (OWASP LLM01 scenario #5) [3]. Auto-responders off; DMARC on the sending subdomain so spoofed "from us" mail bounces.
- **Credential separation.** The campaign Worker gets a Resend *sending-access* key restricted to `news.<domain>` [11]; Claude routines get *no* Resend key at all — their environment contains only the Notion connector (Campaigns + Content DBs), ideally a Notion integration whose capabilities exclude the Subscribers DB. OWASP: "handle these functions in code rather than providing them to the model" [3].
- **Why LLM is draft-only.** Routines run without approval prompts and any connector tool can write [5]; the model is stochastic; fire payloads or fetched pages can carry injected instructions. The cost of a wrong draft is an edit; the cost of a wrong send is the list's trust and Gmail reputation.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Decision matrix**
| Option | Cost | Setup | Reliability | Human approval | Loop risk | Secrets live in | Needs from Amit |
|---|---|---|---|---|---|---|---|
| a. GitHub Action on push/cron | $0 | S | Med (delays, 60-day sleep) | Possible via `workflow_dispatch` | Low | GitHub | Repo secrets |
| b. Pages deploy → Worker | $0 | M | Med | No | Low | CF | Nothing extra |
| c. **CF Worker cron + KV ledger + Notion approval** | $0–5 | M | High | Yes (Notion select) | Very low | CF | KV, cron, Resend key |
| d. Notion webhook/automation | $0 (webhooks) / paid (automations) | M | Med (public endpoint, retries) | Yes | Low | CF + Notion | Paid plan for automations |
| e. Claude Code routine end-to-end | Subscription usage | S | Low-Med (autonomous, no prompts) | Weak | **High if it holds send key** | Anthropic env | Pro/Max plan |
| f. n8n/Make/Zapier | $20–30/mo | S | Med | Yes | Med | Vendor | New account |

**Recommended path: (c) with (e) restricted to drafting.**
```
[git push article] → Pages build writes content/index.json
        │
        ▼ (hourly, UTC cron "7 * * * *")
[Worker: relish-campaigns]
   1. if !KV.SENDING_ENABLED → exit
   2. diff index.json vs KV seen-slugs → for each new article: create Campaigns row (Draft) + KV camp:<slug>:article=draft
   3. weekly (Sun 12:07 UTC = 8:07 ET): if any content since last weekly → create Draft "weekly"
   4. query Campaigns Status=Approved → for each: guards → render → batch send (100/call, Idempotency-Key) → Status=Sent
   5. any guard breach → Status=Failed + alert email
[Owner in Notion] edits subject/intro (or accepts Claude's draft) → Status=Approved
[Claude routine, optional] weekly: read Content + Campaigns DBs → write subject lines/intro into Draft rows. No Resend, no Subscribers DB.
```
Files: `workers/campaigns/src/index.ts` (scheduled handler), `workers/campaigns/wrangler.toml` (`[triggers] crons = ["7 * * * *"]`, KV `CAMP`, vars `DRY_RUN="true"`, `MAX_SENDS_PER_DAY="2"`), `scripts/build-index.mjs` (generates `public/content/index.json` in `vite build`), `templates/digest.html.js`.

**Owner checklist**
1. Create Notion "Campaigns" DB (properties above) and "Content" DB or accept JSON-in-repo as the content index (decision).
2. Cloudflare: create Worker `relish-campaigns`, KV namespace `relish-camp`, add cron, set secrets `RESEND_API_KEY` (sending-only, domain-restricted), `NOTION_TOKEN`, `NOTION_CAMPAIGNS_DS_ID`, `NOTION_SUBSCRIBERS_DS_ID`; leave `DRY_RUN=true` until the first test list send looks right.
3. Set `SENDING_ENABLED=false` in KV until launch day.
4. Decide the weekly send time (default Sunday 08:00 ET) and whether per-article sends are *also* wanted or weekly-only (recommendation: weekly-only for the first 3 months to protect complaint rate).
5. If using a Claude routine for drafts: create it at claude.ai/code/routines with *only* the Notion connector, weekly, prompt stating "write drafts, never change Status" [5].

## Adjacent-field connections (what other domain does this touch?)
- 11-claude-meta-system: routines/hooks as a general pattern — "LLM proposes, code disposes".
- 07-platform-analytics-tech: `content/index.json` is the same artifact a sitemap, RSS feed and search index need.
- 10-business-strategy-legal: the ledger is also the audit record CAN-SPAM/CASL complaints will ask for.

## Open questions / what we could not verify
- Whether Notion integration webhooks are available on the free plan (database *automations* with webhook actions require a paid plan per help center; integration webhooks appeared free in docs).
- Routines' daily run cap number (docs say it exists and is shown in the dashboard).
- Whether Pages build steps can call a Worker endpoint with a secret (they can via `curl` in the build command, but preview builds must be excluded).

## Sources
[1] Cloudflare Workers Cron Triggers — https://developers.cloudflare.com/workers/configuration/cron-triggers/ — (2026, docs)
[2] Cloudflare Workers limits (cron per account, subrequests) — https://developers.cloudflare.com/workers/platform/limits/ — (2026, docs)
[3] OWASP Top 10 for LLM Applications, LLM01:2025 Prompt Injection — https://genai.owasp.org/llmrisk/llm01-prompt-injection/ — (2025, guideline)
[4] Notion webhooks (X-Notion-Signature) — https://developers.notion.com/reference/webhooks — (2026, docs)
[5] Claude Code routines (triggers, connectors, autonomy, limits, fire payload wrapping) — https://code.claude.com/docs/en/routines — (2026, docs)
[6] GitHub Actions events that trigger workflows (push paths, schedule, workflow_dispatch) — https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows — (2026, docs)
[7] Cloudflare Pages Deploy Hooks — https://developers.cloudflare.com/pages/configuration/deploy-hooks/ — (2026, docs)
[8] Claude Code scheduled tasks comparison (cloud vs desktop vs /loop) — https://code.claude.com/docs/en/scheduled-tasks — (2026, docs)
[9] Notion database automations: webhook actions — https://www.notion.com/help/webhook-actions — (2025, help center)
[10] Resend batch + Idempotency-Key — https://resend.com/docs/api-reference/emails/send-batch-emails — (2026, docs)
[11] Resend API key permissions changelog — https://resend.com/changelog/new-api-key-permissions — (2024, docs)
