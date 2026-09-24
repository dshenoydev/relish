---
title: Resend as the sender — API, pricing, DNS at Cloudflare, Gmail/Yahoo bulk rules, and why Outlook/M365 is not a newsletter tool
queen: 06-growth-email-community
worker: resend-deliverability
date: 2026-09-23
topic_tags: [resend, deliverability, spf, dkim, dmarc, rfc-8058, list-unsubscribe, microsoft-365, postmark, buttondown, kit]
meta_level: base
relish_relevance: high
confidence: high
sources_count: 14
---

## Summary (5 sentences max)
Resend is a good fit: raw `fetch` from a Cloudflare Function, 3,000 emails/month free (100/day), 10 req/s, batch of 100 per call, `Idempotency-Key` with a 24 h window, `scheduled_at`, and Svix-signed webhooks for bounces/complaints [1][2][3][4]. Domain verification needs three DNS records at Cloudflare on a *sending subdomain* (e.g. `news.relish.<tld>`), with DKIM set to DNS-only (grey cloud) [5][6]. Gmail and Yahoo's 2024 rules make SPF+DKIM+DMARC alignment, one-click List-Unsubscribe (RFC 8058) and a <0.3 % spam rate the baseline; Resend adds those headers via `headers` on `/emails` and automatically on Broadcasts [7][8]. Microsoft 365 is explicitly not for newsletters: Exchange Online caps 10,000 recipients/day and 30 messages/minute and Microsoft's own docs say to use a third-party bulk provider [9]. For a list under 5,000 the monthly cost is $0–$20 on Resend; the alternatives worth a second look are Buttondown (editorial, $9–29/mo) and Kit (free to 10k, but you rent the list UI).

## Key findings (bulleted, each with an inline source [n])
- **Send API.** `POST https://api.resend.com/emails` with `from` ("Relish <hello@news.relish…>"), `to` (≤50), `subject`, `html`/`text` (text auto-generated if omitted), `reply_to`, `headers`, `tags`, `scheduled_at` (ISO or natural language) [1]. `Idempotency-Key` header: unique per request, 24 h expiry, ≤256 chars [1]. Batch: `POST /emails/batch`, up to 100 emails per call, no attachments, `scheduled_at` supported, response array index-aligned [2]. Default rate limit 10 req/s per team, 429 beyond [3].
- **Broadcasts vs. raw sends.** Broadcasts (Marketing plan: free to 1,000 contacts, then $40+/mo by contact count, unlimited sends) take a `segment_id`, support `{{{RESEND_UNSUBSCRIBE_URL}}}` and can be created as drafts then sent/scheduled with `send: true` [4][10]. Raw `/emails` on the Transactional plan (free 3,000/mo, Pro $20/mo for 50,000, $0.90 per extra 1,000) requires you to manage unsubscribe yourself but keeps Notion as the single list [10]. For Relish's "Notion is the list" requirement, raw batch sends are the fit; Broadcasts become attractive only if the owner wants a WYSIWYG editor.
- **Webhooks.** Event types include `email.sent`, `delivered`, `bounced`, `complained`, `opened`, `clicked`, `delivery_delayed`, `failed`, `suppressed`, plus contact/suppression events; verify with `svix-id`, `svix-timestamp`, `svix-signature` against the raw body [11][12]. `bounced` and `complained` must write back to Notion/KV as `Status=bounced|complained` so the address is never mailed again.
- **DNS at Cloudflare.** Resend asks for: `MX send 10 feedback-smtp.<region>.amazonses.com`, `TXT send "v=spf1 include:amazonses.com ~all"`, `TXT resend._domainkey p=…` with Proxy status **DNS only** [6]. Resend recommends a subdomain to isolate reputation [5]. Add `TXT _dmarc "v=DMARC1; p=none; rua=mailto:dmarc@…"` and tighten to `p=quarantine` after a month of clean reports.
- **Gmail/Yahoo requirements.** All senders: SPF or DKIM, PTR, TLS, spam rate <0.3 % (aim <0.1 %). Bulk senders (5,000+/day to Gmail): SPF *and* DKIM, DMARC (p=none acceptable), From-domain alignment, one-click unsubscribe with `List-Unsubscribe-Post: List-Unsubscribe=One-Click` and honoured within 2 days [7]. Resend's guide shows adding both headers on `/emails`; the POST endpoint must return 200/202 [8]. Postmaster Tools v2 (Sept 2025) reports compliance status for the primary domain and draws 0.10 %/0.30 % threshold lines [13].
- **Microsoft 365 / Outlook.** Exchange Online: 10,000 recipients/day, 30 messages/minute, plus a Tenant External Recipient Rate Limit (trial tenants capped at 5,000/day); "customers who need to send legitimate bulk commercial email (for example, customer newsletters) should use third-party providers"; no List-Unsubscribe automation, shared reputation with your real mailbox [9]. Google Workspace is similar (2,000 messages/day; 500 external recipients on trial) [14]. Use M365/Gmail only for *replies* to subscribers.
- **Alternatives (small editorial list, 0–5k):**
  | Provider | Price at 1k / 5k subs | Own the list? | API for programmatic sends | Unsub built in | Notes |
  |---|---|---|---|---|---|
  | Resend (transactional) | $0 / $0–20 | Yes (Notion/KV) | Yes, first-class | Headers via code | Dev-first; you build templates |
  | Resend Broadcasts | $0 / $40+ | Yes | Yes | Yes | Contact-count pricing |
  | Postmark | ~$15 / $15–$60 | Yes | Yes | Broadcast stream headers | Superb transactional deliverability |
  | Buttondown | $9 / $29 | Yes, export | Yes | Yes | Indie-editorial vibe; Markdown |
  | Kit (ConvertKit) | $0 to 10k (branding) | Export | Yes | Yes | Full CRM UI; automations paid |
  | Loops | $0 to 1k / $49+ | Export | Yes | Yes | SaaS-oriented |
  | Beehiiv / Substack | $0–$39 / 10 % of paid | Export CSV | Limited | Yes | Discovery network but Notion is not the list |
  (Prices from vendor pricing pages, Sept 2026 [10][15][16].)
- **Warm-up.** A brand-new subdomain should start at tens/day and roughly double weekly while watching bounces (<2 %) and complaints (<0.1 %); Resend's free 100/day cap is an accidental warm-up throttle. Seed-test with mail-tester.com before the first campaign.
- **Design.** Single column ≤600 px, real text (no image-only), a plain-text part, physical mailing address in the footer (CAN-SPAM), visible unsubscribe link *and* headers, preheader text, dark-mode-safe colours (Relish's cream/terracotta needs explicit backgrounds). Digest skeleton: hero article → "Two more worth your time" → "Cook this" recipe → "The latest letter" → footer.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Create a Resend account, verify `news.<domain>`** with the three records above; keep `hello@<domain>` (human replies) on a separate mailbox (Cloudflare Email Routing → Gmail is free for inbound).
2. **Two API keys**: `relish-transactional` (sending access, domain-restricted) used by `functions/api/*` for confirmations, and `relish-campaigns` (sending access, domain-restricted) used only by the campaign Worker; never a full-access key in Cloudflare [17].
3. **Every newsletter send** carries `List-Unsubscribe: <https://…/api/unsubscribe?t=TOKEN>, <mailto:unsub@news…>` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, an `Idempotency-Key` of `${campaignId}:${subscriberId}`, and a `tags: [{name:"campaign", value: campaignId}]` for webhook correlation [1][8].
4. **Webhook endpoint** `functions/api/resend-webhook.js`: verify Svix signature, on `bounced`/`complained` mark the subscriber, on `complained` also alert the owner; store raw events in KV for 90 days.
5. **DMARC**: `p=none` with `rua` for 30 days → `p=quarantine`. Register the root domain in Google Postmaster Tools v2 [13].
6. **Cost curve** (Resend transactional, one weekly digest + per-article sends ≈ 6 sends/month): 0–500 subs = $0; 1k subs ≈ 6k emails → Pro $20; 5k subs ≈ 30k → $20; 20k subs ≈ 120k → $35–$90. Confirmation/transactional volume is negligible.

## Adjacent-field connections (what other domain does this touch?)
- 07-platform-analytics-tech: open/click tracking pixels are optional per domain in Resend; a trust-first brand may disable open tracking and rely on click tags.
- 10-business-strategy-legal: footer address, unsubscribe SLA, and suppression list are legal requirements, not deliverability niceties.
- 04-content-editorial: the digest template forces an editorial decision about what "related" means (tags, tracks).

## Open questions / what we could not verify
- Whether Resend Broadcasts automatically emit RFC 8058 headers (very likely, but the page fetched did not state it explicitly).
- Postmark's current price tiers were not re-fetched; the "~$15" figure is from memory and should be confirmed.
- Resend's default region for the SES relay (US-East) and whether an EU region is selectable on the free plan.

## Sources
[1] Resend Send Email API — https://resend.com/docs/api-reference/emails/send-email — (2026, docs)
[2] Resend Send Batch Emails — https://resend.com/docs/api-reference/emails/send-batch-emails — (2026, docs)
[3] Resend API introduction / rate limits — https://resend.com/docs/api-reference/introduction — (2026, docs)
[4] Resend Create Broadcast — https://resend.com/docs/api-reference/broadcasts/create-broadcast — (2026, docs)
[5] Resend Domains introduction (subdomain recommendation) — https://resend.com/docs/dashboard/domains/introduction — (2026, docs)
[6] Resend Cloudflare DNS guide — https://resend.com/docs/dashboard/domains/cloudflare — (2026, docs)
[7] Google Email sender guidelines — https://support.google.com/a/answer/81126 — (2024–2026, guideline)
[8] Resend: add unsubscribe headers to transactional emails (RFC 8058) — https://resend.com/docs/dashboard/emails/add-unsubscribe-to-transactional-emails — (2026, docs)
[9] Microsoft Learn: Exchange Online limits (sending limits, TERRL, bulk guidance) — https://learn.microsoft.com/en-us/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits — (2026-04, docs)
[10] Resend pricing — https://resend.com/pricing — (2026, pricing page)
[11] Resend webhook event types — https://resend.com/docs/dashboard/webhooks/event-types — (2026, docs)
[12] Resend verify webhook requests (Svix) — https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests — (2026, docs)
[13] Google Postmaster Tools v2 / compliance dashboard — https://support.google.com/mail/answer/14668346 and https://iterable.com/blog/everything-you-need-to-know-about-google-postmaster-tools-for-2025/ — (2025, docs/blog)
[14] Gmail sending limits in Google Workspace — https://knowledge.workspace.google.com/admin/gmail/gmail-sending-limits-in-google-workspace — (2026, docs)
[15] Buttondown pricing — https://buttondown.com/pricing — (2026, pricing page)
[16] Kit pricing (free to 10k) — https://www.emailtooltester.com/en/reviews/convertkit/pricing/ — (2026, blog, vendor-derived)
[17] Resend API key permissions (sending access, domain restriction) — https://resend.com/docs/dashboard/api-keys/introduction — (2026, docs)
