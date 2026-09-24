---
title: SEO, topic clusters and discoverability for a YMYL nutrition library built as a React SPA
queen: 04-content-editorial
worker: seo-topic-clusters-and-discoverability
date: 2026-09-23
topic_tags: [seo, topic-clusters, eeat, ymyl, schema, medical-review, ai-overviews, prerendering, information-architecture, pinterest]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 18
---

## Summary (5 sentences max)
Nutrition is YMYL, so Google's raters weigh Experience-Expertise-Authoritativeness-Trust with Trust first, expect consensus-consistent medical content, and look for author credentials and visible review [1][2]. Topic clusters (one pillar + ~8 linked cluster articles) are the structure that both ranks and gets cited by AI engines — 86% of AI citations come from sites with five or more interlinked pages on a topic [3][4]. AI Overviews cut clicks roughly in half on queries where they appear (Pew: 8% vs 15% CTR; only 1% click a cited source) and zero-click share rose from 56% to 69% in a year, so search must be treated as a citation channel plus a brand channel, not a traffic firehose [5][6]. A client-rendered Vite SPA serves crawlers an empty div; Google renders JS but AI crawlers do not, so Relish needs build-time prerendering (Vike or equivalent) on Cloudflare Pages [7]. Schema.org Article/MedicalWebPage with author, reviewedBy, lastReviewed and Person sameAs makes the site's existing "Reviewed by Dr. Lin Wei" machine-readable [8].

## Key findings (bulleted, each with an inline source [n])
- Google's Quality Rater Guidelines (Sept 2025 edition) define YMYL as content affecting health, finance, safety or society; medical topics require formal expertise, "Experience" was added Dec 2022, and Trust is the most important E [1][2].
- Raters check consistency with established expert consensus for medical advice; weak E-E-A-T on YMYL is treated as a safety problem, not a content problem [2].
- HubSpot's original cluster research: more interlinking → better SERP placement and impressions; clustered content reported ~30% more organic traffic and holds rankings longer [3]. Yext (2025): 86% of AI citations from sites with ≥5 interconnected topic pages; bidirectional links raise citation odds 2.7× [4].
- Healthline's engine: ~34k pages in Health + Nutrition folders, a strict "{topic} + benefits/risks/side effects" title template, >40% of keywords on page 1, and up to half of effort spent refreshing old content [9].
- AI Overviews: Pew (900 users, March 2025) 8% vs 15% CTR; 1% click AIO-cited sources; Similarweb: zero-click 56% → 69% May 2024–May 2025 and publisher organic visits fell from 2.3B to <1.7B/month; Ahrefs: −34.5% to −58% CTR for the top result [5][6][10].
- llms.txt: 8.7% of top-1,000 sites publish one; no measurable effect on citations; major crawlers barely request it [11]. Skip it; publish clean HTML instead.
- SPA reality: crawlers receive `<div id="app"></div>`; Google renders JS (with delay and budget), GPTBot/ClaudeBot/PerplexityBot do not; Vike (ex vite-plugin-ssr) pre-renders each route to static HTML at build time and deploys to Cloudflare Pages [7][12].
- Schema: Article/MedicalWebPage support author (Person with sameAs), reviewedBy, lastReviewed, dateModified; these are the properties that carry E-E-A-T weight [8][13]. ClaimReview validates for anyone but the SERP fact-check label needs IFCN-style verification; AI engines still parse it [14]. FAQPage rich results are restricted to government/health-authority sites since 2023; HowTo rich results were deprecated [15].
- Pinterest: 18B+ food pins; highest social conversion for food bloggers (~2.3%); Rich Pins ingest recipe schema automatically [16]. YouTube Shorts: 70B daily views; nutrition Shorts are engagement-optimized and misinformation-heavy — a debunking niche exists [17].
- Recipe rich results require name, image, URL and reward nutrition + times + ratings [18].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Information architecture (URL tree):**
```
/                         home
/foundations/             pillar: the 12-lesson curriculum (numbered)
/foundations/protein/     etc.
/tracks/lean|strength|longevity/     pillar per track + protocol
/tracks/strength/creatine/           cluster article
/myths/                   hub (the homepage cards, indexed)
/myths/carbs-make-you-fat/
/recipes/                 hub; /recipes/masoor-dal/
/deep-dives/              evidence maps, study reads, two-views
/people/diya|anjali-mehra|marcus-okonkwo|lin-wei/   author + reviewer pages with credentials, sameAs
/glossary/                one-paragraph definitions (satiety, g/kg, FFQ, RCT)
/about/how-we-make-money/ · /about/editorial-policy/ · /about/corrections/
```
Breadcrumbs on every page; every cluster article links up to its pillar and sideways to 2–3 siblings; pillars link down to every child.
**First five pillars + clusters:** (1) Protein → creatine, breakfast timing, vegetarian protein, after-40, roti macros, protein-per-dollar; (2) Carbs → GI, fiber/30 plants, PCOS and carbs, low-carb lifting, roti vs rice, ultra-processed; (3) Fat → seed oils, ghee two-views, saturated-fat DGAC read, eggs myth, Mediterranean with Indian groceries; (4) Reading the evidence → why every food causes cancer, methods checklist, who paid, hierarchy, FFQ, Blue Zones; (5) Weight/Lean → deficit week six, satiety map, GLP-1s, six-small-meals myth, weighing noise, detox myth.
**Byline / medical-review policy (publish it):** every article has one author with a /people/ page (credentials, sameAs to LinkedIn/ORCID/registration), one named reviewer who is not the author, a review date, and a changelog. Reviewer scope statement: "Reviewed for evidence accuracy, not medical advice." Corrections page linked from every article footer.
**JSON-LD template (per article, emitted at build time):**
```json
{"@context":"https://schema.org","@type":["Article","MedicalWebPage"],
 "headline":"Protein, finally explained without the bro-science.",
 "description":"How much you actually need...",
 "url":"https://relish.example/foundations/protein/",
 "datePublished":"2026-05-13","dateModified":"2026-09-12","lastReviewed":"2026-09-12",
 "author":{"@type":"Person","name":"Marcus Okonkwo","jobTitle":"MS, CSCS","url":"https://relish.example/people/marcus-okonkwo/","sameAs":["https://www.linkedin.com/in/..."]},
 "reviewedBy":{"@type":"Person","name":"Dr. Lin Wei","honorificPrefix":"Dr.","jobTitle":"PhD, Nutritional Biochemistry","url":"https://relish.example/people/lin-wei/"},
 "publisher":{"@type":"Organization","name":"Relish","url":"https://relish.example/","logo":{"@type":"ImageObject","url":"https://relish.example/logo.png"}},
 "citation":["https://pubmed.ncbi.nlm.nih.gov/..."],
 "isPartOf":{"@type":"WebPage","url":"https://relish.example/foundations/"},
 "breadcrumb":{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Foundations","item":"https://relish.example/foundations/"},{"@type":"ListItem","position":2,"name":"Protein"}]}}
```
Recipes: add `Recipe` with `nutrition` + `recipeYield`. Myths: optionally `ClaimReview` (expect no SERP label; useful for AI parsing).
**Technical:** adopt Vike pre-rendering (or a static-export step) so every route ships real HTML + JSON-LD; generate sitemap.xml and canonical tags at build; keep Core Web Vitals green (no ad scripts helps). Prerender before writing 20 more articles — content published into an empty div is content nobody indexes.
**Channel policy:** search = citation + brand channel (design for being quoted: crisp one-sentence answers under each H2); Pinterest = recipes only, Rich Pins on; YouTube Shorts = 60-second "myth, rechecked" clips as a later experiment; skip llms.txt.
**Title template:** question- or verdict-shaped, ≤60 chars in `<title>`, the witty hed stays as H1.

## Adjacent-field connections (what other domain does this touch?)
- 07-platform-analytics-tech: Vike/prerender migration, build-time JSON-LD, sitemap, Search Console.
- 01-product-ux: breadcrumbs, people pages, corrections page.
- 10-business-strategy-legal: editorial policy page, "how we make money."
- 09-innovation-frontier: being cited by AI engines as a distribution strategy.

## Open questions / what we could not verify
- Whether Google shows `reviewedBy` in any SERP feature (no; treated as a rater/AI signal only). Actual rendering budget for a small SPA (Google may index it fine; AI crawlers will not). Pinterest referral share for a non-ad site. Exact 2026 rater-guideline wording on "Experience" for nutrition (the PDF fetched is Sept 2025).

## Sources
[1] Google Search Quality Evaluator Guidelines (Sept 11, 2025) — https://guidelines.raterhub.com/searchqualityevaluatorguidelines.pdf — (2025, guideline)
[2] What is YMYL? — Search Engine Land — https://searchengineland.com/guide/ymyl — (2025, guide)
[3] HubSpot, Topic Clusters: The Next Evolution of SEO — https://cdn2.hubspot.net/hubfs/53/assets/hubspot.com/research/reports/Topic%20Clusters%20SEO%20Report.pdf — (2017, industry research)
[4] What is a pillar page? (citing Yext 2025 AI citation study) — https://whitehat-seo.co.uk/blog/what-is-a-pillar-page — (2026, guide)
[5] Google AI Overviews impact on publishers — Search Engine Journal — https://www.searchenginejournal.com/impact-of-ai-overviews-how-publishers-need-to-adapt/556843/ — (2025, analysis)
[6] Zero-click marketing: what the 2026 data means — Similarweb — https://aisearch.similarweb.com/blog/zero-click-marketing/ — (2026, dataset)
[7] SPA SEO: how to get single page applications indexed — https://nuxtseo.com/learn-seo/spa-seo — (2025, docs)
[8] MedicalWebPage — Schema.org — https://schema.org/MedicalWebPage — (2025, spec)
[9] Healthline's Content Anatomy — Ahrefs — https://ahrefs.com/blog/healthline-seo-case-study/ — (2023, analysis)
[10] AI is driving more traffic but not offsetting zero-click — Digiday — https://digiday.com/media/in-graphic-detail-ai-platforms-are-driving-more-traffic-but-not-enough-to-offset-zero-click-search/ — (2025, journalism)
[11] LLMS.txt adoption: 8.7% of top 1,000 — Rankability — https://www.rankability.com/data/llms-txt-adoption/ — (2026, dataset)
[12] Pre-rendering (SSG) — Vike — https://vike.dev/pre-rendering — (2025, docs)
[13] lastReviewed — Schema.org — https://schema.org/lastReviewed — (2025, spec)
[14] reviewedBy schema for E-E-A-T — https://thestacc.com/blog/reviewedby-schema-eeat/ — (2026, guide)
[15] General structured data guidelines — Google — https://developers.google.com/search/docs/appearance/structured-data/sd-policies — (2025, docs)
[16] Pinterest referral traffic — Food Blogger Help — https://foodbloggerhelp.com/pinterest-referral-traffic/ — (2025, blog)
[17] YouTube Shorts — https://en.wikipedia.org/wiki/YouTube_Shorts — (2025, encyclopedia)
[18] Recipe schema markup — Google — https://developers.google.com/search/docs/appearance/structured-data/recipe — (2025, docs)
