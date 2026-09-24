---
title: Signup pipeline — React form → Cloudflare Pages Function → Notion database (with Turnstile + double opt-in)
queen: 06-growth-email-community
worker: signup-pipeline
date: 2026-09-23
topic_tags: [cloudflare-pages, pages-functions, notion-api, turnstile, double-opt-in, kv, d1, secrets]
meta_level: base
relish_relevance: high
confidence: high
sources_count: 12
---

## Summary (5 sentences max)
The current `EmailCapture` in `src/home-part2.jsx` only flips a `sent` state; nothing leaves the browser. The cheapest real pipeline that satisfies "email lands in a Notion database" is a Cloudflare Pages Function at `functions/api/subscribe.js` (file-based routing, same repo, no extra hosting) that verifies a Turnstile token, de-duplicates against Notion, creates a page in a Notion data source, and sends a confirmation email through Resend [1][3][5]. Pages Functions take precedence over `_redirects`, so the SPA catch-all keeps working for everything except `/api/*` [2]. Notion is a good *human-readable* store but a poor *system of record* (3 req/s, no unique constraints, eventual consistency), so the recommended design keeps Notion as the owner-facing mirror and puts a small Cloudflare KV/D1 layer in front for idempotency and tokens [4]. Everything here is doable on Cloudflare's free tier and Notion's free plan; the owner's work is four dashboard actions and five secrets.

## Key findings (bulleted, each with an inline source [n])
- **Routing.** A file at `functions/api/subscribe.js` serves `/api/subscribe`; Functions take priority over static assets, and `_redirects` rules are *not* applied to routes a Function matches, so `/* /index.html 200` remains valid for the SPA [1][2]. Exporting `onRequestPost` (not just `onRequest`) restricts the route to POST; other methods 405 automatically [1].
- **Notion API (2025-09-03+).** Pages are created with `POST /v1/pages` whose `parent` is now `{ "type": "data_source_id", "data_source_id": "..." }` (a database can hold several data sources; `database_id` parents still work on single-source DBs but will break if a second source is added) [3]. Querying moved to `POST /v1/data_sources/{id}/query` [3]. Property payload shapes: `email: "x@y"`, `select: {name}`, `date: {start}`, `rich_text: [{text:{content}}]`, `title: [{text:{content}}]` [5]. Headers: `Authorization: Bearer ntn_…`, `Notion-Version: 2025-09-03` (docs currently show `2026-03-11` as latest; pin one and test) [5].
- **Notion limits.** 180 requests/min per connection on free/Plus (≈3 req/s); 429 with `Retry-After`; email property max 200 chars; rich_text 2,000 chars [4]. No uniqueness constraint on the Email property, so duplicates must be prevented in code.
- **Auth/sharing.** Internal integration secrets are minted in the developer portal (`app.notion.com/developers/connections`, historically notion.so/my-integrations); the DB must be explicitly connected via the page's `•••` → Connections menu, and the integration needs "Insert content" capability [5][6].
- **Turnstile.** Client widget yields a token (≤2,048 chars, valid 300 s, single-use); the Function must POST `secret`, `response`, optional `remoteip`, optional `idempotency_key` to `https://challenges.cloudflare.com/turnstile/v0/siteverify` and check `success` and `hostname` [7]. A hidden honeypot field costs nothing and catches dumb bots.
- **Rate limiting.** Workers Rate Limiting binding (`limit: N, period: 10|60`) is best-effort/eventually consistent; fine as a first fence keyed by client IP [8]. A zone-level WAF rate-limiting rule on `/api/subscribe` is the belt to that suspender.
- **Secrets & config.** Dashboard → Settings → Variables and Secrets (mark as *Encrypt*); locally use `.dev.vars` (never committed) and `wrangler pages dev ./dist` [9]. `wrangler.toml` is optional for Pages; if used it must contain `name`, `pages_build_output_dir = "./dist"`, and `compatibility_date`; `[vars]` is for non-secret config only [10].
- **Free-tier headroom.** Workers Free: 100k requests/day, 50 subrequests/request, 10 ms CPU; 5 cron triggers/account [11]. A subscribe call makes ~3 subrequests (Turnstile, Notion query, Notion create) plus 1 (Resend) — well inside.
- **Double opt-in mechanics.** `crypto.randomUUID()` token stored with the row (Status=pending), confirmation link `/api/confirm?t=…`, confirm handler flips Status→confirmed and stamps `Confirmed at`; unconfirmed rows purged after 30 days [derived from 3][5]. Signed tokens (HMAC of email+timestamp) avoid a lookup but cannot be revoked; stored tokens are simpler to reason about at this scale.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Files to create in the repo**
```
functions/api/subscribe.js      POST {email, source, turnstile, hp}  -> 202 {ok:true}
functions/api/confirm.js        GET  ?t=<token>                       -> 302 /welcome
functions/api/unsubscribe.js    GET/POST ?t=<token> (RFC 8058 one-click POST) -> 200
functions/_middleware.js        CORS same-origin, JSON error shaping, security headers
wrangler.toml                   name, pages_build_output_dir="./dist", compatibility_date, [[kv_namespaces]] SUBS
.dev.vars (gitignored)          NOTION_TOKEN, NOTION_DATA_SOURCE_ID, TURNSTILE_SECRET, RESEND_API_KEY, SITE_URL
```
**Notion database "Subscribers" (properties)**: `Email` (email, also the title column can be the email), `Status` (select: pending | confirmed | unsubscribed | bounced | complained), `Source` (select: homepage | article | quiz | guide), `Signed up` (date), `Confirmed at` (date), `Unsubscribed at` (date), `Token` (rich_text), `Consent text v` (rich_text, e.g. "v1-2026-09"), `IP hash` (rich_text, SHA-256 of IP+daily salt), `UA` (rich_text, truncated).

**Function spec (pseudo-JS)**
```js
export async function onRequestPost({ request, env }) {
  if (!request.headers.get("content-type")?.includes("application/json")) return j(415);
  const { email, source = "homepage", turnstile, hp } = await request.json();
  if (hp) return j(202, { ok: true });                       // honeypot: pretend success
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return j(400, { error: "bad_email" });
  const ip = request.headers.get("cf-connecting-ip");
  const { success } = await env.RL.limit({ key: ip });      // rate-limit binding, 5/60s
  if (!success) return j(429);
  const tv = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST",
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: turnstile, remoteip: ip }) }).then(r => r.json());
  if (!tv.success || tv.hostname !== new URL(env.SITE_URL).host) return j(403, { error: "bot" });
  const key = `sub:${email.toLowerCase()}`;
  if (await env.SUBS.get(key)) return j(202, { ok: true });  // idempotent: already known, do not leak existence
  const token = crypto.randomUUID();
  const page = await notion(env, "POST", "/v1/pages", {
    parent: { type: "data_source_id", data_source_id: env.NOTION_DATA_SOURCE_ID },
    properties: {
      Email: { email }, Name: { title: [{ text: { content: email } }] },
      Status: { select: { name: "pending" } }, Source: { select: { name: source } },
      "Signed up": { date: { start: new Date().toISOString() } },
      Token: { rich_text: [{ text: { content: token } }] },
      "Consent text v": { rich_text: [{ text: { content: "v1-2026-09" } }] },
      "IP hash": { rich_text: [{ text: { content: await sha256(ip + env.DAILY_SALT) } }] }
    } });
  await env.SUBS.put(key, JSON.stringify({ token, pageId: page.id, status: "pending" }), { expirationTtl: 60*60*24*30 });
  await env.SUBS.put(`tok:${token}`, key, { expirationTtl: 60*60*24*30 });
  await resendSend(env, { to: email, subject: "Confirm your Relish subscription", html: confirmHtml(`${env.SITE_URL}/api/confirm?t=${token}`) });
  return j(202, { ok: true });
}
```
`confirm.js`: look up `tok:`→`sub:` in KV, PATCH the Notion page (`Status=confirmed`, `Confirmed at`), rewrite the KV record with `status: confirmed` and no TTL, then 302 to `/welcome?guide=1` where the PDF link lives. `unsubscribe.js`: same lookup, set `Status=unsubscribed`, keep the KV row forever as a suppression record. Wrap Notion calls with a 429/`Retry-After` retry (max 3) [4].

**React change (minimal)**: replace the `onSubmit` in `EmailCapture` with `fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, source: "homepage", turnstile: token, hp: hpValue }) })`, render the Turnstile widget (`react-turnstile` or a `useEffect` calling `window.turnstile.render`) in `interaction-only` appearance so it is invisible unless challenged [12], and keep the existing "On its way" state but only after a 202. Add a hidden `<input name="website" tabIndex=-1 autoComplete="off">` honeypot. Copy the "Check spam in five" line — it is now literally true because a confirmation email will arrive.

**Store-of-record decision**: KV (free: 100k reads/day, 1k writes/day) is enough for tokens and idempotency at year-1 scale; if the list passes ~1k writes/day or needs joins (campaign sends per subscriber), move to D1 (SQLite) with `UNIQUE(email)`. Notion remains the owner-visible mirror either way; if Notion is down, subscribe still succeeds (queue the mirror write with `context.waitUntil`).

**Owner (Amit) checklist**
1. Notion: create a "Subscribers" database with the properties above → `•••` → Connections → add the integration. Copy the *data source ID* (Manage data sources → Copy data source ID) [3].
2. Notion: developer portal → New internal integration → capabilities Read + Insert + Update content → copy secret `ntn_…` [6].
3. Cloudflare: Turnstile → Add widget (domain: relish site host, mode Managed) → copy site key (public) + secret key.
4. Cloudflare Pages project → Settings → Variables and Secrets: `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID`, `TURNSTILE_SECRET`, `RESEND_API_KEY`, `SITE_URL`, `DAILY_SALT` (all *Encrypt*), for Production and Preview [9]. Create KV namespace `relish-subs` and bind as `SUBS`; create rate-limit binding `RL`.
5. Commit `functions/` + `wrangler.toml`; Pages picks up Functions on next deploy with no other setting.
6. Decide: is the Turnstile widget acceptable visually (interaction-only is invisible by default)?

## Adjacent-field connections (what other domain does this touch?)
- 07-platform-analytics-tech: the same `functions/` pattern hosts `/api/track` or Cloudflare Web Analytics; KV vs D1 choice is shared with any future "saved articles" feature.
- 10-business-strategy-legal: consent fields (`Consent text v`, `IP hash`) are the evidence trail GDPR Art. 7(1) and CASL demand — see `email-law-and-consent.md`.
- 01-product-ux: the `/welcome` page after confirmation is the natural home for the goal-track picker.

## Open questions / what we could not verify
- Whether the Workers Rate Limiting binding is available to Pages Functions on the Free plan (docs are silent); fallback is a KV counter keyed by IP + minute.
- Notion's latest `Notion-Version` string (`2026-03-11` shown in the reference; `2025-09-03` is the documented data-source cutover). Pin and test against the live workspace.
- Whether `crypto.subtle` SHA-256 of IP is "anonymised enough" under GDPR — it is pseudonymised, not anonymised; treat as personal data.

## Sources
[1] Functions routing — https://developers.cloudflare.com/pages/functions/routing/ — (2026, docs)
[2] Pages redirects: "_redirects are not applied to requests served by Pages Functions" — https://developers.cloudflare.com/pages/configuration/redirects/ — (2026, docs)
[3] Notion API upgrade guide 2025-09-03 (data sources) — https://developers.notion.com/docs/upgrade-guide-2025-09-03 — (2025, docs)
[4] Notion request limits — https://developers.notion.com/reference/request-limits — (2026, docs)
[5] Notion Create a page — https://developers.notion.com/reference/post-page — (2026, docs)
[6] Notion authorization (internal integrations, connections) — https://developers.notion.com/docs/authorization — (2026, docs)
[7] Turnstile server-side validation — https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ — (2026, docs)
[8] Workers Rate Limiting binding — https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ — (2026, docs)
[9] Pages Functions bindings, env vars, secrets, .dev.vars — https://developers.cloudflare.com/pages/functions/bindings/ — (2026, docs)
[10] Pages Wrangler configuration — https://developers.cloudflare.com/pages/functions/wrangler-configuration/ — (2026, docs)
[11] Workers limits (free plan) — https://developers.cloudflare.com/workers/platform/limits/ — (2026, docs)
[12] Turnstile client-side rendering / widget configurations — https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/ — (2026, docs)
