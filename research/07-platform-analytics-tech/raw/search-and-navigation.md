---
title: Search, facets, related articles and navigation for a growing evidence library
queen: 07-platform-analytics-tech
worker: search-nav
date: 2026-09-23
topic_tags: [search, pagefind, orama, facets, related-articles, embeddings, citation-graph, bookmarks, navigation, faceted-classification]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 11
---

## Summary (5 sentences max)
For a static library of tens to low thousands of articles, **Pagefind** is the right search engine: it indexes the built HTML after the build, ships a fragment-loaded index with no server, supports filters and metadata via data attributes, and its Node API can add custom records (e.g. recipes or myth cards from JSON) [1][2]. It requires per-page HTML, which is one more reason to prerender (see the SEO raw file); in a pure SPA the fallback is an in-browser index with Orama (<2 KB, facets, typo tolerance, Apache 2.0) built from a JSON export [3]. Algolia DocSearch is off the table because it only serves developer documentation, and Typesense Cloud has no free tier [4][5]. Related-article computation should be a build step that combines editorial "see also" with two automatic signals — tag overlap and, uniquely for an evidence-first site, **shared citations (PMIDs)** — with embeddings via Workers AI held in reserve [6]. Facets should follow Ranganathan's insight that a subject has several independent aspects (topic, goal track, evidence strength, contributor, content type) rather than one hierarchy [7].

## Key findings (bulleted, each with an inline source [n])
- Pagefind "indexes your site after it builds"; v1.5.0 introduced the Component UI (modal, accessibility, customisation) replacing the Default UI; filters via `data-pagefind-filter`, metadata via `data-pagefind-meta`; "fully baked into your static site" with no server component; set `lang` on `<html>` for best results [1].
- Pagefind Node API: `createIndex()` → `addDirectory()` / `addHTMLFile()` / `addCustomRecord({url, content, language, meta, filters, sort})` → `writeFiles()` or `getFiles()`; explicitly "useful for adding non-HTML content" and for augmenting a crawl [2].
- Orama: full-text, vector and hybrid search, facets, filters, typo tolerance, stemming in 30 languages, BM25, "in less than 2kb", data-persistence plugin exports the index to JSON or binary; Apache 2.0 [3].
- Algolia DocSearch is free only for "developer documentation and technical blogs"; non-technical content is rejected [4]. Typesense Cloud: no free tier; self-hosting is open source [5].
- Cloudflare Vectorize free tier (30M queried dimensions/month, 5M stored) and Workers AI `bge-m3` at $0.012 per M tokens make build-time embeddings for a few hundred articles effectively free [6].
- Faceted classification: Ranganathan's Colon Classification (1933) rejected single hierarchies as "too limiting and finite," decomposing subjects into PMEST facets (Personality, Matter, Energy, Space, Time); faceted systems let users "apply them in multiple ways, rather than in a single, predetermined order" — the ancestor of faceted navigation [7].
- Wikipedia's "See also" guideline: links must be relevant and limited, chosen by "editorial judgment and common sense," annotated when relevance is not obvious, and "should not repeat links that appear in the article's body" [8].
- Google's SPA guidance: History-API routing, no fragments, and real 404s — which also applies to filter URLs (`/library?track=lean&evidence=4`) that should be crawlable or `noindex`ed deliberately [9].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Search by phase**
   - ≤50 articles, still an SPA: build-time script exports `search-index.json` (title, dek, tldr, tags, track, evidence, contributor, section headings) and Orama runs in the browser; index size stays well under 1 MB [3].
   - After prerender/Astro: run `pagefind --site dist` post-build; mark `<article data-pagefind-body>`, `data-pagefind-filter="track:lean"`, `data-pagefind-filter="evidence:4"`, `data-pagefind-meta="contributor:Marcus Okonkwo"`; add recipes and myth cards via `addCustomRecord` if they are not full pages [1][2].
   - 1,000+ articles or semantic queries ("food for sleep"): add Vectorize over section embeddings behind a Worker, keeping Pagefind for keyword search [6].
2. **Facets** (each a `data-pagefind-filter` and a URL query param): topic tag; goal track; evidence score (as "4–5 strong / 3 mixed / 1–2 weak"); contributor; content type (article / recipe / myth / track); read time bucket; dietary tags for recipes. Default sort: relevance, secondary: `lastReviewed` desc. Facet state lives in the URL so links are shareable; filter pages get `noindex` unless curated [9].
3. **Related articles** = build-time JSON per article, top 4: (a) editorial `related[]` from frontmatter always first (Wikipedia rule: curated, annotated, never duplicating in-body links) [8]; (b) automatic fill by score = 0.5·Jaccard(tags) + 0.3·Jaccard(PMIDs cited) + 0.2·same-track; (c) optionally cosine of `bge-m3` embeddings computed once per build and cached in the repo [6]. The **citation-overlap signal** is Relish-specific: two articles citing the same meta-analysis are related in a way tags miss, and it surfaces "evidence neighbourhoods" for the chatbot too.
4. **Reading list without accounts**: `localStorage` key `relish:list` (array of slugs + savedAt); "Copy link to this list" encodes slugs in the URL (`/list?a=protein,creatine`); "Email me this list" is a soft signup hook that sends the list via Resend and nothing else leaves the device otherwise. State it plainly in the UI ("saved on this device only").
5. **Navigation patterns**: keep the existing jump card, add scroll-spy (IntersectionObserver) highlighting and a thin reading-progress bar; hub pages per topic and per track ("Start here" ordered path of 5 articles); a ⌘K command palette that searches articles, recipes, contributors and tracks (ARIA `combobox` + `listbox`, arrow-key navigation, Escape closes); evidence filter as a first-class chip row on the library page.
6. **Search analytics**: log only `search_query {result_count}` and zero-result counts (no query text) to find content gaps; the zero-result list becomes the editorial backlog.

## Adjacent-field connections (what other domain does this touch?)
- 04-content-editorial: the `related[]` frontmatter field and the "See also" annotation rule are editorial policy; zero-result searches feed the content calendar.
- 07 chatbot: section-level records and the citation graph are the same artefacts the assistant retrieves over.
- 01-product-ux: command palette and evidence chips are UI decisions to test with users.

## Open questions / what we could not verify
- Pagefind's exact per-search bandwidth figures and sorting API were not on the fetched pages [1].
- Orama Cloud pricing/free tier is not documented in the README we fetched [3].
- No NN/g or Baymard facet-UX page was fetched; facet recommendations above rest on library-science principles and general practice, not a fetched usability study.

## Sources
[1] Pagefind docs — https://pagefind.app/docs/ — (2026, docs)
[2] Pagefind Node API — https://pagefind.app/docs/node-api/ — (2026, docs)
[3] Orama README — https://github.com/oramasearch/orama — (2026, repo)
[4] Algolia DocSearch — who can apply — https://docsearch.algolia.com/docs/who-can-apply/ — (2026, docs)
[5] Typesense Cloud pricing — https://cloud.typesense.org/pricing — (2026, pricing page)
[6] Vectorize pricing — https://developers.cloudflare.com/vectorize/platform/pricing/ ; Workers AI pricing — https://developers.cloudflare.com/workers-ai/platform/pricing/ — (2026, docs)
[7] Faceted classification — https://en.wikipedia.org/wiki/Faceted_classification — (encyclopedia)
[8] Wikipedia:Manual of Style/Layout ("See also") — https://en.wikipedia.org/wiki/Wikipedia:Manual_of_Style/Layout — (policy)
[9] JavaScript SEO basics — https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics — (2026, docs)
[10] Astro content collections (source of the build-time JSON) — https://docs.astro.build/en/guides/content-collections/ — (2026, docs)
[11] Resend webhooks (for "email me this list") — https://resend.com/docs/dashboard/webhooks/introduction — (2026, docs)
