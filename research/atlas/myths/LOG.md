# Queen Myths — log (2026-09-27)

Output: `src/atlas/data/myths.json` — 85 myths, 8 categories, 125 refs (schema: PROTOCOL-6.md, File 7;
verdict vocabulary uses `unsettled`, not `unknown`, per coordinator instruction).

Verdicts: busted 27 · mostly-false 31 · partly-true 18 · mostly-true 2 · unsettled 7 · true 0.
Categories: south-asian 17 · wellness-feed 15 · diet-culture 14 · household 12 · body 8 · ancient 7 ·
supplement-adjacent 6 · kids 6.

`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings (whole atlas). A separate local check confirmed
word limits (claim ≤20, origin ≤40, truth ≤60, kernel ≤30, who ≤25, intro ≤80), no banned words, every
ref id used and defined, no duplicate ids.

## Method
- PubMed E-utilities (esearch → esummary → efetch XML) for every journal ref: title, full author list,
  affiliations and abstract were read before citing. Numbers in `truth` come from the abstract text.
- Web pages fetched with a browser user agent and read in extracted text: WHO (sugars 2015, NSS 2023,
  aspartame 2023, alcohol 2023), FDA (MSG, raw milk, grapefruit), NIDDK (ulcer diet), NIAMS (vitiligo),
  NCCIH (turmeric), Linus Pauling Institute (iron, magnesium, vitamin A, chlorophyll), Endocrine Society
  (adrenal fatigue), Cancer Research UK and Canadian Cancer Society (sugar and cancer), Harvard Health
  (microwave), Smithsonian (carrots), Cleveland Clinic (sleepy-girl mocktail, cortisol cocktail),
  The Conversation (oatzempic), Wikipedia (shatapawali, pointer only), Banyan Botanicals, ANAD.
- ICMR-NIN Dietary Guidelines for Indians 2024 PDF downloaded and text-searched (repeated heating of
  oils, protein supplements, +350 kcal in pregnancy, no honey for newborns, iodised salt, ghee/butter).
- Sutton 2010 PDF downloaded and text-extracted (abstract, pp. 12–14 conclusion).
- bioRxiv preprint read via the bioRxiv API abstract (full text was rate-limited).
- Reused refs from timing.json / treats.json with the same id+url (cameron-2010, schoenfeld-2015,
  sievert-2019, trommelen-2023, fujiwara-2005, reynolds-2016, buffey-2022, miquel-kergoat-2015,
  fujihira-2020, wolraich-1995, mantantzis-2019, shukla-2015, vispute-2011, morton-2018, wagner-2014,
  ruddick-collins-2022, vujovic-2022, sabnis-2012, wiki-shatapawali, riordan-food-combining,
  anad-helpline, icmr-dgi-2024, lpi-*, nccih-turmeric, who-sugars-2015); each abstract/page re-read.
- do-not-cite list checked: no Wansink, Tian 2018, Storhaug 2017, PREDIMED-2013 or other listed item.

## Notable findings / surprises
- **Spinach decimal point is a myth about a myth.** Sutton (2010) found no decimal error in the 19th-century
  sources and traced the tale to a 1981 BMJ article; Popeye's creator chose spinach for vitamin A. The
  entry says so; Rekdal 2014 (which still repeats the decimal story) is cited only as the "academic urban
  legend" framing. Spinach still has ~6.4 mg iron per cooked cup (LPI), non-heme.
- **MSG review conflict of interest.** Obayashi 2016's first author is from the International Glutamate
  Technical Committee (industry); disclosed in `expertise` and paired with the FDA page.
- **Honey:** busted for babies (botulism; ICMR-NIN) but mostly-true for a child's cough (Cochrane 2018),
  and mostly-false as "healthier than sugar" (WHO counts honey as free sugar).
- **Late eating** is genuinely partly true (Vujovic 2022, Garaulet 2013) while "no carbs after 6 pm" is
  mostly false (Ruddick-Collins 2022) — kept as two entries to show the distinction.
- **Copper pot water** has lab support against enteric bacteria (Sudha 2009), a rare traditional practice
  with a measurable effect.
- **Shatapawali** ("a hundred steps") is the best-supported folk rule found: 10-minute post-meal walks
  lowered glucose more than one daily walk (Reynolds 2016).
- **Soaked almonds**: soaking did not lower phytate and slightly increased flatulence (Taylor 2018).
- **Lemon water** turned out partly true: lemon juice with bread lowered the glycaemic response (Freitas
  2022), while acidic foods are a tooth-erosion risk (Marschner 2024).

## Dropped or softened (and why)
- Dropped myths with no fetchable, credible source: "starve a fever / feed a cold" (no PubMed hit for
  the cytokine study I recalled), "coffee stunts growth", "chia-seed water internal shower" (choking case
  report not found in PubMed), "sweat detox" (Kuan 2022 only measures metals in sweat, does not test the
  claim), "jaggery is healthier than sugar" (no composition source read; WHO text does not name jaggery),
  "curd at night", "cold water after meals solidifies fat", "brown eggs", multivitamins (O'Connor 2022
  record had no abstract), carnivore diet, tomatoes-poisonous history.
- Origins dropped as unverified: Hay diet/William Hay for food combining; Kellogg for breakfast; the 1945
  Food and Nutrition Board sentence for "8 x 8" (Valtin full text blocked); TikTok dates for the cortisol
  cocktail and chlorophyll water (changed to "Social media, 2020s"); "Hollywood diet" origin wording kept
  only in `era`, no claim made.
- Claims removed during self-review because the source did not say them: "four hours later" (Vujovic
  abstract gives no gap), Pontzer's sample size, the "WHO-commissioned" label on Reynolds 2019, "FORCE
  consortium" on Marklund 2019, a soy-industry disclosure for Reed 2021 (not stated in the record), the
  "genes and sex set fat distribution" line (source not read), boiling milk as an equivalent of
  pasteurisation, food-list kernels for vitamin C and peanuts (choking advice) that lacked a read source.
- Supplements: Cleveland Clinic's sleepy-girl page suggests magnesium powder; we cite it only for the
  trend and say where magnesium occurs in food (LPI). Vitamin C, antioxidant, collagen and protein-shake
  entries argue from trials but recommend only food.

## Open questions for the king
- `anad-helpline` URL now redirects to `/get-support/eating-disorders-helpline/`; left unchanged to match
  treats.json. Update both together.
- Consider an evidence-auditor pass on the eight "news"/"fact-sheet" refs (Cleveland Clinic, Conversation,
  Smithsonian, Harvard Health) — they are pointers, not evidence, and are always paired with a study.
- Tone check requested for the South Asian entries (ghee, milk-fish, papaya, karela) by Diya before ship.
