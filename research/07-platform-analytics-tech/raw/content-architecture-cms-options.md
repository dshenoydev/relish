---
title: Content architecture and CMS options — from hard-coded JSX to a typed content layer
queen: 07-platform-analytics-tech
worker: content-cms
date: 2026-09-23
topic_tags: [cms, astro, mdx, notion, keystatic, content-modeling, evidence-metadata, schema]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 14
---

## Summary (5 sentences max)
Relish's content today lives in JSX objects (`ARTICLE` in `src/article.jsx`, goal configs in `src/config/*.js`), which means every new article is a code change and no metadata (evidence score, reviewer, citations) is machine-readable. The strongest fit for a solo owner who drafts in Notion and Claude is a **git-based content layer with a typed schema**: Markdown/MDX files in the repo validated by Zod via Astro content collections, with Notion used as a drafting surface that is *imported* (not live-fetched) [1][2][7]. Hosted headless CMSs (Sanity, Contentful) add accounts, seats and lock-in that a ~50-article library does not need, and Contentful's free plan forbids commercial use [8][9]. Keystatic or Decap can be layered on later if a non-developer editor is ever needed, because both edit the same git files [4][5]. The migration is mechanical: the existing `ARTICLE` and config objects already contain the fields a schema needs.

## Key findings (bulleted, each with an inline source [n])
- **Astro content collections** define a collection with a `loader` (built-in `glob()`/`file()` or a community loader) and a Zod `schema`; entries are type-checked at build, `reference()` links collections (article → contributor), and `render()` turns MD/MDX into HTML. Build-time collections are the default; live collections exist for runtime data [1].
- Astro's React integration supports React 17/18/19, so Relish's existing components can be reused as islands; caveat: children passed from `.astro` into React arrive as strings unless `experimentalReactChildren` is set [2].
- **MDX inside the current Vite SPA** is possible with `@mdx-js/rollup` (must run with `enforce: 'pre'` before `@vitejs/plugin-react`), with `remark-frontmatter` + `remark-mdx-frontmatter` exporting frontmatter as named exports [3]. This gives files-as-content without a framework change but no schema validation, no per-page HTML, and no SEO gain (see the SEO raw file).
- **Notion as CMS** has hard operational edges: non-Business workspaces get 180 requests/min per integration (3/s average) with 429 + `Retry-After` on overrun; rich-text blocks cap at 2,000 chars; 100 blocks per request [6]. Notion-hosted file/image URLs are signed and **expire after ~1 hour**, so any build must download assets into R2/repo within that window or images break [7]. Community `notion-astro-loader` exists (several forks, schema inferred from the Notion database, images processed through Astro Assets) but is community-maintained, not first-party [10].
- **Keystatic** stores content in the repo as Markdown/YAML/JSON, runs in local, GitHub or Cloud storage modes, has official Astro/Next/Remix guides, a Reader API, and document/relationship/image fields [4]. **Decap CMS** (MIT, ~19k stars, maintained in Europe) is a React admin over GitHub/GitLab/Bitbucket/Gitea with a branch-based draft→review→publish editorial workflow; outside Netlify you must run an OAuth provider [5].
- **Sanity** free plan: 20 seats, 10k documents/dataset, 1M CDN requests, 250k API requests, 100 GB, 2 public datasets; Growth is $15/seat/month [8]. **Contentful** free: 10 users, 2 locales, 100k API calls, 50 GB, one Starter space (10k records), but the free plan "may only be used to test and learn" and the next tier is roughly $300/month [9] (search-derived; verify on the pricing page, which rate-limited our fetch).
- **Payload** is a Next.js-native fullstack framework needing Postgres or MongoDB (MIT; Payload Cloud optional); no Cloudflare D1/Workers adapter is documented — poor fit for a Cloudflare Pages static site [11].
- **Newspaper CMS history**: the NYT's Scoop "does not render the website… but rather is a system for managing content and publishing data so that other applications can render the content across platforms" — i.e. content is data, presentation is separate [12]. Vox's Chorus (built 2008, licensed from 2018) stopped licensing in Dec 2022 and Vox moved its own sites to WordPress VIP in July 2023 — a warning that a bespoke CMS is a product you must fund forever [13][14].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Adopt a content schema now, regardless of framework.** Proposed collections (Zod, Astro `src/content.config.ts`; the same shapes work as JSON if Vite is kept):
   - `contributors`: `slug, name, credentials[] (e.g. "MS, RD"), role, bio, sameAs[] (LinkedIn/ORCID), photo, reviewsTopics[]`.
   - `citations`: `id, pmid?, doi?, title, authors, journal, year, studyType (rct | meta-analysis | cohort | guideline | review | other), url`.
   - `articles`: `title, dek, slug, author: reference('contributors'), reviewedBy: reference('contributors'), publishedAt, lastReviewed, nextReviewDue, evidence: 1–5, evidenceRationale, tags[], tracks: ('lean'|'strength'|'longevity')[], readMinutes, tldr[], sections[] {id,label}, citations: reference('citations')[], related: reference('articles')[] (editorial "see also"), sponsored: boolean, status: draft|review|published`.
   - `recipes`: schema.org Recipe fields (`name, image, description, prepTime, cookTime, totalTime, recipeYield, recipeIngredient[], recipeInstructions[], nutrition{calories,protein,fiber,...}, recipeCuisine, recipeCategory, keywords[]`) plus `author, evidenceNotes, citations[]`, `dietTags[] (vegetarian, halal, kosher, gluten-free)`.
   - `tracks`: the existing `lean/strength/longevity` config objects verbatim (steps[], coaching{}, resources[]) with `articles: reference('articles')[]`.
2. **Migration steps** (each a PR): (a) create `src/content/` and move the protein article body to `articles/protein-explained.mdx`, its `ARTICLE` object to frontmatter, `<Cite n="4"/>` to `<Cite id="phillips-2018"/>` resolved against `citations`; (b) move `src/config/*.js` to `tracks/*.json`; (c) create three `contributors/*.json`; (d) build the citation list from the article's 27 references with PMIDs; (e) generate the related-articles graph at build (see search raw file); (f) only then port pages to Astro (or keep Vite + MDX as an interim).
3. **Notion workflow = draft, not source of truth.** A script (`notion-to-md` or the Notion loader) pulls a page by ID into an MDX draft PR; Amit or Claude Code reviews and merges. This sidesteps rate limits, image expiry and Notion outages at build time, and keeps git as the audit trail (who changed evidence score, when — "authority control" for a health site).
4. **Claude Code as author**: with content as files and a schema, Claude can write an article, run `astro check`/a Zod validation script, and open a PR; the schema rejects an article with no `reviewedBy` or no citations.
5. **Defer any hosted CMS** until a second regular editor exists; if a GUI is wanted, add Keystatic in GitHub mode (same files, no migration).

## Adjacent-field connections (what other domain does this touch?)
- 04-content-editorial: `status` and `nextReviewDue` fields operationalise the "last-reviewed" promise; the schema is the editorial policy in code.
- 02-nutrition-science-data: the `citations` collection with `studyType` is the raw material for evidence-score rubric transparency and for the chatbot's citation chips.
- 07 (this queen): SEO structured data, Pagefind indexing and the RAG corpus all read the same collections — one source, many renderers (Scoop's lesson).

## Open questions / what we could not verify
- Contentful pricing page returned HTTP 429; figures come from secondary 2026 write-ups [9].
- Whether the most-maintained `notion-astro-loader` fork supports Astro 5 stable content layer without patches — the ecosystem is fragmented (at least four forks) [10].
- Keystatic pricing for Cloud mode was not shown on the intro page [4]; local/GitHub modes are open source.

## Sources
[1] Content collections — https://docs.astro.build/en/guides/content-collections/ — (2026, docs)
[2] @astrojs/react — https://docs.astro.build/en/guides/integrations-guide/react/ — (2026, docs)
[3] MDX getting started (Vite section) — https://mdxjs.com/docs/getting-started/ — (2026, docs)
[4] Keystatic introduction — https://keystatic.com/docs/introduction — (2026, docs)
[5] Decap CMS intro — https://decapcms.org/docs/intro/ — (2026, docs)
[6] Notion API request limits — https://developers.notion.com/reference/request-limits — (2026, docs)
[7] Retrieving existing files (URL expiry) — https://developers.notion.com/docs/retrieving-files — (2026, docs); corroborated by https://www.danvega.dev/blog/notion-api-file-expired (blog)
[8] Sanity pricing — https://www.sanity.io/pricing — (2026, pricing page)
[9] Contentful pricing 2026 — https://dev.to/nayankyada/contentful-pricing-2026-free-tier-limits-the-300-cliff-and-enterprise-3gii — (2026, blog; primary page rate-limited)
[10] notion-astro-loader — https://github.com/astro-notion/notion-astro-loader and https://astro.build/blog/community-loaders/ — (2024–2026, repo/blog)
[11] What is Payload — https://payloadcms.com/docs/getting-started/what-is-payload — (2026, docs)
[12] Here's the Scoop: NYT CMS — https://www.niemanlab.org/2014/06/heres-the-scoop-looking-under-the-hood-of-the-new-york-times-content-management-system/ — (2014, journalism)
[13] Vox Media stops using Chorus — https://www.axios.com/2023/07/18/vox-media-chorus — (2023, news)
[14] Vox will no longer license Chorus — https://www.adweek.com/media/vox-media-chorus-license/ — (2022, news)
