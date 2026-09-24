---
title: Literature APIs, citation integrity, and a cite-as-you-write / recheck-yearly pipeline
queen: 02-nutrition-science-data
worker: lit-tooling
date: 2026-09-23
topic_tags: [PubMed, E-utilities, Europe-PMC, OpenAlex, Crossref, Semantic-Scholar, Unpaywall, Retraction-Watch, citation-pipeline, LLM-safety, Cloudflare-cron]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 16
---

## Summary (5 sentences max)
"Everything cited" is currently a promise with no plumbing: citations live as prose, nothing resolves them, and nothing would notice if a cited paper were retracted. All the plumbing needed is free: PubMed E-utilities (3 req/s, 10 with a free key) give abstracts, MeSH and publication types; Crossref gives DOI metadata and, since acquiring the Retraction Watch database in September 2023, an open retraction feed in its `update-to` field; OpenAlex exposes `is_retracted` and citation graphs with a 100k/day polite pool; Unpaywall finds legal open-access PDFs by DOI with only an email. Two pipelines follow: a `citations.json` registry that editors fill by pasting a DOI, and a monthly Cloudflare cron that rechecks every DOI for retractions, corrections and newer meta-analyses. LLMs may *check* an existing, DOI-resolved citation against the text; they must never *produce* one, because GPT-class models fabricated 18–55% of references in a controlled study.

## Key findings (bulleted, each with an inline source [n])
- **NCBI E-utilities.** Base `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/`; `esearch` (query → PMIDs), `efetch` (PMID → XML with abstract, MeSH, `PublicationType` such as "Meta-Analysis," "Randomized Controlled Trial," "Retracted Publication," and `CommentsCorrectionsList` linking errata and retraction notices), `esummary`, `elink`. Limit 3 req/s without a key, 10 req/s with a free key from an NCBI account; include `tool` and `email` parameters [1][2].
- **Europe PMC REST.** No key; `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=...&format=json`; covers PubMed plus preprints and OA full text; results carry citation counts and flags for retracted items; annotations API for text-mined entities [3].
- **OpenAlex.** Free; polite pool via `mailto=` gives 100k requests/day, 10 req/s; API keys now offered but not required for the polite pool; `works` objects include `is_retracted` (sourced from Retraction Watch), `referenced_works`, `cited_by_count`, topics, and OA locations; a documented false-positive window for `is_retracted` existed Dec 2023–Mar 2024, so never rely on OpenAlex alone for retraction status [4][5].
- **Crossref REST.** `https://api.crossref.org/works/{doi}` returns publisher metadata; retractions and corrections appear in `update-to` with a `source` of `publisher` or `retraction-watch`; the full Retraction Watch CSV is updated every working day and is public; use a `mailto` in the User-Agent for the polite pool [6][7].
- **Semantic Scholar Academic Graph.** Free key by form; keyed rate is 1 req/s; unauthenticated calls share a global pool; fields `citationCount`, `influentialCitationCount`, `tldr`, `openAccessPdf`; the old `s2-folks` repo with other numbers is unmaintained as of Jan 2025 [8].
- **Unpaywall.** `https://api.unpaywall.org/v2/{doi}?email=`; free, 100k calls/day, returns OA status and best legal PDF link [9].
- **Retraction signals, ranked.** Crossref `update-to` (authoritative, daily) > PubMed `PublicationType: Retracted Publication` / `CommentsCorrectionsList` (authoritative, slower) > OpenAlex `is_retracted` (convenient, had a false-positive incident) > Europe PMC flag. PubPeer offers a public API for comments, a useful "smoke" signal, not a verdict.
- **Citation formatting.** Crossref content negotiation (`Accept: text/x-bibliography; style=vancouver` or `application/vnd.citationstyles.csl+json`) returns formatted references or CSL-JSON; `citeproc-js`/Citation.js render any CSL style client- or build-side; Zotero's translation server is heavier than needed.
- **LLM citation failure modes.** Walters & Wilder 2023 (Sci Rep): 55% of GPT-3.5 and 18% of GPT-4 citations in generated literature reviews were fabricated, and 43%/24% of the *real* ones contained substantive errors [10]. Subsequent work (2024–2026) reports the same pattern in deep-research agents [11]. Safe uses: (a) given a sentence and a *retrieved* abstract, judge support/contrast/unrelated; (b) flag numeric mismatches (article says 30%, abstract says 17%); (c) draft a search query. Unsafe: asking a model for "the study that shows X."
- **Commercial comparators.** scite.ai classifies 1.6B+ citation statements as supporting/contrasting/mentioning; API is application-only, Pro plan ~$50/mo [12]. Consensus.app synthesises sentence-level answers with citations; useful as an editor aid, not a source of record [13]. Both are optional.

### API comparison
| API | Auth | Rate limit | Retraction signal | Best use |
|---|---|---|---|---|
| PubMed E-utilities | free key optional | 3/s → 10/s | PublicationType + CommentsCorrections | pubtype, MeSH, abstracts |
| Europe PMC | none | generous (undocumented) | flag | OA full text, preprints |
| OpenAlex | mailto (key optional) | 10/s, 100k/day | is_retracted | citation graph, topics |
| Crossref | mailto | polite pool | update-to (RW-backed) | DOI metadata, retractions, CSL |
| Semantic Scholar | free key | 1/s | none reliable | citation counts, TLDR |
| Unpaywall | email | 100k/day | none | OA PDF link |

## What Relish should do with this
**A. Cite-as-you-write.** Repo file `content/citations.json` keyed by DOI (PMID fallback). Editor pastes a DOI into a small `/admin/cite` Pages Function; the Worker calls Crossref (metadata), PubMed `esearch`+`efetch` by DOI (pubtype, MeSH, PMID), Unpaywall (OA link), and writes a record: `{doi, pmid, title, authors, journal, year, pubtype:[...], evidence_type:"meta-analysis"|"rct"|"cohort"|"guideline"|"mechanistic"|"opinion", oa_url, added, last_checked, status:"ok"}`. Articles (MDX) reference `[[cite:10.1136/bmj.m513]]`; the Vite build resolves keys, renders numbered Vancouver references via citeproc-js, and shows an evidence-type chip per citation derived from `pubtype`. Build fails on an unresolved key. Effort: M.

**B. Recheck job.** Cloudflare Worker with a cron trigger (monthly): for every DOI → Crossref `update-to` (retraction/correction/expression of concern) → PubMed pubtype includes "Retracted Publication" or "Expression of Concern"? → OpenAlex `is_retracted` as a tie-breaker → Europe PMC for newer *meta-analyses or guidelines* sharing the article's MeSH major terms and published after `last_reviewed`. Output: a GitHub issue per article (via the REST API with a fine-grained token) listing flagged sources and candidate new syntheses; article front-matter gets `sources_rechecked: <date>`; any retraction sets `status:"retracted"` and the article renders a banner until an editor resolves it. Cost: ~1,000 calls/month, free. Effort: M.

**C. LLM assist (optional, gated).** After retrieval only: for each `[[cite]]`, send the surrounding paragraph plus the *retrieved* abstract to a model with the instruction "does this abstract support, contradict, or not address the sentence? quote the supporting line." Store verdicts; humans resolve "contradict/not addressed." Log prompts and outputs. Never let the model emit a DOI. Effort: S once A exists.

**Needs from Amit:** NCBI API key (free; NCBI account); Semantic Scholar key (free form; optional); a contact email for Crossref/OpenAlex/Unpaywall polite pools; a GitHub fine-grained token with issues:write on `dshenoydev/relish` for the cron; a decision on whether an LLM step is allowed and which provider; the Cloudflare cron trigger enabled on the project.

## Adjacent-field connections
- Platform (07): Pages Functions, cron triggers, secrets.
- Editorial (04): the `[[cite]]` syntax and the reference-list style become the writing template.
- Claude/meta (11): the gated LLM check is the first "agent" in the stack and a template for others.
- Legal/business (10): "sources rechecked" dates are a differentiator and a liability shield.

## Open questions / what we could not verify
- Europe PMC's precise rate limits (not published; historically lenient).
- Whether OpenAlex now requires keys for the polite pool (docs in flux in 2025–26); the help centre landing page did not state limits when fetched.
- Best way to detect "superseded by a newer meta-analysis" without noise; MeSH-major matching is a heuristic and will need tuning.

## Sources
[1] NCBI, A General Introduction to the E-utilities — https://www.ncbi.nlm.nih.gov/books/NBK25497/ — (current, official docs)
[2] NCBI Insights, Release plan for E-utility API keys — https://ncbiinsights.ncbi.nlm.nih.gov/2018/08/14/release-plan-for-e-utility-api-keys/ ; NLM support: What is an API key — https://support.nlm.nih.gov/kbArticle/?pn=KA-05317 — (2018/current, official)
[3] Europe PMC RESTful Web Service — https://europepmc.org/RestfulWebService — (current, official docs)
[4] OpenAlex API reference: Get a single work — https://developers.openalex.org/api-reference/works/get-a-single-work — (current, official docs)
[5] Hauschke C, Nazarovets S. (Non-)retracted academic papers in OpenAlex — https://arxiv.org/abs/2403.13339 — (2024/2025, meta-research, J Inf Sci)
[6] Crossref, Retraction Watch data documentation — https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/ — (current, official docs)
[7] Crossref blog, Retraction Watch retractions now in the Crossref API — https://www.crossref.org/blog/retraction-watch-retractions-now-in-the-crossref-api/ — (2024, official)
[8] Semantic Scholar Academic Graph API docs — https://api.semanticscholar.org/api-docs/ — (current, official docs)
[9] Unpaywall REST API — https://unpaywall.org/products/api — (current, official docs)
[10] Walters WH, Wilder EI. Fabrication and errors in the bibliographic citations generated by ChatGPT — https://pubmed.ncbi.nlm.nih.gov/37679503/ — (2023, empirical, Sci Rep)
[11] Detecting and correcting reference hallucinations in commercial LLMs and deep research agents — https://arxiv.org/pdf/2604.03173 — (2026, preprint)
[12] scite pricing and Smart Citations — https://scite.ai/pricing — (current, vendor)
[13] Review of the Consensus app for academic research — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12318603/ — (2025, review)
[14] Crossref REST API documentation (GitHub) — https://github.com/CrossRef/rest-api-doc — (current, official docs)
[15] Cochrane / CSL: citeproc-js — https://github.com/Juris-M/citeproc-js — (current, library)
[16] LSE Impact blog, Making retraction data freely accessible — https://blogs.lse.ac.uk/impactofsocialsciences/2023/09/27/making-retraction-data-freely-accessible-why-crossrefs-acquisition-of-the-retraction-watch-database-is-a-big-step-forward/ — (2023, commentary)
