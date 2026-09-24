---
title: Trust signals and credibility — what the research says works, and a truthful redesign of Relish's trust surfaces
queen: 10-business-strategy-legal
worker: w6-trust
date: 2026-09-23
topic_tags: [credibility, trust, web-credibility, honcode, jama-benchmarks, newsguard, trust-project, e-e-a-t, verified-contributors, corrections]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 17
---

## Summary (5 sentences max)
Two decades of credibility research converge on an uncomfortable pair of facts: readers say they judge health sites by source, credentials and citations, but in observation almost none of them open "about us" pages or read disclaimers, and the strongest first-impression driver is visual design (Fogg's prominence-interpretation theory; Eysenbach & Köhler 2002). The durable expert standards — JAMA benchmarks (authorship, attribution, disclosure, currency), the Trust Project's 8 indicators, NewsGuard's 9 criteria, Google's E-E-A-T for YMYL pages — all reward the same four things: named accountable humans, sources, money transparency, and dates. HONcode, the old health-site seal, was discontinued Dec 15 2022, so there is no badge to earn; trust now has to be demonstrated in-page. Fabricated stats, fake testimonials and stock "experts" are not just risky (see FTC file) but are the specific anti-patterns Google's 2023–2025 quality guidance and NewsGuard penalise. The redesign below replaces every unverifiable claim in the TrustBar, Experts and Community sections with statements that are true on launch day with a dozen articles and two real contributors.

## Key findings (bulleted, each with an inline source [n])
- **Stanford guidelines (Fogg, 4,500+ participants):** make it easy to verify accuracy (cite sources), show there is a real organisation behind the site (address, photos), highlight expertise, show honest and trustworthy people, make contact easy, design professionally, make it easy to use, update often, restrain promotional content, avoid errors of all types [1]. Prominence-interpretation theory: users must first notice an element, then interpret it; the most frequently noticed cue is design look, then information structure, then focus, then motive of the site [2][3].
- **Eysenbach & Köhler (BMJ 2002):** in focus groups users cited source, credentials, official stamps and citations as criteria; in the lab none of the 17 participants checked any "about us", disclaimer or disclosure page, and afterwards few could recall which site the information came from [4]. Trust cues must live inside the article, not on policy pages.
- **Metzger & Flanagin:** online credibility is mostly heuristic — reputation, endorsement (others trust it), consistency across sources, self-confirmation, expectancy violation (e.g., a typo or hard sell breaks trust), persuasive intent [5]. A visible sales pitch inside an article is an expectancy violation that discounts everything around it.
- **Expert standards agree on four pillars.** JAMA benchmarks: authorship (authors, affiliations, credentials), attribution (references), disclosure (ownership, sponsorship, conflicts), currency (dates posted and updated) [6]. NewsGuard: 5 credibility criteria (no false content, responsible gathering, corrects errors, separates news/opinion, honest headlines) + 4 transparency criteria (ownership/financing disclosed, ads labelled, conflicts revealed, writer names and contacts) [7]. Trust Project's 8 indicators include citations, methods, author expertise, and actionable feedback [8].
- **HONcode is dead.** HON discontinued certification Dec 15 2022; there is no successor seal with comparable recognition [9]. Quality seals research (Health On the Net era) already showed users rarely noticed them.
- **Google.** Quality raters apply the highest standards to YMYL health pages using E-E-A-T; the Jan 2025 guidelines add lowest ratings for scaled/low-effort AI content; the Sept 2025 revision is minor [10][11]. Google's own helpful-content guidance asks: is there clear sourcing, evidence of expertise, background on the author, and would you trust this for your money or life? [12]
- **Credibility labels have small average effects.** A large field experiment found source-credibility labels (NewsGuard) had limited average effects on news diet quality and did not reduce misperceptions [13] — badges do not substitute for content-level cues.
- **Exemplary practice.** Healthline shows "Medically reviewed by [name, credential]" plus a medical-review date on every piece and publishes reviewer bios [14]. Examine publishes its research process and funding model ("100% from Examine+ memberships") and contractually bars researcher conflicts [15]. The Markup discloses perceived conflicts within articles and logs all post-publication changes [16]. CDR provides a public credential-verification system for RDs [17].
- **Anti-patterns to avoid** (from the same sources): unverifiable counters, fake testimonials (now illegal, see FTC file), stock-photo experts, "as seen on", paywalled sources, undisclosed affiliate links, and undated content.

## What Relish should do with this (concrete: feature, article, data, policy, or process)

**Ranked trust signals (evidence strength / effort):**
1. Named real author + real reviewer with verifiable credential link on every article — strong / M
2. Inline citations with a visible source list and evidence grade — strong / S (already designed)
3. Three dates: published, updated, reviewed — strong / S
4. "How we make money" page + per-article disclosure line — strong / S
5. Professional, error-free design (first-impression driver) — strong / already
6. Public corrections log (even if empty: "0 corrections since launch — here's how to report one") — medium-strong / S
7. Real founder page with photo, location, contact — strong / S
8. "How this article was made" box (who wrote, who reviewed, what changed, what we're unsure about) — medium / M
9. Reader feedback button on every article ("report an error") — medium / S
10. Structured data (Article schema with author, reviewer, dates, citations) so AI Overviews attribute Relish — medium / M
11. Verified-contributor programme (below) — medium / M
12. External mentions/press (when real) — medium / L

**Truthful redesign spec for launch (12 articles, 2 real contributors):**
- *TrustBar* — keep the four promises but reword as verifiable actions: "Every claim is cited — see the source list at the end of every article"; "Contributors are real, named and credential-checked — verify them yourself" (link to CDR lookup on each bio); "We are member-funded. No ads, no supplements, no sponsors yet — and here's the policy if that changes"; "Every article shows when it was written, updated and last reviewed". Remove any numeric counter until it is computed from the CMS.
- *Hero stat* — replace "438 articles, all cited" with a live count ("12 articles · 187 sources · last review 2026-09-20") rendered from data, or a non-numeric line ("Small library. Every line sourced.").
- *Experts section* — show only real people; if only two exist, show two, with credential, verification link, COI statement ("No paid relationships with food, supplement or pharma companies. Updated 2026-09"), and a "Join as a contributor" card in the third slot describing the vetting process.
- *Community section* — until real consented testimonials exist: replace quotes with a "What readers ask us" block (real anonymised questions) or the corrections/feedback promise; when testimonials arrive, show name (with permission), date, and "individual experience; results vary" where outcomes are implied.
- *Every article* — author/reviewer strip at top with credential links; evidence-grade badge with a tooltip explaining the scale; source list; three dates; "report an error" link; disclosure line ("No affiliate links in this article" / "Contains affiliate links to books — policy").

**Verified Contributor programme:**
1. Application with CV, credential numbers, and ICMJE-style disclosure (36-month lookback).
2. Founder verifies: CDR registry for RD/RDN, state board for LDN/CDN, NSCA for CSCS, university registrar or ORCID/Google Scholar for PhDs; record the check date.
3. Public profile shows: name, credential(s) with a "verify" link, institution, COI statement and date, articles authored/reviewed, real photo (no stock; illustration allowed if labelled).
4. Annual re-verification and COI refresh; removal policy for undisclosed conflicts.
5. Contributors sign the editorial and sponsored-content policies.

## Adjacent-field connections (what other domain does this touch?)
- 01-product-ux: prominence — trust cues must sit where eyes go (article top, source list), not in the footer.
- 04-content-editorial: the "how this article was made" box is an editorial artefact; corrections log is a workflow.
- 07-platform-analytics-tech: live counters and Article schema come from the CMS; verification links are data fields.
- 11-claude-meta-system: if AI assists drafting, Google's scaled-content rule and Healthline's "no generative AI" stance argue for an explicit, honest AI-use statement.

## Open questions / what we could not verify
- No RCT found that isolates the effect of "medically reviewed by" labels on reader trust for nutrition content specifically.
- Whether Google's AI Overviews preferentially cite pages with Article/Person schema (widely claimed by SEO vendors; not confirmed by Google).
- What replaced HONcode in EU health-literacy policy (none found).

## Sources
[1] Stanford Guidelines for Web Credibility — Stanford Web Credibility Project — https://credibility.stanford.edu/guidelines/index.html — (2002, research guidelines)
[2] Prominence-Interpretation Theory — Fogg, CHI 2003 — https://credibility.stanford.edu/pdf/PITheory.pdf — (2003, conference paper)
[3] Prominence-Interpretation Theory — Nielsen Norman Group summary — https://www.nngroup.com/articles/prominence-interpretation-theory/ — (article)
[4] Eysenbach G, Köhler C. How do consumers search for and appraise health information on the world wide web? BMJ 2002;324:573 — https://pmc.ncbi.nlm.nih.gov/articles/PMC78994/ — (2002, qualitative study)
[5] Metzger MJ, Flanagin AJ. Credibility and trust of information in online environments: the use of cognitive heuristics. J Pragmatics 2013 — https://www.sciencedirect.com/science/article/abs/pii/S0378216613001768 — (2013, review)
[6] JAMA benchmark criteria (Silberg et al. 1997) — summary table — https://www.researchgate.net/figure/Journal-of-American-Medical-Association-JAMA-benchmark-criteria_tbl1_339976668 — (1997, criteria)
[7] Website rating process and criteria — NewsGuard — https://www.newsguardtech.com/ratings/rating-process-criteria/ — (2025, methodology)
[8] Trust Indicators — The Trust Project — https://thetrustproject.org/trust-indicators/ — (standard)
[9] Health On the Net Foundation — Wikipedia (HONcode discontinued 15 Dec 2022) — https://en.wikipedia.org/wiki/Health_On_the_Net_Foundation — (encyclopedia; confirm at https://www.hon.ch/en/certification/updates.html)
[10] Search Quality Rater Guidelines: an overview — Google — https://services.google.com/fh/files/misc/hsw-sqrg.pdf — (2025, guidelines)
[11] Google Quality Raters Guidelines update Sept 2025 — https://www.seo-kreativ.de/en/blog/google-quality-raters-update_9-25/ — (2025, blog summary)
[12] Creating helpful, reliable, people-first content — Google Search Central — https://developers.google.com/search/docs/fundamentals/creating-helpful-content — (docs)
[13] News credibility labels have limited average effects on news diet quality and fail to reduce misperceptions — Science Advances 2022 — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9075792/ — (2022, field experiment)
[14] What does it mean if content is medically reviewed? — Healthline — https://www.healthline.com/health/medically-reviewed-content — (policy page); process: https://www.healthline.com/about/process
[15] Examine research process — https://examine.com/about/research-process/ — (2026, policy page)
[16] Ethics Policy — The Markup — https://themarkup.org/ethics — (policy page)
[17] CDR Online Credential Verification System — https://secure.eatright.org/v14pgmlib/prd/cdrvfy001?spage=ICRED — (registry)
