# Nutrition Science & Data
**Queen:** 02-nutrition-science-data · **Workers:** 6 (executed in-line by the queen; the subagent pool was saturated by other queens, so each brief was researched and written directly) · **Raw files:** 6

## Why this domain matters for Relish (3 sentences)
Relish's entire pitch is "evidence-first," yet the site today has no methodology for its 1–5 pips, no citation plumbing, no food-composition data behind the calculators it advertises, and a bloodwork list that mixes guidelines with influencer canon. The audit found that roughly half of the site's numeric claims hold as written and the rest are directionally right but overstated in a consistent, fixable pattern (association → mechanism, precise numbers without provenance, "full stop" absolutism). Everything needed to fix this is free, public and mostly documented; what is missing is a rubric, a registry, two Workers, and a few decisions from Amit.

## The map
```
base
├── claim-audit-current-site.md ............ 13 site claims fact-checked, wording fixes, pip suggestions
├── open-data-apis-food.md ................. USDA FDC, Open Food Facts, DSLD, CNF, IFCT/INDB, Edamam/Nutritionix; data model + Cloudflare plan
├── biomarkers-and-what-to-test.md ......... guideline-tiered bloodwork list; DTC labs, CGM, DEXA; MA licensure framing
└── key-topics-evidence-map.md ............. 25 topics × (verdict, certainty, best source, controversy, South Asian angle); first-12 order
meta
├── evidence-grading-systems.md ............ GRADE, Cochrane, USPSTF, Examine, NutriGrade, NutriRECS; proposed 3-signal pip system + public methodology page
└── pubmed-literature-tooling.md ........... E-utilities, Europe PMC, OpenAlex, Crossref+Retraction Watch, Unpaywall; cite-as-you-write + yearly recheck; LLM safety rules
double-meta (this README, section below)
└── Why nutrition science is uniquely contested, and what that implies for a consumer site
triple-meta (this README, section below)
├── Forensic science after the 2009 NAS report / Daubert: "generally accepted" is not "validated"
├── Pharmacovigilance: signals, causality categories, and living surveillance as a model for source rechecks
└── IPCC calibrated language: separating confidence from likelihood, and publishing the vocabulary
```

## Top 10 takeaways
1. The site's protein range is right but the *reason* is misdescribed: 1.6 g/kg is where gains plateau; 2.2 is the confidence interval, not a target ([claim-audit](raw/claim-audit-current-site.md)).
2. "Slow loss regains less" is contradicted by the best RCT (Purcell 2014: identical regain at 3 years); keep the moderate-deficit default, change the justification ([claim-audit](raw/claim-audit-current-site.md)).
3. "30 plants a week is the single strongest predictor of microbiome diversity" rests on a 41-vs-44-person cross-sectional subgroup; keep the advice, disclose the evidence ([claim-audit](raw/claim-audit-current-site.md)).
4. One pip number currently conflates certainty, effect size and recommendation; every serious system separates them, and so should Relish's cards ([evidence-grading](raw/evidence-grading-systems.md)).
5. Rate claims for named outcomes, never whole diets: "Keto for epilepsy" is a 5, "Keto for long-term CVD" is an "I" ([evidence-grading](raw/evidence-grading-systems.md)).
6. Crossref now serves the Retraction Watch database for free in its `update-to` field; a monthly Cloudflare cron over a `citations.json` can make "sources rechecked on <date>" literally true ([lit-tooling](raw/pubmed-literature-tooling.md)).
7. LLMs fabricated 18–55% of references in a controlled test; they may verify a retrieved abstract against a sentence, never generate a citation ([lit-tooling](raw/pubmed-literature-tooling.md)).
8. USDA FoodData Central is CC0 and free with a data.gov key; the Indian Nutrient Databank (2024, 1,095 foods + 1,014 recipes, GitHub) closes the South Asian gap; Open Food Facts is share-alike and should stay a lookup, not a merged dataset ([open-data](raw/open-data-apis-food.md)).
9. Of the site's annual bloodwork list, only lipids, glucose and a one-time Lp(a) are guideline-grade for most adults; vitamin D and fasting insulin are explicitly not; B12, ferritin and ApoB are "ask if this applies," with unusually strong justification for South Asian and vegetarian readers ([biomarkers](raw/biomarkers-and-what-to-test.md)).
10. Of 25 core topics, fewer than ten rest on RCTs with hard endpoints; the highest-value first articles are the "guideline says X, internet says Y" set: seed oils, alcohol, sweeteners, soy, eggs, vitamin D testing ([evidence-map](raw/key-topics-evidence-map.md)).

## Feature / content / data proposals
| Proposal | Type | Effort | Needs from Amit | Raw source |
|---|---|---|---|---|
| Apply the 13 wording fixes to `lean.js`, `strength.js`, `longevity.js`, `home-part1.jsx`; harmonise fiber to one number; egg verdict → "Half True"; delete the "15% of every session" figure | content | S | Decision to accept the rewrites | claim-audit |
| Three-signal rating (certainty pips · effect size · our call) with an "I / we don't know" state; retire "Mostly vibes" | feature + policy | M | Decision to adopt; card redesign with queen 01 | evidence-grading |
| Public "How we rate evidence" page + 10-minute editor rubric + version log | content + process | S | Named methodology owner (Dr. Lin Wei persona); agreement to publish the rubric | evidence-grading |
| `citations.json` registry + `[[cite:DOI]]` MDX syntax + build-time Vancouver rendering via Crossref CSL | feature | M | NCBI API key (free); a contact email for polite pools | lit-tooling |
| Monthly Cloudflare cron: retraction/correction/newer-synthesis recheck → GitHub issue → "Sources rechecked" date and retraction banner | feature + process | M | GitHub fine-grained token (issues:write); cron trigger enabled; decision on LLM-assisted support checks and provider | lit-tooling |
| Curated ~2,000-food JSON (FDC Foundation/SR Legacy + INDB) in KV; client-side fuzzy search; powers protein calculator, grocery list, 30-plant tracker | data + feature | M | data.gov API key (free); decision to include IFCT/INDB-derived data with attribution | open-data |
| FDC live-search proxy (Pages Function, key in secret, KV cache) | feature | S | Same key set as Cloudflare env var | open-data |
| Optional Open Food Facts barcode lookup with NOVA display | feature | S | Decision on ODbL share-alike exposure (lookup only) | open-data |
| Publish the South Asian curated food subset back to GitHub under an open licence | data + community | M | Decision; licence choice | open-data |
| Rewrite Longevity step 05 and ship the printable three-tier bloodwork checklist with a source per row | content | S | Physician (MD/DO) reviewer; decision on linking DTC labs (recommend no affiliates) | biomarkers |
| "Reference range vs target" explainer; CGM and DEXA explainers with pips | content | S | Nothing | biomarkers |
| Coaching policy: coaches do not order, interpret or diagnose from labs | policy | S | Sign-off; MA health-law review (queen 10) | biomarkers |
| 25-topic backlog as the library plan; first-12 order; South Asian sidebars from the Dr. Anjali Mehra persona | content | L (ongoing) | Decision on physician review for condition-adjacent topics (GLP-1, PCOS, menopause) | evidence-map |

## Double-meta: why nutrition science is uniquely contested
Nutrition is the one health science where (a) everyone is an expert by lived experience, (b) the exposure cannot be blinded or, for chronic outcomes, randomised for the decades it would take, (c) the measurement instrument (the food-frequency questionnaire) is known to be noisy and self-flattering, (d) the industry that funds a large share of the research also sells the exposure, and (e) identity is attached to the answer in a way it is not for, say, statins. Ioannidis's hazelnut arithmetic and the "everything causes and prevents cancer" cookbook review are not fringe attacks; they describe the incentive gradient that turns modest cohort hazard ratios into headlines. The NutriRECS episode is the mirror image: when GRADE is applied honestly the answer is "low certainty" for almost everything, and the field's institutions react as if honesty were an attack. A consumer site is therefore operating in a discourse where both "eat whatever, it's all weak" and "this one study proves it" are rhetorically available and both are wrong. The implication for Relish is that its product is not conclusions but *calibration*: the ability to say "this is a 4 for this outcome and a 2 for that one, and here is why," repeatedly, in public, with a version history. That is rarer than good recipes and harder to copy. The second implication is voice discipline: the "older sister who reads" is trustworthy precisely because she says "I don't know" out loud; the current copy sometimes trades that for punchlines ("Mostly vibes," "full stop"), which is the same failure mode as the field's, at smaller scale.

## Triple-meta: what three foreign fields teach nutrition communication
- **Forensic science and the courtroom.** Bite-mark and hair-microscopy evidence was "generally accepted" for decades and admitted under Frye and then Daubert, until the 2009 National Academy of Sciences report found much of it had no validated error rate. Lesson: peer review and consensus are Daubert factors, not validation; the question a rating must answer is "what is the known error rate of this kind of evidence for this kind of claim?" Relish's rubric should carry a line for "what would falsify this," which is what an FFQ-based association usually cannot supply.
- **Pharmacovigilance.** Drug-safety systems do not wait for RCTs; they run continuous *signal detection* over reports, use graded causality categories (certain / probable / possible / unlikely / unassessable) rather than yes/no, and re-evaluate labels as evidence accrues. The proposed monthly source-recheck cron is exactly a pharmacovigilance loop for an editorial site: signal (retraction, contradiction, newer meta-analysis) → triage → label change → public log. The vocabulary "possible / probable" is also more honest than "busted / true" for myth cards.
- **IPCC calibrated language.** The Mastrandrea 2010 guidance note gives every author team two separate dials: *confidence* (very low → very high, from evidence and agreement) and *likelihood* (probabilistic: likely ≥66%, very likely ≥90%), with the vocabulary published so readers can decode any sentence. This is the strongest available model for Relish's three-signal cards and for the "How we rate" page: publish the words, use them identically everywhere, and never let a headline outrun the calibrated phrase in the body.

## Serendipity log
- The 2026 ACC/AHA dyslipidemia guideline (March 2026) has *just* replaced the 2018 one and moves Lp(a) to "measure at least once"; the site's bloodwork page can be first-to-market with plain-language coverage. Send someone to read the full text.
- The Indian Nutrient Databank is recipe-level, open, and unknown to most US nutrition sites; combined with household measures it is a defensible product moat for South Asian readers and a community contribution story. Worth a dedicated worker under queen 05 or 09.
- OpenAlex's `is_retracted` had a documented false-positive window (Dec 2023–Mar 2024); a "how we recheck sources" page that explains why Relish cross-checks three databases is itself content.
- Purcell 2014 (rapid vs gradual loss, same regain) is the kind of counterintuitive, well-sourced finding the coaching queen (03) can build a "we'll tell you when the folk wisdom is wrong" segment around.
- The Massachusetts §206 exemption for "furnishing information regarding food" is the legal seam between library and coaching; queen 10 should map exactly where Relish's coaching product crosses it.
- Suez 2022 (sweeteners alter microbiome and glycaemia within two weeks, person-specifically) plus Zoe-style personalised-nutrition marketing suggests a "personalised vs population evidence" explainer for queen 09's innovation frontier.

## Gaps
- No file on probiotics/fermented foods strain-by-strain; the evidence map's row 14 is a placeholder.
- No file on sports-nutrition timing beyond the audit (carbohydrate periodisation, hydration for athletes).
- Children, pregnancy, and older-adult protein/sarcopenia were out of scope.
- The pharmacovigilance parallel is drawn from field knowledge (WHO-UMC causality categories) rather than a fetched source; a worker should source it.
- Helms 2014, Garthe 2011, Bellisle 1997 and the South Asian menopause-timing figure are cited from field knowledge and flagged in the raw files; DOI-resolve before publication.
- The subagent pool was full, so all six briefs were executed by the queen directly; depth per file is good but breadth of searching per topic is lower than six parallel workers would have produced. Reruns with fresh workers on `key-topics-evidence-map` (one topic each) would raise confidence from medium to high.
