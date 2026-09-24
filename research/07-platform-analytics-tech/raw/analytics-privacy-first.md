---
title: Privacy-first analytics for an editorial + coaching funnel
queen: 07-platform-analytics-tech
worker: analytics
date: 2026-09-23
topic_tags: [analytics, privacy, consent, gdpr, pecr, cnil, plausible, posthog, cloudflare-web-analytics, events, utm, resend]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 13
---

## Summary (5 sentences max)
Relish has zero measurement, and the first question is not "which tool" but "what is allowed without a banner and what do we refuse to collect on a health site." UK PECR treats analytics cookies as non-essential and consent-requiring, and applies to *any* storage or access on the device, not just cookies [1]; France's CNIL grants a consent exemption only for narrowly configured, single-site, IP-truncated, 13-month audience measurement, and notes most large offerings do not qualify [2]. That makes cookieless, aggregate tools (Cloudflare Web Analytics, Plausible, Umami, Fathom) the defensible default and pushes PostHog/GA4 into "only with consent, and never session replay on health pages." Cloudflare's free tool handles SPA route changes but has no custom-event API, so it cannot measure the funnel [3][4]; Plausible or self-hosted Umami can. The event taxonomy below is deliberately small and identity-free; Goodhart's law says the metric you target stops being a measure, so the dashboard leads with completion and signup-per-reader rather than pageviews [12].

## Key findings (bulleted, each with an inline source [n])
- **PECR/ICO**: analytics cookies are not "strictly necessary"; you must "tell people the cookies are there; explain what the cookies are doing and why; and get the person's consent." Regulation 6 covers "anyone who stores information on a user's device or gains access to information… by any method" — fingerprinting included [1].
- **CNIL exemption** conditions: purpose limited to audience measurement/A-B testing, no cross-referencing with other data or sites, single publisher scope, last byte of IP removed, 13-month tracker lifetime, third parties must segregate per publisher; CNIL points to self-hosted Matomo as a compliant configuration [2].
- **CCPA/CPRA** applies only to for-profit businesses with >$25M revenue, or personal info of 100k+ CA residents/households, or 50%+ revenue from selling PI — Relish is far below all three [11].
- **Cloudflare Web Analytics**: available on all plans, no DNS change required, auto-injected on Pages deploys [3]; tracks SPA navigations via the Soft Navigations API, Navigation API, or by patching `history.pushState` [4]; **no custom-event API** (community workaround: push a synthetic `/e/<name>` path) [4].
- **Plausible** (EU-hosted, cookieless, "no need for cookie banners"): Starter $9/mo (10k pageviews, 1 site), Growth $14, Business $19; goals and custom events on all plans, funnels and custom properties on Business+; 30-day trial, no card [5].
- **Fathom**: from $15/mo for 100k pageviews, 50 sites; custom events count against the pageview allowance; 7-day trial requires a card [6].
- **Umami**: MIT self-hostable; Umami Cloud Hobby is free for 100k events/mo, 3 sites, 6 months retention (secondary sources; pricing page did not render for us) [7].
- **PostHog**: free monthly allowance of 1M events, 5k session replays, 1M feature-flag requests, 1,500 survey responses; no card required [8]. Session replay on health pages captures free-text that may be sensitive; it must be masked or disabled — a policy question, not a config default.
- **Resend webhooks**: `email.sent/delivered/bounced/opened/clicked`, `contact.created`…; each request carries `svix-id` (dedupe key); at-least-once delivery with retries at 5s, 5m, 30m, 2h, 5h, 10h; order not guaranteed, sort by `created_at` [9].
- **Goodhart's law** (Strathern's phrasing): "When a measure becomes a target, it ceases to be a good measure" [12] — pageviews and open rates are the canonical vanity metrics; Apple Mail Privacy Protection has made "opens" unreliable anyway (not verified here; treat opens as directional only).

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Phase 0 (this week, needs-from-Amit: Cloudflare dashboard access)**: enable Cloudflare Web Analytics on the Pages project. Free, cookieless, no banner; gives visits, paths, referrers, countries, Core Web Vitals [3].
2. **Phase 1 (needs-from-Amit: Plausible account, ~$9–14/mo, or a decision to self-host Umami on a $5 VPS)**: add Plausible for custom events and goals. No banner needed under Plausible's cookieless model; still publish a privacy notice describing it (ICO requires transparency even where consent is not the basis) [1][5].
3. **Event taxonomy** (`object_action`, snake_case; properties never include free text, email, or quiz answers tied to an identifier):
   - `article_view` {slug, evidence_score, contributor, track, read_minutes}
   - `article_scroll` {slug, depth: 25|50|75|100}
   - `tldr_expand` {slug} · `evidence_pip_open` {slug, score} · `jump_click` {slug, section} · `citation_click` {slug, citation_id, pmid}
   - `myth_card_flip` {myth_id} · `diet_rating_open` {diet}
   - `quiz_start` · `quiz_pick` {question_id, option_index} (never the option text) · `quiz_complete` {result_track}
   - `signup_submit` {placement: hero|footer|article_end|track, source_slug} · `signup_confirm`
   - `track_enter` {track} · `step_expand` {track, step} · `resource_download` {track, resource_id}
   - `coaching_cta_click` {track, placement} · `coaching_inquiry_submit` {track}
   - `ask_open` · `ask_query` {grounded: true|false, refer_out: true|false} (never the question text) · `search_query` {result_count} (never the query string)
4. **Dashboard spec (weekly)**: readers (unique visits); top articles by *completion* (scroll 100 / article_view); signup rate by placement; coaching CTA CTR and inquiry rate by track; quiz completion; search-zero-result count; chatbot refer-out rate. Pageviews appear last.
5. **UTM discipline**: `utm_source` = platform (newsletter, instagram, substack), `utm_medium` = channel type (email, social, referral), `utm_campaign` = `YYYY-MM-slug`, `utm_content` = link position. Keep a link-builder spreadsheet; never put UTMs on internal links (they reset attribution).
6. **Newsletter join**: a Pages Function/Worker endpoint receives Resend webhooks, verifies the signature, dedupes on `svix-id`, and writes `{event, email_hash, campaign, ts}` to Cloudflare D1 (hash the email with a server-side salt; never store raw addresses in analytics) [9]. Join to site events only at campaign level (UTM), not per person.
7. **Data-minimisation policy** (write it down): no session replay on `/articles/*`, `/ask`, quiz or coaching pages; no health answers stored with identifiers; analytics retention 13 months max; EU visitors get the same cookieless treatment so no geo-banner logic is needed.
8. **GA4**: skip. Consent Mode, EU transfer questions and setup cost buy nothing Plausible cannot give at this scale.

## Adjacent-field connections (what other domain does this touch?)
- 06-growth-email-community: UTM scheme and the Resend webhook join are the growth team's instrumentation.
- 10-business-strategy-legal: privacy notice, retention schedule, and the "no replay on health pages" rule belong in the policy pack.
- 01-product-ux: `tldr_expand`, `evidence_pip_open`, `jump_click` are the product's hypotheses in metric form.

## Open questions / what we could not verify
- Umami Cloud allowances are from third-party summaries; the pricing page returned only its title [7].
- Whether Plausible's daily-rotating hashed identifier satisfies the CNIL exemption specifically was not confirmed against a CNIL list; CNIL names Matomo as the reference configuration [2].
- Cloudflare Web Analytics retention and exact metric list are not on the pages we fetched [3].

## Sources
[1] ICO — Guide to PECR: cookies and similar technologies — https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/ — (2026, guideline)
[2] CNIL — Sheet n°16: use analytics on your websites and applications — https://www.cnil.fr/en/sheet-ndeg16-use-analytics-your-websites-and-applications — (guideline)
[3] Cloudflare Web Analytics get started — https://developers.cloudflare.com/web-analytics/get-started/ — (2026, docs)
[4] Web Analytics for SPAs — https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/ — (2026, docs); custom-event gap corroborated by https://community.cloudflare.com/t/web-analytics-add-sendpageview-method/232273 (forum)
[5] Plausible pricing — https://plausible.io/#pricing — (2026, pricing page)
[6] Fathom pricing — https://usefathom.com/pricing — (2026, pricing page)
[7] Umami Cloud FAQ — https://docs.umami.is/docs/cloud/faq — (2026, docs); allowances via https://productanalytics.tools/tools/umami/ (secondary)
[8] PostHog pricing — https://posthog.com/pricing — (2026, pricing page)
[9] Resend webhooks introduction — https://resend.com/docs/dashboard/webhooks/introduction — (2026, docs)
[10] Pages Functions — https://developers.cloudflare.com/pages/functions/get-started/ — (2026, docs)
[11] California AG — CCPA — https://oag.ca.gov/privacy/ccpa — (2026, statute summary)
[12] Goodhart's law — https://en.wikipedia.org/wiki/Goodhart%27s_law — (encyclopedia)
[13] Vite env variables (why no secrets in client analytics config) — https://vite.dev/guide/env-and-mode — (2026, docs)
