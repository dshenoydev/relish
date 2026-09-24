---
title: Retraction and verification sweep of the Relish research corpus
queen: 00-king
worker: integrity-auditor
date: 2026-09-23
topic_tags: [retraction, citation-integrity, crossref, openalex, retraction-watch, do-not-cite]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 4
---

## Summary (5 sentences max)
Every identifier in `research/*/raw/*.md` (80 raw files at final scan; the corpus grew from 68 to 80 while the sweep ran) was extracted and checked against Crossref `update-to`/`updated-by`, OpenAlex `is_retracted`, PubMed publication types and a full local copy of the Retraction Watch database (72,691 rows, Crossref public mirror). 442 unique DOIs and 139 PubMed IDs were resolved, and 1,407 source-title strings were fuzzy-matched against Retraction Watch titles. Result: **one live citation of a retracted paper** (Potter et al. 2022, PLoS One, planetary-health file), **zero** citations of the original Tian 2018 or Storhaug 2017 papers (both are cited only via their retraction notices, correctly), **zero** Wansink papers cited, and the "2024 Cell Metabolism semaglutide microbiome study" confirmed unlocatable in PubMed and Crossref. 21 cited papers carry a publisher correction or erratum (none material to the claims they support, but one Cochrane review is cited in a superseded version). A machine-enforceable `do-not-cite.json` (24 entries) sits next to this file.

## Method
1. **Extraction.** Regex over all raw files for DOIs (`10.\d{4,}/...`, including URL-encoded `%2F` forms), PubMed IDs (`pubmed/NNN`, `PMID`), Elsevier PIIs (`PIIS...`, `pii/S...`) and every line under `## Sources`. Counts at final scan: 163 literal DOIs, 139 PMIDs, 67 PIIs, ~1,400 source lines.
2. **Resolution.** PMIDs -> NCBI esummary (publication type + DOI). PIIs -> Crossref `alternative-id` filter. Source lines with no identifier that looked like papers (236) -> Crossref `query.bibliographic`; 122 resolved with title similarity >= 0.6, 114 were guidelines, docs, blogs, vendor pages or classic books with no DOI.
3. **Status checks.** For each of 442 unique DOIs: Crossref `/works/{doi}` (`update-to`, `updated-by` types: retraction / correction / erratum / expression_of_concern / new_version) and OpenAlex `is_retracted`. Independently, every DOI and PMID was matched against Retraction Watch `OriginalPaperDOI` / `OriginalPaperPubMedID`, and every source-title string was token-Jaccard matched (>= 0.55) against all 72,691 Retraction Watch titles to catch papers cited without an identifier.
4. **Targeted checks.** Direct Crossref/OpenAlex/RW lookups for Tian 2018 (10.1037/pspa0000113), Storhaug 2017 (10.1016/S2468-1253(17)30154-1), PREDIMED 2013 (10.1056/NEJMoa1200303), all 40 Wansink entries in RW; PubMed search for the semaglutide/Cell Metab claim; web spot-checks for six load-bearing named studies (Purcell 2014, Lally 2010, Hall 2019, Sutin 2015, Jebeile 2019, Storhaug retraction notice). Grep of all raw files for Wansink-derived claim phrases (small plates, serving bowl, clean plate, fruit bowl, 100-calorie, mindless eating, hungry shoppers).
5. **Unverified-citation grep.** Phrases: not fetched, from memory, general knowledge, could not verify/locate/confirm, unverified, abstract only, paywalled, secondary source, cited via, not re-fetched, recalled.

Rate limiting: Crossref and OpenAlex polite pools with a mailto and 0.3-0.4 s spacing; no 429s encountered. Nothing in any raw file was edited.

## Table 1 — RETRACTED / CORRECTED / EXPRESSION-OF-CONCERN sources

### 1a. Retracted papers (Retraction Watch + Crossref + OpenAlex agree)

| DOI | Title (year, journal) | Status | Files citing it | What depends on it | Recommended action |
|---|---|---|---|---|---|
| 10.1371/journal.pone.0272800 | Effects of environmental impact labels on the sustainability of food purchases: two RCTs in an experimental online supermarket (Potter et al. 2022, PLoS One) | **RETRACTED 2024-08-22** (notice 10.1371/journal.pone.0309440; reason: incorrect nutrition labels displayed in Study 2; retract-and-replace). Republished Study-1-only version: 10.1371/journal.pone.0309386 (PMID 39226274). | `09-innovation-frontier/raw/planetary-health-climate-and-food-systems.md` [9] — the file links the retracted 2022 DOI as the primary source and the 2024 PMID as a "follow-up". | Key finding "Follow-up RCTs in an experimental online supermarket showed small but real shifts" and the adjacent-field note that eco-label framing is a copy-style question. Not in the README top-10. | Queen 09: replace [9] with the 2024 republished DOI only, drop the 2022 link, change "RCTs" to "RCT (Study 1; Study 2 withdrawn)". Claim survives with the replacement. |
| 10.1037/pspa0000113 | Enacting rituals to improve self-control (Tian, Schroeder, Haubl, Risen, Norton, Gino 2018, JPSP) | **RETRACTED 2024-02-01** (notice 10.1037/pspa0000374, PMID 38466335; reason: errors in data and analyses). | Original DOI is cited **nowhere**. The retraction notice is cited, explicitly as a warning, in `08-adjacent-fields/raw/anthropology-religion-and-ritual.md` [8] and `03-coaching-behavior-change/README.md` [T15]. | Nothing; both files say "do not cite". | No change. Keep on do-not-cite list so no future article picks it up from wellness media. |
| 10.1016/S2468-1253(17)30154-1 | Country, regional, and global estimates for lactose malabsorption in adults (Storhaug et al. 2017, Lancet Gastroenterol Hepatol) | **Expression of concern 2024-08** (10.1016/S2468-1253(24)00241-3); **RETRACTED 2025-01** (10.1016/S2468-1253(24)00398-4, PMID 39674208; reason: national estimates from non-representative subpopulations). Companion comment 10.1016/S2468-1253(17)30180-2 also retracted. | Original DOI is cited **nowhere**. Retraction notice cited in `05-equity-culture-identity/raw/race-in-nutrition-science.md` [10], `05-equity-culture-identity/raw/misinformation-and-myth-ecology.md` [7], `09-innovation-frontier/raw/south-asian-pharmacogenomics-of-food.md`; EoC cited in the pharmacogenomics file. | Nothing; all three files use the retraction as the lesson. The "~65% of adults" figure is sourced to NIH/MedlinePlus, not Storhaug. | No change. Keep on list. Note for the dairy myth card: do not reuse any per-country percentage from the 2017 map. |
| 10.1056/NEJMoa1200303 | Primary prevention of CVD with a Mediterranean diet (PREDIMED 2013, NEJM) | **RETRACTED and republished 2018-06-13** as 10.1056/NEJMoa1800389. | Original DOI cited **nowhere**; `02-nutrition-science-data/raw/claim-audit-current-site.md` [19] cites the republished 2018 DOI and says "republished". | Mediterranean 5/5 rating on the homepage. | No change. Keep original on list. |
| (17 DOIs) | Brian Wansink lab papers (Cornell misconduct finding 2018; 18 retractions in RW) | **RETRACTED** (list embedded in do-not-cite.json). | **None cited.** Two new files discuss the retractions as content: `09-innovation-frontier/raw/sound-light-and-the-senses-at-the-table.md` [1] and `08-adjacent-fields/raw/architecture-pattern-language-and-urban-planning.md` [7][9]. Grep for derived claims (small plates, serving bowls, clean-plate, fruit bowl, 100-calorie, mindless eating) found no unattributed use. | Nothing. | No change. Author-level block in do-not-cite.json. |

### 1b. Unverifiable / probably fabricated

| Citation | Status | Files | Depends on it | Action |
|---|---|---|---|---|
| "2024 Cell Metabolism semaglutide microbiome study, 70 adults with T2D, 24 weeks" | **UNVERIFIABLE.** PubMed: `semaglutide[tiab] AND (microbiome OR microbiota)[tiab] AND "Cell Metab"[ta]` = 0 records; 2024 human semaglutide-microbiome PubMed records are all reviews. Crossref bibliographic search returns nothing. Only AI-generated search summaries assert it. | `09-innovation-frontier/raw/microbiome-fermentation-and-food-as-ecosystem.md` (open questions: "could not be located ... do not cite"). | Nothing; the file already refuses it. | Added to do-not-cite.json as a title-only entry so the future `/evidence-check` skill blocks it. |

### 1c. Corrections and errata on cited papers (none retracted; none changes the cited claim, but authors should cite the corrected version)

| DOI | Paper | Correction | Files |
|---|---|---|---|
| 10.1002/14651858.CD004307.pub6 | Cochrane: Incentives for smoking cessation | **Superseded** by pub7 (2025-01-13) | 03 accountability-and-social-mechanisms — update to pub7 |
| 10.1002/14651858.CD007457 | Cochrane: Mobile phone messaging for preventive health care | Superseded by pub2 (2012) | 03 digital-behavior-change-evidence — cite pub2 |
| 10.1016/j.cmet.2019.05.008 | Hall 2019 ultra-processed inpatient RCT | Two errata (2019-05-29 metabolic-chamber correction; 2020-10 one participant's diet order) | 02 key-topics-evidence-map |
| 10.1136/bjsports-2017-097608 | Morton 2018 protein meta-analysis | Correction 2020-09 (author list / affiliations) | 02 claim-audit (via PMID), 11 content-ops, 11 skills |
| 10.1038/s41591-024-03453-1 | Nihart 2025 microplastics in brains | Correction 2025-03-31; separate published methodological critiques | 09 emerging-and-weird-topics-scan (already marked contested) |
| 10.1161/CIR.0000000000000625 | 2018 AHA/ACC cholesterol guideline | Two corrections (2019, 2023) | 02 biomarkers, 05 south-asian-diets |
| 10.1161/CIR.0000000000001423 | 2026 ACC/AHA cholesterol guideline | Two corrections (2026-06) | 02 biomarkers |
| 10.1161/CIR.0000000000000580 | AHA statement: ASCVD in South Asians (Volgman 2018) | Correction 2018-07 | 02 biomarkers, 05 south-asian-diets |
| 10.1161/HYP.0000000000000047 | AHA statement: Salt sensitivity of BP (Elijovich 2016) | Correction 2016-10 | 09 south-asian-pharmacogenomics |
| 10.1016/S0140-6736(18)31809-9 | Reynolds 2019 carbohydrate quality (Lancet) | Erratum 2019-02 | 02 claim-audit, 02 key-topics |
| 10.1016/S2213-8587(21)00088-7 | Caleyachetty 2021 ethnicity-specific BMI cutoffs | Erratum 2021-07 | 05 race, 05 south-asian-diets, 09 glp1 |
| 10.2337/dci23-0068 | Kanaya 2024 Diabetes in South Asians (MASALA) | Correction 2024-02 | 05 south-asian-diets |
| 10.1016/S2214-109X(19)30447-4 | Hirvonen 2020 affordability of EAT-Lancet diet | Erratum 2020-12 | 09 planetary-health |
| 10.1038/ijo.2012.229 | Garaulet 2013 timing of food intake and weight loss | Erratum 2013-04 (the file's source line resolves to the erratum DOI 10.1038/ijo.2013.18; cite the original) | 09 chrononutrition |
| 10.1136/bjsports-2023-106994 | Mountjoy 2023 IOC REDs consensus | Correction 2024-02 | 05 gender-womens-health |
| 10.1186/s12902-016-0128-4 | Cadegiani 2016 "Adrenal fatigue does not exist" | Correction 2016-11 | 05 gender-womens-health |
| 10.1186/s12906-021-03297-z | Mah 2021 magnesium for insomnia SR | Correction 2024-12 | 02 claim-audit |
| 10.3389/fnut.2024.1424972 | Xu 2024 creatine and cognition SR | Corrigendum 2025-02 | 09 emerging-and-weird-topics-scan |
| 10.3945/an.116.013052 | Schwingshackl 2016 NutriGrade | Erratum 2017-03 | 02 evidence-grading-systems |
| 10.1016/j.cdnut.2024.103790 | Indian Nutrient Databank paper 2024 | Erratum 2025-05 | 02 open-data-apis-food |
| 10.1002/oby.21226 | Svetkey 2015 CITY trial | Erratum 2016-01 | 03 digital-behavior-change-evidence |
| 10.1016/j.mgene.2019.100549 | TAS2R38 polymorphism paper 2019 | Erratum 2022-09 | 09 south-asian-pharmacogenomics |

## Table 2 — UNVERIFIED load-bearing citations (from the workers' own admissions, checked where possible)

Status key: **resolved here** = the auditor confirmed the identifier/title exists and is unretracted, so the worker's "from memory" flag can be cleared; **still open** = the underlying number or wording has not been read against the primary.

| File | Citation / claim | Why unverified | Status / action |
|---|---|---|---|
| 03 digital-behavior-change-evidence [21] | LeBlanc 2018 USPSTF evidence report, DOI "from memory" | Worker did not fetch | **Resolved here**: 10.1001/jama.2018.7777 resolves to the correct JAMA 2018 report. Clear the flag. |
| 05 race-in-nutrition-science [8] | Itan 2010 lactase persistence map, "from memory" | Not re-fetched | **Resolved here**: 10.1186/1471-2148-10-36 is correct (BMC Evol Biol 2010). Clear the flag. |
| 05 south-asian-diets [8][12] | ACC/AHA 2018 cholesterol guideline; Hooper 2020 Cochrane saturated fat | Cited from memory | **Resolved here**: both DOIs correct and current (note the AHA guideline has two corrections; Hooper pub3 is the current version). |
| 08 aviation-medicine [Pronovost 2006] | Keystone ICU checklist effect | Not fetched | **Resolved here**: 10.1056/NEJMoa061115 exists, unretracted. Exact figures (CRBSI rate 2.7 -> 0 per 1,000 catheter-days at 3 months, up to 66% reduction sustained at 18 months) still need to be pulled from the paper before quoting. |
| 09 microbiome-fermentation (open questions) | "2024 Cell Metab semaglutide microbiome, 70 adults" | Could not locate | **Confirmed non-existent** in PubMed/Crossref. On do-not-cite list. |
| 03 README takeaway 9 | "Structured **adult** weight-loss programs do not raise ED symptoms (Jebeile 2019)" | Raw file correctly says Jebeile 2019 is children aged 8-17 (10.1111/obr.12866); the README generalised it to adults. The adult meta-analysis is Jebeile 2023, 10.1111/obr.13561. | **Still open (accuracy, not retraction)**: queen 03 should cite obr.13561 for the adult claim or restate as paediatric. Note a 2020 letter (Adams et al., 10.1111/obr.12968) disputes the 2019 analysis. |
| 01 onboarding-personalization-quiz [5] | Headspace ">100% course starts" from a vendor blog (403) | Vendor blog, primary experiment not fetched | Still open. Do not quote the number on the site; keep the design lesson. |
| 01 community-social-features | Anderson et al. 2014 "nasty effect" cited via Popular Science | Primary not fetched | Still open; primary is Anderson, Brossard, Scheufele et al., J Comput-Mediat Commun 2014, 10.1111/jcc4.12009 (unretracted per Crossref). Add the DOI. |
| 02 key-topics-evidence-map (open questions) | Menopause ~2 years earlier in South Asian women | "cited from memory" | Still open. Verify against SWAN / Indian cohort data before use. |
| 02 key-topics-evidence-map | 2025 US Dietary Guidelines alcohol outcome | Not fetched | Still open; check current DGA text. |
| 03 accountability [15] | Paul-Ebhohimhen 2009 group-vs-individual effect size | Paywalled; only p=0.03 confirmed | Still open; abstract gives the direction only. |
| 03 coaching-business-models [32] | Noom coach caseload 100+ | Competitor blog, no primary | Still open; label as unverified if used at all. |
| 03 digital-behavior-change | Burke 2022 SMARTER RCT numbers | Could not fetch; omitted | Fine as handled (numbers omitted). |
| 03 goal-setting-science [5][12][18] | 2025 online-MCII snacking RCT and Silva 2011 numbers from abstracts; Larimer 1999 not fetched; Fogg "celebration" has no controlled test | Abstract-only / not fetched | Still open. MCII 2025 = 10.1016/j.appet.2025.108209 (exists, unretracted). |
| 03 harm-avoidance | Patton 1999 BMJ dieting -> ED effect sizes (~18x / ~5x) from secondary summaries; NEDA crisis-text routing | Not fetched / not verified | Still open. Patton 1999 = BMJ 318:765, 10.1136/bmj.318.7186.765; pull the ORs from the paper before quoting. Check NEDA's current help page before printing any number. |
| 03 motivational-interviewing [6][28] | Michalopoulou 2022 MI meta-analysis GRADE/subgroups from abstract; Noom reply-time from a job listing | Abstract-only / job ad | Still open; the top-line -0.18 kg is from the abstract and is fine to quote as such. |
| 04 competitive-content-audit | NYT Well format; Healthline traffic decline 2023-25 | Could not verify | Still open; mark as unverified in any article. |
| 05 culturally-tailored | Oldways African Heritage Diet inflammation-marker claim | Only on Oldways' own blog | Still open; do not use. |
| 05 food-access-cost-and-class | Rickman 2007 via 2025 secondary; SNAP-Ed elimination under OBBB; MA cost of a healthy diet | Secondary / not confirmed / not fetched | Still open; the SNAP-Ed status is a policy fact that changes — verify at publication. |
| 05 gender-womens-health [4] | WHO 30% anaemia figure; USPSTF pregnancy nutrient recommendations | Standing fact sheet not re-fetched | Low risk; re-fetch at publication. |
| 05 misinformation-and-myth-ecology [1][14] | Denniss 2023 SR cited via a 2025 paper; Fernando 2019 Ramadan meta-analysis replaced by stand-ins | Not fetched | Still open; stand-ins (NMCD 2019 lipid MA, 2025 IJO MA) are verified unretracted. |
| 06 resend-sending-and-deliverability | Postmark ~$15 tier | From memory | Trivial; re-check pricing page. |
| 07 analytics-privacy-first | Umami pricing (secondary); Apple MPP effect on opens; Plausible vs CNIL list | Not verified | Low risk; re-fetch. |
| 08 anthropology-religion-and-ritual | van Gennep 1909, Turner 1969, Douglas 1972 | General knowledge, classic texts | Standard references; add editions before publication. |
| 08 art-design-and-editorial-craft | Serrell word counts (paywalled book); Lucky Peach/Kinfolk/Monocle comparisons | Not retrievable / general knowledge | Directional only; the Smithsonian numbers are the citable anchor. |
| 08 education-library | Anderson & Krathwohl 2001, Ahrens 2017, Luhmann | General knowledge | Standard references; add editions. |
| 09 air-quality-pollution [9][27] | Lucock 2017 letter wording; Heliyon 2026 hibiscus scoping review abstract-only | Not retrieved | Heliyon = 10.1016/j.heliyon.2026.e44583 (exists, unretracted). |
| 09 chrononutrition [15] | Dote-Montero CGM secondary outcomes "recalled from coverage"; CYP1A2 prevalence in Indians | Not verified | Still open; do not quote CGM numbers until read. |
| 09 microbiome-fermentation [23] | Idli B-vitamin fold-changes (secondary); BCCDC pH/hold wording (snippets); Lancet consensus from abstract | Not fetched / paywalled | Direction-only claims; fine as labelled. |
| 09 emerging-and-weird-topics-scan [12] | Nihart 2025 microplastics values | Contested in published critiques and has a 2025 correction | Already labelled "unresolved"; keep that label. |
| 09 glp1-as-food-demand-shock [1][2] | Cornell/Numerator basket data | Press release and trade coverage; working paper not read | Still open; quote as "university release reports". |
| 10 trust-signals | AI Overviews favour schema-marked pages | SEO-vendor claim, not confirmed by Google | Do not state as fact. |
| 11 content-ops [1][13]; 02 pubmed-tooling [11] | Walters & Wilder 2023 figures via search summary; arXiv 2604.03173 title only | Full text not read | Walters 2023 = 10.1038/s41598-023-41032-5 (verified exists). The 18-55% fabrication figure needs a read of the paper before it goes on `/how-we-write`. |

## Statistics
- Raw files scanned: 80 (68 when the sweep started; 12 were added by queens while it ran and were included in the final identifier pass and the Retraction Watch title match).
- Source lines under `## Sources`: ~1,400. Title strings matched against Retraction Watch: 1,407.
- Unique DOIs checked against Crossref + OpenAlex: **442** (163 literal, 128 via PMID, 29 via PII/new files, 122 via title resolution). Crossref resolved 441/442 (one APJCN DOI 404s at Crossref but resolves at OpenAlex).
- PubMed IDs resolved via esummary: 139; publication-type flags: 1 (the Tian retraction notice itself).
- Direct Retraction Watch DOI/PMID matches: 1 (Potter 2022). Title-fuzzy matches >= 0.55: 1 (same paper).
- **Retracted papers cited as live evidence: 1 of 442 (0.2%)**, retract-and-replace, claim survives with the replacement DOI.
- Retracted papers cited only through their retraction notices (correct usage): 2 (Tian 2018, Storhaug 2017 + companion comment).
- Papers with a publisher correction/erratum: 21 (4.8%); superseded Cochrane versions: 2.
- Unverifiable citation: 1 (semaglutide/Cell Metab), already refused by the worker.
- Worker-admitted unverified items: ~45 across 30 files; 4 resolved by this sweep (LeBlanc 2018, Itan 2010, AHA 2018, Hooper 2020), 1 README-level mis-generalisation found (Jebeile 2019 paediatric -> "adult").
- Web spot-checks of load-bearing named studies (Purcell 2014, Lally 2010, Hall 2019, Sutin 2015, Jebeile 2019, Storhaug notice): no retractions; Hall 2019 has two errata, Jebeile 2019 has a published critique letter.

## Do-not-cite list
`research/00-king/do-not-cite.json` — 24 entries: 5 specific retracted DOIs (Tian 2018; Storhaug 2017 and its companion comment; Potter 2022 with replacement DOI; PREDIMED 2013 with replacement DOI), 1 title-only unverifiable claim (semaglutide/Cell Metab), 1 author-level block (Wansink) plus the 17 individually retracted Wansink DOIs from Retraction Watch. Entries with `status: retracted-and-replaced` carry a `replacement_doi` that is allowed. Intended consumer: the `/evidence-check` skill proposed in `11-claude-meta-system/raw/skills-to-author-for-relish.md` and the monthly Crossref cron proposed in `02-nutrition-science-data/raw/pubmed-literature-tooling.md`.

## What Relish should do with this
1. **Queen 09, one-line fix**: in `planetary-health-climate-and-food-systems.md` [9], cite 10.1371/journal.pone.0309386 (2024, Study 1 only) and drop the retracted 2022 DOI. Needs from Amit: nothing.
2. **Queen 03, one-line fix**: README takeaway 9 — cite Jebeile 2023 (10.1111/obr.13561) for adults or restate as paediatric. Needs: nothing.
3. **Queens 03 and 05**: clear the "from memory" flags on LeBlanc 2018, Itan 2010, AHA 2018, Hooper 2020 (verified here); update Cochrane CD004307 to pub7. Needs: nothing.
4. **Site policy**: ship `do-not-cite.json` into the repo (`content/do-not-cite.json`) and have the citation resolver refuse any DOI on it; re-run this sweep monthly via the proposed Cloudflare cron against Crossref `updated-by` (retraction notices now arrive there from Retraction Watch within days). Needs: a contact email for the Crossref polite pool (already used: shenoy.am@husky.neu.edu); NCBI API key optional.
5. **Editorial rule** (for `/how-we-write`): a claim may cite a retract-and-replace paper only by its replacement DOI, and must say "republished" when the replacement changed the numbers (PREDIMED, Potter).

## Adjacent-field connections
- `02-nutrition-science-data/raw/pubmed-literature-tooling.md` (the cron this sweep prototypes), `11-claude-meta-system/raw/skills-to-author-for-relish.md` (`/evidence-check`), `04-content-editorial/raw/article-formats-and-series.md` (retraction as a review trigger), `10-business-strategy-legal/raw/privacy-terms-and-editorial-policies.md` (corrections policy).

## Open questions / what we could not verify
- 114 source lines have no DOI and did not resolve in Crossref; nearly all are guidelines, regulator pages, vendor docs, blogs or classic books (listed in the sweep's scratch output). None matched a Retraction Watch title. They cannot be retraction-checked and should be handled by the "re-fetch at publication" rule.
- Retraction Watch coverage lags for very recent (2026) retractions; Crossref `updated-by` is the faster signal and was checked for every DOI.
- Files added after this sweep's final scan (2026-09-23, 80 files) are not covered.

## Sources
[1] Crossref REST API, `/works/{doi}` with `update-to` / `updated-by` — https://api.crossref.org/ — (2026, API docs)
[2] OpenAlex Works API, `is_retracted` — https://docs.openalex.org/api-entities/works/work-object — (2026, API docs)
[3] Retraction Watch Database, Crossref public mirror (CSV, 72,691 rows, downloaded 2026-09-23) — https://gitlab.com/crossref/retraction-watch-data — (2026, dataset)
[4] NCBI E-utilities esummary/esearch (db=pubmed) — https://www.ncbi.nlm.nih.gov/books/NBK25499/ — (2026, API docs)
