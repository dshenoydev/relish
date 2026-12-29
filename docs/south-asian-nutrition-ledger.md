# Research ledger: what typical South Asian diets tend to run short of (Relish "choose for me")
Built 2026-12-29 by relish-meals. 12 research agents (9 topics + 3 forced-novelty passes), 6 independent checkers who did not write the cards. 149 cards shipped in `wt/src/plate/meals/gaps.json`; none dropped; every shipped card was re-opened at its source by a checker.

## What the two hypotheses came to
- H1 "dal lacks leucine": NOT SUPPORTED. IFCT 2017 gives leucine 67-79 mg/g protein in five dals vs the WHO 2007 adult figure 59; India's own ICMR-NIN guideline table says the same (84 mg/g on the vegetarian plate). Four independent routes (protein, audit, fillers, guide topics; checker re-derived the numbers). What dal is short of: sulphur amino acids (methionine + cystine), and lysine is the tightest margin in cereal-heavy mixes; wheat atta is the borderline leucine food (1.00). A grain of truth: digestible leucine in mung (4 toddlers) ~0.86 of the pattern.
- H2 "low vitamin D, indoor desk work": PARTLY SUPPORTED. Low 25-hydroxyvitamin D is common in named South Asian samples (India, Pakistan, Bangladesh, UK children 40-50% vs 3% White European, UK Biobank); indoor workers were lower than outdoor workers in Delhi (n=72 vs 573) and Kolkata (n=42); latitude/season decides whether winter sun makes any vitamin D (Boston, Edmonton, UK). NOT TESTED: "suburban white-collar" as such (no study compares suburban with urban office workers; one Delhi-NCR urban-vs-rural survey is a lead). Thresholds differ (12 / 20 / 30 ng/mL) and change the headline figure a lot.

## Checker results (pass / fixed / dropped / unverified)
- audit: 5 pass / 6 fixed / 0 dropped / 0 unverified
- b12: 9 pass / 5 fixed / 0 dropped / 0 unverified
- cooking: 7 pass / 7 fixed / 0 dropped / 0 unverified
- cost: 0 pass / 8 fixed / 0 dropped / 0 unverified
- desk: 7 pass / 6 fixed / 0 dropped / 0 unverified
- fillers: 8 pass / 2 fixed / 0 dropped / 0 unverified
- guide: 5 pass / 8 fixed / 0 dropped / 0 unverified
- iron: 9 pass / 5 fixed / 0 dropped / 0 unverified
- micros: 4 pass / 8 fixed / 0 dropped / 0 unverified
- protein: 9 pass / 4 fixed / 0 dropped / 0 unverified
- region: 10 pass / 3 fixed / 0 dropped / 0 unverified
- vitd: 7 pass / 7 fixed / 0 dropped / 0 unverified

## Source ledger by kind (summary; per-topic ledgers beside this file)
| Kind | Status |
|---|---|
| Papers and reviews (PubMed, Europe PMC) | read: abstracts for most, full text for ~25 (see each card's `read` tag) |
| National surveys (NFHS-5, CNNS, NNMB, INDIAB, Pakistan NNS 2011, UK NDNS) | INDIAB 2025 and Pakistan NNS 2011 and CNNS papers read; NFHS-5 and CNNS primary report NOT opened (403 / not fetched); no NDNS ethnic-group tables found |
| Food-composition tables | IFCT 2017 (amino acids, B12 history) and USDA SR Legacy read; USDA FDC web API rate-limited, bulk CSV used; SR has no iodine |
| Guideline bodies | ICMR-NIN 2024 and 2020 notes, NHS, UK SACN 2016, Food Standards Scotland read; NIH ODS 403 on some pages (fact sheets for fillers read); Sri Lanka review pages dead |
| Prices | BLS Nov 2026, USDA ERS Feb 2023, WRI 2013, FAO 2022, IFPRI rural India 2001-11; no ONS lentil series; no atta/ghee/dal retail prices; CRISIL thali only as snippets |
| Trade press, forums, social threads | NOT searched (leads only) |
| Other languages | searched Spanish, French, German, Portuguese: nothing relevant; Hindi, Bengali, Tamil, Urdu journals NOT searched |
| Preprints, theses, patents, trial registries | NOT searched |
Walls hit and not worked round: PMC article pages (bot check; Europe PMC used), NIH ODS (403 on some), FSIS/foodsafety.gov (403), FAO SOFI 2025 and TRS 935 (403), USDA retention table (403).

## Capture-recapture
Not computed: the topics were disjoint by design, so no overlap estimate exists. What was not searched is listed above; do not read "149 cards" as "the literature".

## Known weak spots
- Several cards rest on abstracts only (tag shown on each card). cost cards are US-centred; UK/Canada/India price series are thin.
- Cuisine-to-food lists in the fillers topic are culinary knowledge, flagged on the cards.
- The "relative cost tier" for each ingredient in `costs.js` is our own judgement (tier 1/2/3), not a price; the UI says so.
- Amit's example claims were treated as hypotheses; the cards say where they fail.
