---
title: SEO, rendering strategy and Cloudflare Pages for a YMYL health library
queen: 07-platform-analytics-tech
worker: seo-cf
date: 2026-09-23
topic_tags: [seo, ymyl, eeat, prerender, ssg, astro, react-router, cloudflare-pages, workers, structured-data, core-web-vitals]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 18
---

## Summary (5 sentences max)
Relish is a client-only React SPA whose `_redirects` rule (`/* /index.html 200`) makes every URL — including nonsense ones — return the same empty shell with HTTP 200, which Google explicitly flags as the soft-404 pattern and which delays indexing behind its render queue [1]. For "Your Money or Your Life" health content Google gives extra weight to visible, verifiable authorship, reviewer and date signals (E-E-A-T; "trust is most important") [2], and those must be in the served HTML plus JSON-LD, not injected after hydration. The cheapest fix inside the current stack is React Router framework-mode prerendering (`ssr:false, prerender:true`); the better fix for a content library is Astro static output with React islands [3][4][5]. Cloudflare's own docs now steer new projects from Pages to Workers Static Assets, which supports the same `_headers`/`_redirects` files plus cron, queues and image resizing that Pages lacks [8][9]. A per-page HTML site also unlocks Pagefind search, OpenGraph previews and Article/Recipe/ProfilePage rich results [6][7].

## Key findings (bulleted, each with an inline source [n])
- Google crawls, then queues pages for rendering in evergreen Chromium; the queue "can take longer" than seconds. "Server-side or pre-rendering is still a great idea because it makes your website faster for users and crawlers, and not all bots can run JavaScript." SPAs should use the History API (not fragments) and must avoid soft 404s by redirecting to a real 404 or injecting `<meta name="robots" content="noindex">` [1].
- E-E-A-T: Experience, Expertise, Authoritativeness, Trust; "Is it self-evident to your visitors who authored your content?"; AI-assisted production should be "self-evident… through disclosures"; YMYL topics get "even more weight" on strong E-E-A-T [2].
- Google's rich-result gallery (updated June 2026) supports Article, Recipe, Breadcrumb, Organization, Profile page, Q&A; HowTo is absent and no medical types are listed [6]. Recipe rich results require `image` and `name`; recommended `author, prepTime, cookTime, totalTime, nutrition.calories (needs recipeYield), recipeIngredient, recipeInstructions, recipeCategory, recipeCuisine, keywords, datePublished` [7]. schema.org `MedicalWebPage` (health-lifesci extension) adds `medicalAudience` and inherits `lastReviewed` and `reviewedBy` — useful for machine-readable review metadata even without a Google rich result [10].
- **React Router v7+ framework mode**: `prerender: true` (or a path list/function) emits `[url].html` + `[url].data`; with `ssr:false` you get a fully static deploy, and a partial prerender list generates `__spa-fallback.html` for the `_redirects` fallback [3]. `vite-react-ssg` (241 stars) supports React Router v6 data routers with `getStaticPaths`, but its own README points v7 users to the built-in SSG [4]. Vike (0.4.x) supports `prerender: true` per page with `onBeforePrerenderStart()` for dynamic routes and has a Cloudflare Pages guide [5].
- **Astro** content collections + `@astrojs/react` islands render every article as HTML at build; React 18 components port as-is [see content-architecture raw].
- **Cloudflare `_headers`**: max 100 rules, 2,000 chars/line, `:splat`/`:name` placeholders, `!` detaches a header; headers are *not* applied to Pages Functions responses [11]. **`_redirects`**: 2,000 static + 100 dynamic rules, codes 301/302/303/307/308, `200` = proxy/rewrite; docs warn "proxying may harm SEO due to duplicate content" [12].
- **Pages → Workers**: the migration guide (updated 2026-09-22) says migration "is often a straightforward process"; `pages_build_output_dir` → `assets.directory`, `not_found_handling: "single-page-application"` must be set explicitly, `run_worker_first` for API routes; Pages lacks Durable Objects, Cron Triggers, Tail Workers, Email Workers, Image Resizing, Queue consumers; Workers lacks Early Hints and custom domains outside Cloudflare zones [8]. In Workers Static Assets, navigation requests can skip the Worker entirely (compat date ≥ 2025-04-01), and a prerendered file, if present, is served instead of the SPA fallback [9].
- **Pages platform**: Functions live in `/functions` with file-based routing and `onRequest(context)`; advanced mode uses `_worker.js` [13]. Limits: 500 builds/month free, 1 concurrent build, 20-minute timeout, 20,000 files, 25 MiB/file, unlimited preview deployments; Functions requests count against the Workers plan quota [14]. Rollbacks to any prior production deployment are instant [15]. Web Analytics auto-injects its beacon on the next Pages deploy once enabled, but fails if assets send `Cache-Control: public, no-transform` [16].
- **Images**: Cloudflare Images free tier = 5,000 unique transformations/month, then $0.50 per 1,000; $5/100k stored, $1/100k delivered [17].
- **Fonts**: Relish loads four Google Font families. web.dev: use two `preconnect` hints for Google Fonts, WOFF2 only, `font-display: swap` for branding and `optional` for body text, limit families/weights; self-hosting only wins with CDN + HTTP/2 [18].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Stop shipping soft-404s**: any route not in the content graph must return a real 404 page (Astro `404.astro`, or RR7 `__spa-fallback` + a 404 route with `noindex`). Keep `_redirects` for legacy paths only (e.g. `/article → /articles/protein-explained 301`).
2. **Rendering decision**: move to Astro static output (per-page HTML, content collections, islands). Fallback if the king prefers minimal change: React Router v7 framework mode with `ssr:false, prerender:true` — same repo, same components, static HTML per route [3].
3. **Per-page `<head>`**: title, meta description, canonical, OpenGraph/Twitter card with a generated OG image; JSON-LD `Article` (+ `MedicalWebPage` `reviewedBy`/`lastReviewed`), `Person` for contributors with `hasCredential`/`jobTitle`/`sameAs` on a `ProfilePage`, `Organization` on home, `BreadcrumbList` everywhere, `Recipe` for recipes with the full recommended set [6][7][10].
4. **Visible trust block** on every article: author + credentials, reviewer + credentials, published/last-reviewed/next-review dates, evidence score with a link to the rubric, "how this was written (AI-assisted drafting disclosed)" — this satisfies E-E-A-T's Who/How/Why in HTML, not just in JSX [2].
5. **Generate `sitemap.xml` and `robots.txt`** at build (Astro `@astrojs/sitemap`); submit to Google Search Console (needs-from-Amit: domain verification).
6. **`public/_headers`** with immutable caching for `/assets/*` (Vite fingerprints filenames), security headers (see security raw), and no `no-transform` on HTML so Web Analytics injection works [11][16].
7. **Plan the Workers move** when Functions grow (chatbot, newsletter webhooks, nightly Notion import via Cron Triggers, which Pages cannot run) [8]. Keep `wrangler.jsonc` in the repo from day one.
8. **Fonts**: cut to two families (one serif, one sans) plus mono for chips; add the two preconnects; `font-display: swap` on display faces, `optional` on body [18].

## Adjacent-field connections (what other domain does this touch?)
- 04-content-editorial: the visible trust block and JSON-LD are the technical shape of the editorial review policy.
- 06-growth-email-community: OpenGraph cards decide whether shared links get clicks; sitemap + prerender decide whether organic search exists at all.
- 10-business-strategy-legal: AI-assistance disclosure text needs a legal/voice review.

## Open questions / what we could not verify
- Whether Google currently uses `MedicalWebPage` as a ranking/eligibility signal — it is not in the rich-results gallery [6][10]; treat as hygiene, not a lever.
- Whether Cloudflare will formally deprecate Pages; the docs only say Workers has "a distinctly broader set of features" [8].
- Node version pinning for Pages builds (`NODE_VERSION`) was not on the fetched build-configuration page; confirm before relying on a specific Node major.

## Sources
[1] JavaScript SEO basics — https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics — (2026, docs)
[2] Creating helpful, reliable, people-first content (E-E-A-T) — https://developers.google.com/search/docs/fundamentals/creating-helpful-content — (2026, docs)
[3] React Router pre-rendering — https://reactrouter.com/how-to/pre-rendering — (2026, docs)
[4] vite-react-ssg — https://github.com/Daydreamer-riri/vite-react-ssg — (2026, repo)
[5] Vike pre-rendering — https://vike.dev/pre-rendering — (2026, docs)
[6] Structured data gallery — https://developers.google.com/search/docs/appearance/structured-data/search-gallery — (2026, docs)
[7] Recipe structured data — https://developers.google.com/search/docs/appearance/structured-data/recipe — (2026, docs)
[8] Migrate from Pages to Workers — https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/ — (2026-09-22, docs)
[9] Workers Static Assets SPA routing — https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/ — (2026, docs)
[10] schema.org MedicalWebPage — https://schema.org/MedicalWebPage — (schema, docs)
[11] Pages `_headers` — https://developers.cloudflare.com/pages/configuration/headers/ — (2026, docs)
[12] Pages `_redirects` — https://developers.cloudflare.com/pages/configuration/redirects/ — (2026, docs)
[13] Pages Functions get started — https://developers.cloudflare.com/pages/functions/get-started/ — (2026, docs)
[14] Pages limits — https://developers.cloudflare.com/pages/platform/limits/ — (2026, docs)
[15] Pages rollbacks — https://developers.cloudflare.com/pages/configuration/rollbacks/ — (2026, docs)
[16] Web Analytics get started — https://developers.cloudflare.com/web-analytics/get-started/ — (2026, docs)
[17] Cloudflare Images pricing — https://developers.cloudflare.com/images/pricing/ — (2026, docs)
[18] Best practices for fonts — https://web.dev/articles/font-best-practices — (web.dev, docs)
