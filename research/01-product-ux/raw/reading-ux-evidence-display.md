---
title: How evidence-based health sites display evidence, and what readers actually check
queen: 01-product-ux
worker: reading-ux-evidence-display
date: 2026-09-23
topic_tags: [evidence-grades, citations, trust-signals, reading-ux, last-reviewed, GRADE, Examine, credibility]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 16
---

## Summary (5 sentences max)
The best evidence sites separate two things a single "5/5 pips" collapses: *how certain* the evidence is (GRADE: high/moderate/low/very low) and *how big* the effect is (Examine: small/medium/large, direction arrows) [1][2]. Readers say they judge health sites by source and credentials, but observed behaviour shows almost nobody opens "about us", disclaimers or reviewer bios — visual design decides rejection in seconds, content credibility decides selection afterwards [4][5][6]. Only ~1 in 300 Wikipedia page views produces a citation click, so citations work mostly as a *visible* signal, not as something read [8]. NHS user testing found "last reviewed / next review due" dates are ignored in the footer but read and valued when placed directly under the content [3]. Third-party trust seals (HONcode) collapsed for lack of funding, and "medically reviewed" badges are now widely gamed, so Relish's credibility has to be earned inside the page, not stamped on it [9][10].

## Key findings (bulleted, each with an inline source [n])
- **Two axes, not one.** Examine computes an A–F grade from (a) magnitude of effect (hand-entered: small/medium/large/mixed/none, with direction arrows), (b) consistency of results, and (c) number and quality of studies; the visual keeps effect size and certainty legible separately [1]. GRADE certainty is set by five domains (risk of bias, inconsistency, indirectness, imprecision, publication bias) and yields four levels; Cochrane's "Summary of Findings" table shows both certainty and absolute effect per outcome [2].
- **Plain-language summaries work when structured.** A redesigned Cochrane PLS format led more lay readers to correctly understand benefits, harms and certainty, and was preferred — but an audit of 1,738 PLSs found none fully adhered to the standard, and only 0.7% addressed GRADE certainty at all; guidance explicitly bans GRADE jargon in the lay summary [2][11]. Lesson: encode certainty in plain words ("we're fairly sure" / "early days"), not in labels like "moderate certainty".
- **Said vs. did.** Eysenbach & Köhler (BMJ 2002): in focus groups users claimed to check source, professional design, "scientific touch"; in the lab *no participant* checked any about-us, disclaimer or disclosure, and few could later recall which site they'd used [4]. Stanford's 2,684-person study: "design look" was the most-mentioned credibility factor (46%) [5]. Sillence et al.: a staged model — design appeal drives *rejection* within seconds; content credibility and personalisation drive *selection* [6].
- **Citations are a signal more than a destination.** Wikipedia: 0.29% of page views click a reference (0.56% desktop, 0.13% mobile) [8]. Hover previews (Wikipedia Page Previews) were rated useful and non-distracting, with a ~650 ms delay to avoid accidental triggers [12]. Tufte/Gwern sidenotes keep the citation in the margin so the reader never leaves the line [13].
- **Reading completion is brutal.** Chartbeat: 45% of readers leave within 15 seconds; roughly half drop off at the fold, though below-the-fold content is viewed ~3x longer per pixel [7]. NN/g eyetracking: 65% of viewing time lands in the top 40% of a page regardless of length [14]. Medium: a "good" read ratio is 40–75%, and ~7 minutes is the sweet spot; longer pieces lose readers [15]. Progress bars for articles are contested (redundant with scrollbar, mildly distracting) [16] — the TL;DR-first structure Relish already uses is better supported than a progress bar.
- **Dates only work when placed with the content.** NHS 2018 testing: review dates in the footer, separated by a rule, went unnoticed; moved under the body text without the divider, users read them and called them helpful. The pattern requires a *whole-page* review to be honest [3].
- **Transparency indicators do move trust.** Trust Project's 8 indicators (expertise, methodology, sourcing, corrections, funding…) raised trust ~8% at The Mirror and improved reputation scores in a UT-Austin experiment [17]. Reuters DNR 2025: overall trust stuck at 40%; audiences reward openness about corrections, standards and methodology [18].
- **Badges get gamed; seals die.** HONcode, the 25-year health seal, was discontinued Dec 2022 for lack of sustainable funding and inability to manually verify thousands of sites [9]. "Medically reviewed by" is now a boilerplate SEO artefact with no shared standard; commercial and affiliate ties at large health publishers are a recurring criticism [10]. Google's YMYL/E-E-A-T guidance (2025 update) now weights demonstrated first-hand experience alongside credentials [19].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Split the pip into two glyphs.** Keep 1–5 pips for *certainty* ("how sure are we") and add an effect glyph (↑ small/medium/large, ↔ mixed, — none) for *size/direction*. On diet cards: "Certainty ●●●●○ · Effect on heart outcomes: medium ↑". Publish a `/how-we-grade` page modelled on examine.com/about/grades and GRADE, in the older-sister voice: what a 3 means, what would move it to 4.
2. **Verdict scale as data, not adjectives.** Map myth verdicts to a fixed 5-point ordinal (Busted / Mostly false / It's complicated / Mostly true / Confirmed) with a one-line "what would change our mind" under each. Store as a JSON field so it can be rendered consistently and audited.
3. **Reviewed-by block under the body, not the footer.** Move "Reviewed 11 days ago by Dr. Lin Wei" to a boxed block immediately after the last paragraph and repeat a compact version under the TL;DR: reviewer, review date, next review due, *what the review covered*, and a "Changelog" list (date · what changed). Without a CMS this is a per-article JSON meta object committed with the article.
4. **Sidenote-style citations with hover cards.** Replace `[n] → #sources` jumps with a `<Cite>` that (a) shows the citation on hover/tap after ~600 ms, (b) renders as a margin sidenote at ≥1100px, (c) carries a study-type chip (RCT / meta / guideline / observational / opinion) and year. Data lives in a per-article `sources.json`. This is the one place where "every claim is cited" becomes visible without a click.
5. **Sources section as a Summary-of-Findings mini table**, not a list: claim · best source · study type · certainty · effect. Three to six rows per article, above the full bibliography.
6. **Keep TL;DR first; drop the idea of a reading progress bar; add a "read in 3 / 7 / 14 minutes" toggle** (TL;DR only · key sections · full) since the 7-minute band retains best [15].
7. **Trust bar → trust ledger.** The homepage trust bar states four promises with no proof. Link each to a receipt page: `/standards` (methodology, correction log, funding, reviewer roster with real credentials and conflicts). This is the Trust Project pattern and it is what E-E-A-T raters are told to look for.
8. **Design polish is a trust feature, not decoration.** Because rejection is driven by look-and-feel in seconds [5][6], the placeholder photos are actively costing credibility; see the accessibility/image raw file.

## Adjacent-field connections (what other domain does this touch?)
- 02 nutrition-science-data: the grading rubric must be defined by the science queen; UI just renders it.
- 04 content-editorial: changelog/corrections policy, PLS-style writing rules (no GRADE jargon).
- 07 platform-analytics: measuring completion/hover-card use requires an analytics decision (privacy-first, e.g. Cloudflare Web Analytics).
- 10 business-strategy-legal: E-E-A-T and YMYL affect discoverability; a `/standards` page is also a liability shield.
- Triple-meta pointer for the queen: courts separate *admissibility* (is this evidence allowed) from *weight* (how much it counts) — exactly the certainty/effect split.

## Open questions / what we could not verify
- The exact percentages in the Stanford 2002 study by site category (health vs. finance) could not be extracted from the PDF; the 46.1% "design look" figure is from secondary reporting.
- Examine's grades page returned 403; details are from Examine's public descriptions in search snippets and should be checked against the live page before copying the model.
- No controlled study found on whether article progress bars change completion; only practitioner opinion.
- Whether hover-card citations change *trust* (vs. satisfaction) is unmeasured; Wikipedia measured usability, not credibility.
- How Relish will keep "last reviewed" honest with no CMS is a process question (git-committed meta + a quarterly review calendar).

## Sources
[1] How Examine calculates evidence grades — https://examine.com/about/grades/ — (2024, docs; page fetched 403, content via search snippets)
[2] Cochrane Handbook ch.14: Summary of findings tables and grading certainty — https://training.cochrane.org/handbook/current/chapter-14 — (2023, guideline)
[3] NHS digital service manual: Know that a page is up to date — https://service-manual.nhs.uk/design-system/patterns/know-that-a-page-is-up-to-date — (2018–2024, design pattern with user research)
[4] Eysenbach & Köhler, How do consumers search for and appraise health information on the WWW? BMJ 324:573 — https://pubmed.ncbi.nlm.nih.gov/11884321/ — (2002, qualitative study)
[5] Fogg et al., How do people evaluate a web site's credibility? Stanford Persuasive Technology Lab — http://credibility.stanford.edu/pdf/How_Do_People_Evaluate_a_Web_Site's_Credibility_v37.pdf — (2002, survey n=2,684)
[6] Sillence, Briggs, Fishwick, Harris, Trust and mistrust of online health sites, CHI — https://eprints.whiterose.ac.uk/9909/ — (2004, observational study)
[7] Chartbeat, Using Engaged Time to understand your audience — https://chartbeat.com/resources/research/using-engaged-time-to-understand-your-audience/ — (2013–2020, industry data); Slate summary https://slate.com/technology/2013/06/how-people-read-online-why-you-wont-finish-this-article.html
[8] Wikimedia Research, Which parts of an article do readers read / citation click rates — https://meta.wikimedia.org/wiki/Research:Which_parts_of_an_article_do_readers_read — (2018–2020, log analysis)
[9] Health On the Net Foundation / HONcode discontinuation — https://en.wikipedia.org/wiki/Health_On_the_Net_Foundation ; https://www.drugs.com/support/honcode.html — (2022, org notice)
[10] Healthgrades, Medically reviewed content: why it matters — https://resources.healthgrades.com/right-care/patient-advocate/medically-reviewed-content ; wellfr.com Healthline evaluation — (2023–2025, blog/secondary)
[11] Jelicic Kadic et al., Cochrane plain language summaries are highly heterogeneous with low adherence to the standards, BMC Med Res Methodol — https://pubmed.ncbi.nlm.nih.gov/27216616/ — (2016, audit)
[12] Wikimedia, Page Previews 2017-18 A/B tests & design write-up — https://www.mediawiki.org/wiki/Page_Previews/2017-18_A/B_Tests ; https://diff.wikimedia.org/2018/04/18/how-we-designed-page-previews-for-wikipedia/ — (2018, A/B test)
[13] Gwern, Sidenotes in web design — https://gwern.net/sidenote ; Tufte CSS https://edwardtufte.github.io/tufte-css/ — (2020, essay/docs)
[14] NN/g, Scrolling and attention (eyetracking, n=120) — https://www.nngroup.com/articles/scrolling-and-attention-original-research/ — (2018, eyetracking study)
[15] Medium read-ratio benchmarks — https://medium.com/swlh/what-is-a-good-read-ratio-on-medium-ee63d2f6fd9e — (2024, platform data / blog)
[16] UX Collective, Pros and cons of progress indicator as a scroll bar — https://uxdesign.cc/pros-and-cons-of-progress-indicator-as-a-scroll-bar-345f19967cb6 — (2019, blog)
[17] The Trust Project, Trust Indicators & research — https://thetrustproject.org/about/ ; https://thetrustproject.org/user-interviews-research-and-reports/ — (2022, org research)
[18] Reuters Institute Digital News Report 2025, executive summary — https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2025/dnr-executive-summary — (2025, survey)
[19] Google Search Quality Rater Guidelines / E-E-A-T & YMYL commentary — https://ipullrank.com/eeat-ymyl-ai-search — (2025, secondary analysis of Google docs)
