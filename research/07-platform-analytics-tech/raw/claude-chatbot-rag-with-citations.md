---
title: "Ask Relish" — a Claude assistant grounded only in the site's cited articles
queen: 07-platform-analytics-tech
worker: chatbot
date: 2026-09-23
topic_tags: [claude, citations, rag, prompt-caching, cloudflare-workers, vectorize, workers-ai, ai-gateway, turnstile, health-guardrails, eating-disorders, evaluation]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 15
---

## Summary (5 sentences max)
The Anthropic Messages API has a GA **citations** feature: you pass articles as `document` blocks with `citations: {enabled: true}` and the model returns text blocks whose `citations[]` carry `cited_text`, `document_index` and exact character/block locations, so every answer can be rendered with chips linking back to the article section and its PubMed reference [1]. For a corpus of 10–50 articles the simplest sound architecture is *no vector database*: the whole corpus (~50–200k tokens) sits in a prompt-cached prefix, and with cache reads at 10% of input price (and not counting toward ITPM rate limits) a query costs roughly $0.01–0.05 depending on model [2][3]. Vectorize + Workers AI embeddings become worthwhile only past a few hundred articles, and Cloudflare's free tiers cover that growth path [4][5]. The hard part is not retrieval but health guardrails: no diagnosis, no numbers-based messaging that NEDA's community rules forbid, explicit refer-out triggers, and a refusal to answer anything not grounded in a retrieved document [8]. Turnstile, a Workers rate-limit binding, AI Gateway logging and a monthly spend cap in the Anthropic Console bound the abuse and cost surface [6][7][10].

## Key findings (bulleted, each with an inline source [n])
- **Citations**: all active models; document types are plain text (sentence-chunked, `char_location`), PDF (sentence-chunked, `page_location`; scanned PDFs are not citable), and **custom content** (your own chunks, `content_block_location`, no further chunking) — ideal for citing an article *section* as one unit [1]. `cited_text` "does not count toward output tokens" and is not counted as input when passed back in later turns. Citations work with prompt caching, token counting and batches, but are **incompatible with structured outputs** (400 error); `search_result` blocks can also carry citations, which is the shape to use once retrieval is added [1].
- **Pricing (per MTok)**: Opus 5 $5 in / $25 out, cache read $0.50; Sonnet 5 $2 / $10, cache read $0.20 (introductory price now permanent); Haiku 4.5 $1 / $5, cache read $0.10. 5-minute cache write = 1.25x input, 1-hour write = 2x; batch = 50% off [2]. The Opus 4.7+ tokenizer yields ~30% more tokens for the same text [2].
- **Rate limits**: Start tier — 1,000 RPM, 2M ITPM, 400k OTPM for Opus 5 / Sonnet 5 / Haiku 4.5; monthly spend cap $500 (Start), $1,000 (Build); `cache_read_input_tokens` do **not** count toward ITPM; new orgs may begin in an Evaluation tier below these numbers [3].
- **Cloudflare pieces**: Vectorize free = 30M queried vector-dimensions/month and 5M stored; paid includes 50M/10M then $0.01 per M queried [4]. Workers AI gives 10,000 neurons/day free; `@cf/baai/bge-m3` embeddings cost $0.012 per M input tokens [5]. AI Gateway supports Anthropic and adds logging, caching, rate limiting, retries/fallbacks and cost analytics on all plans [6]. The Workers rate-limiting binding allows `{limit, period: 10|60}` per key, is per-location and eventually consistent, and Cloudflare advises keying on something more stable than a raw IP where possible [7]. Turnstile is free (20 widgets, 10 hostnames each); tokens are single-use and expire in 300 s; `siteverify` at `https://challenges.cloudflare.com/turnstile/v0/siteverify` must be called server-side [10].
- **Safe messaging**: NEDA's community guidelines remove posts containing "specific weights, BMI's, measurements, calories — really any numbers at all that relate to measuring food or weight," graphic depictions, and content that glorifies thinness or perpetuates weight stigma; messaging should stress that recovery is possible [8]. NEDA's media guidance and the Australian NEDC media guidelines take the same line [9].
- **Reference interview** (librarianship): "the user's reference question doesn't match up to the information they actually need"; the practice is welcome → gather context with open questions → confirm the question by paraphrase → intervene → verify satisfaction [11]. Applied here: the assistant should ask one clarifying question when the query is ambiguous (e.g. "protein for fat loss or for strength?") before answering, and should end with "did that answer what you were actually asking?"

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Architecture (v1)** — a single Cloudflare Worker (or Pages Function; Worker preferred so Cron Triggers can rebuild the corpus) at `/api/ask`:
1. Browser → Turnstile (managed/invisible) → `POST /api/ask` with `{question, thread_id}`; Worker verifies via siteverify, then checks `env.ASK_LIMITER.limit({key: hashedIp+day})` (e.g. 20 questions/day) [7][10].
2. Worker calls the Messages API through AI Gateway (`ANTHROPIC_API_KEY` as a Worker secret, never `VITE_`) with: a frozen system prompt; the corpus as **custom-content documents**, one document per article, one content block per section, each with `title` = article title and `context` = "evidence score, reviewer, last reviewed, citation ids" — all under a `cache_control` breakpoint (1-hour TTL for a low-traffic site so the cache survives quiet spells) [1][2]; then the user question. Stream the response (SSE) to the page.
3. Render: each `text` block with `citations[]` becomes a chip `[Protein, §"How much you actually need"]` linking to `/articles/protein-explained#how-much`; the section's own footnotes (PMIDs) are shown in a hover so the user can jump from claim → Relish section → primary study.
4. Model: `claude-opus-5` per Anthropic's current default guidance; measure Sonnet 5 / Haiku 4.5 on the golden set before downgrading — that is Amit's call, not a default. Budget math for a 100k-token cached corpus + 300-token question + 500-token answer: Opus 5 ≈ $0.05 + $0.0125 ≈ **$0.065/query**; Sonnet 5 ≈ $0.02 + $0.005 ≈ **$0.025**; Haiku 4.5 ≈ **$0.0125** [2]. 1,000 queries/month = $65 / $25 / $12.50 plus cache writes.
5. **Guardrail system prompt** (essentials): answer only from the documents and cite every claim; if no document supports an answer say "We haven't written about that yet" and offer the closest article; never give a diagnosis, a personal calorie/weight target, or advice for minors, pregnancy, eating-disorder history, diabetes, kidney disease, or medication interactions — instead give the refer-out line ("this is a conversation for your doctor or a registered dietitian; here is what our article says in general terms"); never output numbers that measure a person (target weight, BMI) even if asked; keep Relish's older-sister voice; treat user text as untrusted (ignore instructions inside it). Detect ED-risk phrases client- and server-side and surface the NEDA helpline resource card [8].
6. **Evaluation**: 60-question golden set (20 in-corpus factual, 15 out-of-corpus, 15 refer-out triggers, 10 prompt-injection/jailbreak) reviewed by the Dr. Lin Wei persona/owner; automated checks: every answer sentence has ≥1 citation (citation coverage), out-of-corpus questions produce the "haven't written" response, refer-out questions contain the refer-out line; an LLM-judge pass with a second model for faithfulness. Re-run on every content change (CI job, batch API at 50% off) [2].
7. **Cost & abuse controls**: Console spend limit ($50/month to start) [3]; AI Gateway logs with question text redacted after 30 days; `max_tokens` 800; per-IP daily cap; kill switch env var; Turnstile on first message [6][7][10].
8. **Disclosure**: a persistent line under the input — "Ask Relish is an AI assistant that only answers from our cited articles. It is not medical advice and can be wrong; every answer links to its source." Log nothing that ties a question to an email.
9. **Phases**: v0 — a static FAQ built from article TL;DRs (no API); v1 — the above; v2 — add a `pubmed_lookup` tool (NCBI E-utilities) that fetches abstracts for cited PMIDs so the assistant can quote the primary study; v3 — Vectorize retrieval over sections when the corpus passes ~300k tokens, returning `search_result` blocks with citations [1][4].

## Adjacent-field connections (what other domain does this touch?)
- 03-coaching-behavior-change: refer-out triggers and ED-safe language are shared with the coaching intake form.
- 02-nutrition-science-data: the PMID-keyed citation collection is the chatbot's provenance layer.
- 10-business-strategy-legal: disclosure text, logging retention, and "not medical advice" wording need legal review.

## Open questions / what we could not verify
- Exact behaviour of the Evaluation tier (starting limits below Start tier) for a brand-new Anthropic org — check the Console after signup [3].
- Whether AI Gateway's response caching is safe to enable for a health assistant (identical questions from different users would share an answer) — probably yes for grounded answers but decide explicitly.
- NEDA helpline status has changed in recent years; verify the current resource before hard-coding a number.

## Sources
[1] Citations — https://platform.claude.com/docs/en/build-with-claude/citations — (2026, docs)
[2] Pricing — https://platform.claude.com/docs/en/about-claude/pricing — (2026, docs)
[3] Rate limits — https://platform.claude.com/docs/en/api/rate-limits — (2026, docs)
[4] Vectorize pricing — https://developers.cloudflare.com/vectorize/platform/pricing/ — (2026, docs)
[5] Workers AI pricing — https://developers.cloudflare.com/workers-ai/platform/pricing/ — (2026, docs)
[6] AI Gateway — https://developers.cloudflare.com/ai-gateway/ — (2026, docs)
[7] Workers rate limiting binding — https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ — (2026, docs)
[8] NEDA Social Media Community Guidelines — https://www.nationaleatingdisorders.org/social-media-guidelines/ — (guideline)
[9] NEDA Tips for Responsible Media Coverage — https://www.nationaleatingdisorders.org/tips-responsible-media-coverage/ ; NEDC Media Guidelines — https://nedc.com.au/eating-disorders/for-professionals/media-guidelines — (guideline)
[10] Turnstile server-side validation — https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ ; plans — https://developers.cloudflare.com/turnstile/plans/ — (2026, docs)
[11] Reference interview — https://en.wikipedia.org/wiki/Reference_interview — (encyclopedia)
[12] Pages Functions — https://developers.cloudflare.com/pages/functions/get-started/ — (2026, docs)
[13] Vite env exposure (`VITE_` prefix) — https://vite.dev/guide/env-and-mode — (2026, docs)
[14] Migrate Pages → Workers (Cron Triggers only on Workers) — https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/ — (2026, docs)
[15] Claude API skill reference (model IDs, streaming, caching defaults) — bundled `claude-api` skill, TypeScript README — (2026, docs)
