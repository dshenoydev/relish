# Platform, Analytics & Technical Architecture
**Queen:** 07-platform-analytics-tech · **Workers:** 6 (subagent concurrency cap was hit, so the queen executed all six worker briefs directly with web research) · **Raw files:** 6

## Why this domain matters for Relish (3 sentences)
Relish's promise — every claim cited, every article reviewed, dated and scored — is currently invisible to machines: content is hard-coded JSX, every URL returns the same empty shell with HTTP 200, and nothing is measured. For YMYL health content Google explicitly weights visible, verifiable authorship and review signals, and a client-only SPA hides all of them behind a render queue while serving soft-404s by design. The platform decisions below turn the editorial policy into a typed content schema, per-page HTML, structured data, search, a citation-grounded assistant and a privacy-first measurement layer — all on the Cloudflare account Relish already deploys to, at near-zero recurring cost.

## The map (a tree: base → meta → double-meta → triple-meta topics, with file links)
- **base — how the site is built and served**
  - Rendering: SPA vs prerender/SSG vs Astro; Cloudflare Pages vs Workers Static Assets; `_headers`/`_redirects`; images; fonts → [raw/seo-rendering-and-cloudflare-pages.md](raw/seo-rendering-and-cloudflare-pages.md)
  - Content storage: MDX-in-Vite, Astro content collections, Notion, Keystatic, Sanity, Contentful, Payload, Decap → [raw/content-architecture-cms-options.md](raw/content-architecture-cms-options.md)
  - Search and navigation: Pagefind, Orama, Vectorize; facets; related articles; bookmarks → [raw/search-and-navigation.md](raw/search-and-navigation.md)
- **meta — how the site is measured, questioned and protected**
  - Analytics tools, consent law (PECR, CNIL, CCPA), event taxonomy, Resend join → [raw/analytics-privacy-first.md](raw/analytics-privacy-first.md)
  - "Ask Relish": Messages API citations, prompt caching economics, guardrails, evaluation → [raw/claude-chatbot-rag-with-citations.md](raw/claude-chatbot-rag-with-citations.md)
  - Threat model, secrets, CSP, Turnstile, rate limits, dependencies, backups → [raw/security-privacy-legal-tech.md](raw/security-privacy-legal-tech.md)
- **double-meta — the incentives and history around these choices**
  - Why bespoke CMSs die (Vox Chorus 2008→2023) and why content-as-data outlives renderers (NYT Scoop) → content-architecture raw
  - Why "cookieless" is a legal position, not just a feature, and why vanity metrics survive (Goodhart) → analytics raw
  - Why health-assistant guardrails are an editorial product, not a filter (NEDA "no numbers" rule) → chatbot raw
- **triple-meta — lessons imported from foreign fields**
  - Library science: Ranganathan's facets → content facets; authority control → contributor/citation collections; the reference interview → the assistant's clarifying turn → search raw, chatbot raw
  - Aviation and organisational sociology: do-confirm checklists and Vaughan's normalization of deviance → pre-deploy checklist and content-integrity job → security raw
  - Newspaper CMS history: separate content from rendering; never fund a CMS as a product → content-architecture raw

## TARGET ARCHITECTURE (current → next → later)

**Current (as of 2026-09-23).** Vite 5 + React 18 + react-router 6 client-only SPA; six routes; content in `src/article.jsx` (`ARTICLE` object), `src/config/{lean,strength,longevity}.js`; `public/_redirects` = `/* /index.html 200`; no `_headers`, no meta/OG tags, four Google Font families; Cloudflare Pages git deploy; no Functions, analytics, email, search or backend.

**Next (4–8 weeks, no new vendors beyond Cloudflare + one analytics tool).**
1. *Content layer*: `src/content/` with `articles/`, `recipes/`, `contributors/`, `citations/`, `tracks/` validated by a Zod schema (evidence 1–5, `reviewedBy`, `lastReviewed`, `nextReviewDue`, `citations[]` keyed by PMID, `related[]`, `status`). Notion is a drafting surface imported by script, never fetched at build (rate limits, 1-hour image-URL expiry).
2. *Rendering*: **Astro static output** with the existing React components as islands (`client:visible` for quiz, tweaks panel, evidence-pip popovers, chatbot). Per-page `<head>`: title, description, canonical, OG image, JSON-LD (`Article` + `MedicalWebPage` review fields, `ProfilePage`/`Person` with credentials, `BreadcrumbList`, `Recipe`, `Organization`). Real `404.astro`; `_redirects` shrinks to legacy 301s. Sitemap + robots at build; Search Console verified.
3. *Search*: Pagefind post-build with facets (track, evidence band, topic, contributor, type); build-time related-articles JSON (editorial first, then tag + shared-PMID Jaccard); reading list in `localStorage`.
4. *Measurement*: Cloudflare Web Analytics (free, auto-injected) immediately; Plausible (or self-hosted Umami) for the event taxonomy; no banner needed for cookieless aggregate tools; written data-minimisation rules (no replay on health pages, no query/answer text in analytics).
5. *Hygiene*: `public/_headers` (HSTS, CSP report-only → enforced, immutable `/assets/*`), fonts cut to two families + mono and self-hosted, Renovate, GitHub push protection, UptimeRobot, accessibility statement, pre-deploy checklist.

**Later (when traffic or features demand).**
6. *Move the project from Pages to Workers Static Assets* (same `_headers`/`_redirects`; adds Cron Triggers, Queues, Durable Objects, Image Resizing that Pages lacks) once any of the following ships: nightly Notion import, Resend webhook ingestion to D1, or the chatbot.
7. *"Ask Relish" v1*: one Worker at `/api/ask`; Turnstile + rate-limit binding; Messages API via AI Gateway; whole corpus as custom-content documents under a 1-hour prompt cache; citations rendered as chips → article section → PMID. ~$0.025–0.065 per query depending on model; Console spend cap. v2 adds a PubMed E-utilities tool; v3 adds Vectorize retrieval past ~300k corpus tokens.
8. *Recipes* as a first-class collection with Google Recipe rich-result fields; Cloudflare Images for transformations (5k/month free).
9. *Optional editor GUI*: Keystatic in GitHub mode on the same files if a second editor appears. No hosted headless CMS unless the team grows past two.

## Migration decision: stay Vite SPA + prerender, or Astro?

**Decision: migrate to Astro (static output, React islands), with React Router v7 framework-mode prerendering as the sanctioned fallback if the king wants a smaller first step.**

Reasoning:
- *The problem is structural, not cosmetic.* The `/* /index.html 200` rule means every URL is a soft-404 and every trust signal (author, reviewer, date, citations) is absent from served HTML — exactly what Google says to avoid for JS sites and what E-E-A-T on YMYL topics rewards. Any fix needs per-page HTML, so the question is only *which* prerenderer.
- *Astro is built for this content shape.* Content collections give the Zod-validated evidence schema, `reference()` links (article → contributor → citations), `render()` for MDX, and per-page `<head>` control for free; Pagefind, sitemap and OG generation are first-party or one-line integrations. The existing 3k lines of JSX port unchanged as islands (React 18 supported); CSS files port verbatim.
- *React Router v7 prerender is viable but leaves gaps.* It produces static HTML per route (`ssr:false, prerender:true`) inside the current stack, but content validation, MDX, related-articles and structured data would all be hand-rolled; `vite-react-ssg` explicitly points v7 users to React Router's built-in SSG, and vike is 0.4.x. It is the right *interim* if a full framework move is deferred.
- *Cost of being wrong is low.* The schema and the content files are framework-agnostic; if Astro were abandoned the JSON/MDX and JSON-LD survive. The Vox Chorus lesson applies in miniature: do not build a bespoke content pipeline in Vite that must then be maintained forever.
- *Cloudflare direction agrees.* Astro is a Pages framework preset and Workers Static Assets supports its output; the Pages→Workers move is independent of this decision.

## Top 10 takeaways (each one line, each linked to a raw file)
1. Every Relish URL currently returns an empty shell with HTTP 200 — the soft-404 pattern Google tells SPAs to avoid; prerender or move to Astro ([seo](raw/seo-rendering-and-cloudflare-pages.md)).
2. YMYL E-E-A-T is technical: author, reviewer, dates and disclosure must be in served HTML plus JSON-LD (`Article`, `MedicalWebPage.reviewedBy/lastReviewed`, `ProfilePage`) ([seo](raw/seo-rendering-and-cloudflare-pages.md)).
3. Adopt a typed content schema now (articles, recipes, contributors, PMID-keyed citations, tracks); Notion drafts are imported, never live-fetched (180 req/min, 1-hour image URLs) ([cms](raw/content-architecture-cms-options.md)).
4. Skip hosted CMSs: Contentful's free tier bars commercial use and jumps to ~$300/mo; Sanity is fine but unnecessary; Keystatic on git files if a GUI is ever needed ([cms](raw/content-architecture-cms-options.md)).
5. Cloudflare Web Analytics is free and handles SPA navigations but has no custom events; Plausible ($9–14/mo, cookieless, EU-hosted) carries the funnel taxonomy ([analytics](raw/analytics-privacy-first.md)).
6. UK PECR requires consent for analytics cookies and covers fingerprinting; CNIL exempts only narrowly configured single-site tools — so choose cookieless aggregate analytics and never session-replay health pages ([analytics](raw/analytics-privacy-first.md)).
7. The Messages API citations feature (GA, all models) returns `cited_text` + exact locations and is free of output-token cost; custom-content documents let each article *section* be the citation unit ([chatbot](raw/claude-chatbot-rag-with-citations.md)).
8. With the whole corpus prompt-cached (reads at 10% price, not counted toward ITPM) a grounded answer costs ~$0.025 (Sonnet 5) to ~$0.065 (Opus 5); no vector DB needed under ~300k tokens ([chatbot](raw/claude-chatbot-rag-with-citations.md)).
9. Pagefind indexes built HTML with facets and a Node API for custom records; Orama (<2 KB) is the in-browser fallback while still an SPA; DocSearch is ineligible, Typesense Cloud has no free tier ([search](raw/search-and-navigation.md)).
10. Cheap, high-leverage hygiene: no `VITE_` secrets, `_headers` CSP/HSTS (not applied to Functions), Turnstile + siteverify, Workers rate-limit binding, push protection, Renovate, instant Pages rollbacks, a do-confirm pre-deploy checklist ([security](raw/security-privacy-legal-tech.md)).

## Feature / content / data proposals (table: proposal · type · effort S/M/L · needs-from-Amit · raw source)
| Proposal | Type | Effort | Needs-from-Amit | Raw source |
|---|---|---|---|---|
| Content schema + move protein article, tracks, contributors, citations into `src/content/` | data/process | M | Decision to approve schema; nothing else | cms |
| Astro migration (static output, React islands, per-page head, 404, sitemap, robots) | feature | L | Decision (Astro vs RR7 prerender); Cloudflare Pages build settings access | seo, cms |
| JSON-LD + visible trust block on every article (author/reviewer/dates/evidence rubric/AI disclosure) | feature/policy | S | Approve disclosure wording; contributor `sameAs` links | seo |
| Google Search Console + custom domain | process | S | Domain name + registrar/DNS access; Cloudflare account access | seo |
| `public/_headers` (HSTS, CSP report-only→enforced, immutable assets) + font consolidation | feature | S | Nothing | security, seo |
| Cloudflare Web Analytics enable | data | S | Cloudflare dashboard access (Pages project → Metrics) | analytics |
| Plausible (or self-hosted Umami) + event taxonomy + weekly dashboard | data | M | Plausible account & billing (~$9–14/mo) or a VPS decision; privacy-notice sign-off | analytics |
| Resend webhook → D1 ingestion with hashed emails | data | M | Resend account/API key; Cloudflare Workers/D1 enabled | analytics |
| Pagefind search with facets; build-time related-articles (tags + shared PMIDs) | feature | M | Nothing (after prerender) | search |
| Reading list (localStorage) + "email me this list" | feature | S | Resend account | search |
| "Ask Relish" v1 (Worker, Turnstile, rate limit, AI Gateway, citations UI, golden set) | feature | L | Anthropic Console account + API key + spend cap; Cloudflare Workers Paid plan decision (Workers AI/Vectorize free tiers suffice initially); model-choice decision (Opus 5 default vs Sonnet 5/Haiku 4.5 on cost); reviewer for golden set | chatbot |
| Guardrail policy (refer-out triggers, ED-safe language, disclosure text) | policy | S | Sign-off from Dr. Lin Wei persona/legal | chatbot |
| Pages → Workers Static Assets move + `wrangler.jsonc` in repo | feature | M | Cloudflare account access; decision timing | seo |
| Renovate + GitHub push protection + Action SHA pinning | process | S | GitHub repo admin (dshenoydev/relish) | security |
| Notion nightly export to R2 + OneDrive; D1 weekly export | process | S | Notion integration token; R2 bucket; nothing for OneDrive (`O:\` already mounted) | security |
| Privacy ops pack: data inventory, retention schedule, DSAR runbook, `privacy@` mailbox, two-page WISP, HBNR breach procedure | policy | M | Mailbox creation; decision to use Stripe Checkout (never hold card data) | security |
| Accessibility statement (W3C generator, WCAG 2.2 AA) | policy | S | Nothing | security |
| UptimeRobot monitors + one-page incident playbook + pre-deploy checklist (enforceable via Claude Code hooks) | process | S | UptimeRobot account (free); phone number for alerts | security |

## Serendipity log (unexpected connections found; what the king should send someone to chase)
- **Citation-graph relatedness.** Two articles that cite the same meta-analysis are related in a way tags miss. Nobody in consumer nutrition media does this; it also gives the chatbot "evidence neighbourhoods." Send 02-nutrition-science-data to check whether PMID overlap could double as a *consistency* check (two articles citing the same study but reaching different evidence scores = editorial bug).
- **The reference interview as chatbot UX.** Librarianship's finding that the asked question rarely matches the needed one argues for one clarifying turn before answering — a cheap, testable UX rule 01-product-ux could A/B.
- **NEDA's "no numbers" rule collides with the Lean track's content** (TDEE, 10–20% deficit, g/kg protein). The site can publish numbers in articles with context, but the assistant should not personalise them. Send 03-coaching and 05-equity to define the line.
- **Cloudflare's Pages→Workers drift** is quiet but real (the migration guide was updated 2026-09-22; Cron, Queues, Image Resizing are Workers-only). 11-claude-meta-system may want a "platform watch" routine.
- **Vox Chorus** is the cautionary tale for any "let's build our own evidence CMS" impulse; NYT Scoop is the model: content as data, many renderers. Worth a line in the one-pager.
- **Prompt caching turns rate limits into a non-issue**: cache reads do not count toward ITPM, so a 200k-token corpus per query is fine even on the Start tier. 09-innovation-frontier could explore "whole-library-in-context" experiences (e.g. "compare what Relish says about X across articles").

## Gaps (what we did not get to)
- No fetched usability study (NN/g/Baymard) on facet UX; facet recommendations rest on library-science principles.
- Contentful and Umami pricing pages did not render; figures are from secondary 2026 sources.
- The mass.gov 201 CMR 17.00 page returned 403; definitions come from the Wikipedia summary — read the official PDF before writing the WISP.
- Did not benchmark Astro build times or Pagefind index size on Relish's actual content; did not prototype the RR7-prerender alternative.
- Did not evaluate Astro's Notion loader forks hands-on; the ecosystem is fragmented.
- OG-image generation, RSS/newsletter-from-content, and i18n (Hindi/Gujarati for the South Asian audience) were out of scope.
- No cost model for Workers Paid plan vs staying free; needs actual traffic numbers.
