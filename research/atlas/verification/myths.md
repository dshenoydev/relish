# Verification: `src/atlas/data/myths.json`

Independent verifier, 2026-09-27. Scope: all 85 myths and 125 refs (126 after one addition) against
PROTOCOL-6 File 7, CLAUDE.md hard rules and `research/00-king/do-not-cite.json`.

## Method
- **PubMed**: all 98 PMIDs fetched in one E-utilities batch (esummary titles/authors/pubtype, efetch
  abstracts, affiliations for disclosure checks). Every PMID resolves to the cited title; none is flagged
  as retracted; no ref matches the do-not-cite list (no Wansink, Tian 2018, Storhaug 2017, PREDIMED 2013).
- **Full text** where the abstract was not enough: Sutton 2010 PDF, Fayet-Moore 2020 (Europe PMC),
  Sabnis 2012 (Europe PMC), ICMR-NIN Dietary Guidelines for Indians 2024 PDF (text-searched), bioRxiv API
  abstract for Buddemeyer 2019 (site returned 429).
- **Web pages** fetched with a browser user agent and read as text: FDA (MSG, raw milk, grapefruit), WHO
  (sweeteners, alcohol, aspartame, sugars), NIDDK, NIAMS, NCCIH, Linus Pauling Institute (iron, vitamin A,
  magnesium, chlorophyll), Endocrine Society, Cancer Research UK, Canadian Cancer Society, Harvard Health,
  Smithsonian, Cleveland Clinic (two pages), The Conversation, Banyan Botanicals, ANAD, Wikipedia.
- **News-type refs** (Harvard Health, Smithsonian, Cleveland Clinic x2, The Conversation, Banyan): each
  factual claim was traced to a primary or authoritative source or softened/attributed (see carrots,
  microwave, cortisol cocktail, oatzempic).
- **Rules checked**: tone (no mockery; South Asian entries on ghee, coconut oil, turmeric, haldi doodh,
  jeera water, karela, papaya, milk-with-fish, copper pot, shatapawali read line by line), whole-food only
  (no supplement recommendation anywhere; magnesium given as foods), ANAD line on weight/body entries,
  banned words (clean/cheat/guilt-free absent; "detox" appears only as the name of the claim), word limits,
  every ref id used and defined.

## Summary counts
| Outcome | Myths |
|---|---|
| Verified, no change | 42 |
| Corrected or softened (text only) | 26 |
| Verdict changed | 8 |
| ANAD line added only | 9 |
| Removed | 0 |

- ANAD line now on 19 weight/body entries (was 5; 14 added, some alongside other fixes).
- One ref added: `zaremba-2018` (Appetite RCT, primary source for the oatzempic fullness/GLP-1 point).
- Ref expertise updated with disclosures: `killer-2014` (PepsiCo), `adolphus-2016` (Kellogg grant),
  `miquel-kergoat-2015` (Wrigley/Mars), `anad-helpline` ("trained volunteers" not on the page), `rekdal-2014`.
- Verdict distribution after: busted 23 · mostly-false 39 · partly-true 14 · mostly-true 2 · unsettled 7.

### Verdicts changed
| Myth | Before → after | Why |
|---|---|---|
| chicken-soup-cold | partly-true → mostly-false | Claim is "cures"; only an in-vitro study; truth already said it does not cure |
| microwave-kills-nutrients | busted → mostly-false | Pellegrini 2010: vitamin C lost "in great amount" with every method, microwave included |
| milk-prevents-fractures | partly-true → mostly-false | No association in 195,102 women; men underpowered |
| fat-makes-you-fat | busted → mostly-false | Trials refute "low-fat is the way"; fat's energy density is a real kernel |
| lemon-water-morning | partly-true → mostly-false | Neither alkalising nor metabolism claim supported; glucose effect kept as kernel |
| alkaline-diet | busted → mostly-false (evidence weak) | Fenton 2016 found almost no research either way; "not justified" kept |
| milk-fish-vitiligo | busted → mostly-false (evidence weak) | Absence of any test, not a disproof; vitiligo is autoimmune (NIAMS) |
| vitamin-c-colds | partly-true → mostly-false | Prevention claim: RR 0.97 in the general population |

## Per-myth outcomes
| Myth | Category | Verdict | Outcome | Fields changed | Notes |
|---|---|---|---|---|---|
| spinach-iron-decimal | ancient | partly-true | Verified | - | Sutton 2010 PDF read: no decimal error in sources, story traced to Hamblin 1981 BMJ, Segar chose spinach for vitamin A. LPI: 6.4 mg per cooked cup; vitamin C enhances non-heme iron. |
| carrots-night-vision | ancient | partly-true | Corrected / softened | origin | Origin rested only on Smithsonian (news). No primary archive source found; origin now attributed to the Smithsonian history instead of stated as fact. Truth and kernel confirmed by LPI vitamin A (night blindness earliest sign; 19.1 M pregnant women, 5.2 M children). |
| apple-a-day | ancient | mostly-false | Corrected / softened | kernel | Davis 2015 abstract matches (8,399; adjusted OR n.s.; prescriptions marginal). Kernel "explains" softened to "may explain" (the paper does not attribute the gap). |
| chicken-soup-cold | ancient | **partly-true → mostly-false** | Verdict changed | verdict, truth | Rennard 2000 is an in-vitro study. Verdict partly-true contradicted the truth ("does not cure"); "never tested in people" was unsupported. Verdict to mostly-false, sentence limited to this study. |
| food-combining | ancient | busted | Verified | - | Golay 2000 matches (54, 6 weeks, similar loss). Banyan (Riordan, Ayurveda counsellor) is a pointer for current teaching only. |
| chew-32-times | ancient | partly-true | Verified | - | Christen 1997 (Fletcher 1895-1919) and Miquel-Kergoat 2015 match. Expertise now names Wrigley (Mars) as first-author employer. |
| water-with-meals | ancient | mostly-false | Verified | - | Fujihira 2020 matches (11 men; 2 °C water lowered contractions and intake). |
| msg-headache | household | mostly-false | Corrected / softened | truth | Obayashi 2016: with food, none of six studies significant except one female subgroup; "no more common" softened to "almost never". FDA page confirms GRAS, FASEB 3 g without food, 13 g vs 0.55 g glutamate. |
| eight-glasses | household | mostly-false | Verified | - | Valtin 2002 and Yamada 2022 match. |
| coffee-dehydrates | household | busted | Verified | - | Killer 2014 matches. Expertise now discloses PepsiCo employment of one author. |
| microwave-kills-nutrients | household | **busted → mostly-false** | Verdict changed | verdict, truth | Harvard Health (news) paired with Pellegrini 2010, which found large vitamin C losses with every method including microwaving. "Busted" too harsh; verdict to mostly-false, truth says all cooking destroys some vitamin C. |
| frozen-worse-than-fresh | household | mostly-false | Verified | - | Bouzari 2015 matches. |
| raw-always-better | household | partly-true | Verified | - | Dewanto 2002 matches (lycopene 2.01 to 5.45 mg/g at 15 min; vitamin C fell). |
| pink-salt-healthier | household | busted | Corrected / softened | truth | Fayet-Moore 2020 matches (31 salts, >30 g, one lead exceedance, from Peru). The iodine sentence was not in the source (full text checked); replaced with ICMR-NIN text (similar sodium in all salts; use iodised salt). |
| eggs-cholesterol | household | partly-true | Corrected / softened | kernel, who | Drouin-Chartier 2020 and AHA Carson 2020 match. Kernel about individual responders and "diabetes" in who were not in the read sources; replaced with the AHA statement and high-LDL only. |
| milk-mucus | household | mostly-false | Verified | - | Pinnock 1990 matches (60 challenged, 51 analysed). |
| milk-prevents-fractures | household | **partly-true → mostly-false** | Verdict changed | verdict, truth | Bischoff-Ferrari 2011: no association in 195,102 women, too few data in men. Unsourced line on weight-bearing movement removed. Verdict partly-true to mostly-false (the claim is prevention; the data show none). |
| lie-down-after-eating | household | mostly-false | Corrected / softened | kernel, evidence | Fujiwara 2005 OR 7.45 matches. Single case-control study: evidence moderate to weak; unsourced kernel ("unlikely to matter") replaced with a design caveat. |
| fat-makes-you-fat | diet-culture | **busted → mostly-false** | Verdict changed | verdict, who, refs | Tobias 2015 and DIETFITS match. Fat is energy dense (kernel), so "busted" overstated; verdict to mostly-false. ANAD line added. |
| carbs-make-you-fat | diet-culture | mostly-false | Verified | - | DIETFITS and Hall 2021 match. ANAD present. |
| breakfast-most-important | diet-culture | partly-true | ANAD added | who, refs | Sievert 2019 and Adolphus 2016 match. Adolphus expertise now discloses Kellogg funding. ANAD line added. |
| small-frequent-meals | diet-culture | busted | Corrected / softened | truth, who, refs | Cameron 2010 (16 adults) and Schoenfeld 2015 match; sample size added. ANAD line added. |
| no-carbs-after-6 | diet-culture | mostly-false | ANAD added | who, refs | Ruddick-Collins 2022 matches. ANAD line added. |
| eating-late-fattening | diet-culture | partly-true | ANAD added | who, refs | Vujovic 2022 and Garaulet 2013 match. ANAD line added. |
| negative-calorie-celery | diet-culture | busted | Corrected / softened | truth | bioRxiv API abstract read (net gain 24%). Overreaching "no food is known" clause replaced with what the study found. ANAD present. |
| grapefruit-burns-fat | diet-culture | mostly-false | Corrected / softened | truth, who, refs | Fujioka 2006 numbers match; "likely from eating fruit first" was speculation (authors: mechanism unknown); fixed. FDA page confirms statins and nifedipine. ANAD line added. |
| blood-type-diet | diet-culture | busted | Verified | - | Cusack 2013 and Wang 2014 match. |
| gluten-free-healthier | diet-culture | mostly-false | Verified | - | Lebwohl 2017 matches. |
| nuts-fattening | diet-culture | busted | ANAD added | who, refs | Guarneiri 2021 matches. ANAD line added. |
| diet-soda-weight | diet-culture | mostly-false | ANAD added | who, refs | WHO 2023 page matches (no long-term body-fat benefit, possible T2D/CVD, conditional). ANAD line added. |
| red-wine-heart | diet-culture | mostly-false | Verified | - | Stockwell 2016 and WHO Europe 2023 match. |
| organic-more-nutritious | diet-culture | partly-true | Verified | - | Smith-Spangler 2012 and Baranski 2014 match. |
| juice-cleanse-detox | wellness-feed | busted | Verified | - | Klein 2015 matches. "Detox" used only as the name of the claim. ANAD present. |
| lemon-water-morning | wellness-feed | **partly-true → mostly-false** | Verdict changed | verdict | Freitas 2022 (10 people) and Marschner 2024 match. Both parts of the claim (alkalises, metabolism) are unsupported; the glucose effect is a different benefit. Verdict partly-true to mostly-false; kernel keeps the benefit. |
| alkaline-diet | wellness-feed | **busted → mostly-false** | Verdict changed | verdict, truth, evidence | Fenton 2016: "almost no research to support or disprove". "Busted" with moderate evidence overstated the certainty; verdict to mostly-false, evidence weak, truth adds the authors' "not justified". |
| apple-cider-vinegar | wellness-feed | partly-true | ANAD added | who, refs | Shishehbor 2017 and Launholt 2020 match. ANAD line added. |
| sleepy-girl-mocktail | wellness-feed | unsettled | Corrected / softened | kernel | Howatson 2012, Pigeon 2010, Mah 2021 match. Cleveland Clinic used only for the trend (it suggests magnesium powder; we do not). "Pumpkin seeds" not in LPI page; kernel foods now match LPI (almonds, cashews, spinach, oat bran, brown rice). |
| cortisol-cocktail | wellness-feed | busted | Corrected / softened | truth, kernel, who | Cadegiani 2016 and Endocrine Society page match. Cleveland Clinic claim now attributed to the interviewed endocrinologist. Kernel causes (thyroid, anaemia) were not in the Endocrine page; replaced with its list. "Potassium-raising medicines" unsourced; who now cites kidney disease/dialysis per CC. |
| chlorophyll-water | wellness-feed | unsettled | Verified | - | LPI page matches (1-3% absorbed in animals; most OTC products are copper chlorophyllin; oral deodorant trial no better than placebo). |
| seed-oils-toxic | wellness-feed | mostly-false | Verified | - | Farvid 2014, Marklund 2019, Sacks 2017 match; ICMR-NIN advises against re-using heated oil. |
| saturated-fat-harmless | wellness-feed | mostly-false | Corrected / softened | truth | Hooper 2020 matches 21%. "Unsaturated beats refined carbohydrate" is not a Hooper finding (no significant subgroup difference); now attributed to the AHA advisory. |
| bulletproof-coffee | wellness-feed | unsettled | Corrected / softened | truth | "Almost no vitamins" was inaccurate (butter carries vitamin A); softened to little protein or fibre. |
| oatzempic | wellness-feed | busted | Corrected / softened | truth, who, refs | Rested on The Conversation for fullness. Added primary RCT Zaremba 2018 (4 g beta-glucan: fuller, no change in next-meal intake, no GLP-1 rise). Whitehead 2014 confirms LDL effect. ANAD line added. |
| raw-milk | wellness-feed | busted | Corrected / softened | truth | FDA page matches (143 outbreaks since 1987). Wood 1992 outbreaks were during "youth activities", not only school trips; wording fixed. |
| sugar-feeds-cancer | wellness-feed | mostly-false | Corrected / softened | truth | CRUK and Canadian Cancer Society match; weight-loss sentence reworded to CRUK's framing. |
| aspartame-cancer | wellness-feed | unsettled | Verified | - | WHO page matches (Group 2B, ADI 40 mg/kg, 9-14 cans). |
| glucose-spikes-dangerous | wellness-feed | unsettled | Verified | - | Hall 2018 and Shukla 2015 match. |
| coconut-oil-heart | south-asian | mostly-false | Verified | - | Neelakantan 2020 matches (LDL +10.47 mg/dL). Tone respectful to Kerala cooking. |
| ghee-poison | south-asian | mostly-false | Verified | - | ICMR-NIN: limit butter/ghee; menus use "oil/ghee 5 g". Tone checked: frames quantity, not blame. |
| ghee-cure-all | south-asian | mostly-false | Verified | - | Sharma 2010 matches (10% ghee raised triglycerides in Fischer rats; review also says moderate intake not shown harmful). Tone checked. |
| turmeric-cures | south-asian | mostly-false | ANAD added | who | NCCIH page and Nelson 2017 match. "Blood thinners" not in NCCIH; who now reflects NCCIH (high-absorption products, liver, pregnancy). |
| haldi-doodh-cold | south-asian | unsettled | Corrected / softened | truth, kernel | Truth asserted "will not shorten" while verdict is unsettled; softened to "a cure is unlikely". Kernel reworded to honour the family practice. |
| jeera-water-fat | south-asian | unsettled | Corrected / softened | truth, who, refs | Zare 2014: significant extra loss vs yogurt; "modest" was not stated, replaced with the comparison. ANAD line added. |
| rice-fattening | south-asian | partly-true | Corrected / softened | truth, who, refs | Hu 2012 is about diabetes, not weight; truth now says so; "Asian" narrowed to Chinese and Japanese cohorts. ANAD line added. |
| vegetarian-protein | south-asian | busted | Verified | - | Melina 2016, Mariotti 2019, ICMR-NIN (cereal:pulse 3:1) match. |
| spicy-food-ulcers | south-asian | busted | Verified | - | NIDDK text confirmed ("not found diet plays an important role"); Satyanarayana 2006 matches. |
| karela-cures-diabetes | south-asian | mostly-false | Verified | - | Ooi 2012 and Peter 2019 match. Tone checked. |
| diabetes-no-fruit | south-asian | mostly-false | Corrected / softened | truth | Muraki 2013 matches; bananas were also linked to lower risk (HR 0.95), added; "strongly" softened to "most clearly". |
| papaya-pregnancy | south-asian | partly-true | Verified | - | Adebiyi 2002 matches (rat; ripe safe, latex contracts uterus). Tone checked. |
| milk-fish-vitiligo | south-asian | **busted → mostly-false** | Verdict changed | verdict, truth, evidence | Sabnis 2012 full text lists fish + milk as potency incompatibility; no experiment on skin. NIAMS confirms autoimmune cause. "Busted"/moderate overstated a gap in evidence; verdict to mostly-false, evidence weak; truth now names the classical teaching respectfully. |
| copper-pot-water | south-asian | partly-true | Corrected / softened | truth | Sudha 2009 matches; unsourced "does not add health benefits" rephrased as what the study did not test. |
| soaked-almonds | south-asian | mostly-false | Corrected / softened | kernel | Taylor 2018 matches. Kernel "many people prefer" contradicted the trial (no acceptance difference for whole almonds); reworded. |
| shatapawali | south-asian | mostly-true | Verified | - | Reynolds 2016 and Buffey 2022 match; Wikipedia pointer for the term only. |
| dates-labour | south-asian | partly-true | Verified | - | Salajegheh 2024 and Sagi-Dain 2021 match. |
| eating-for-two | body | mostly-false | ANAD added | who, refs | Butte 2004 and ICMR-NIN (+350 kcal; +450 undernourished) match. ANAD line added. |
| metabolism-crashes-30 | body | busted | ANAD added | who, refs | Pontzer 2021 matches. ANAD line added. |
| starvation-mode | body | partly-true | Corrected / softened | truth | Fothergill 2016: regain was not correlated with adaptation; "makes regain easier" removed; n=14 added. ANAD present. |
| spot-reduction | body | busted | Verified | - | Vispute 2011 matches. ANAD present. |
| soy-feminises | body | busted | Verified | - | Reed 2021 matches. |
| sugar-rush | body | busted | Verified | - | Mantantzis 2019 matches. |
| comfort-food-mood | body | mostly-false | Verified | - | Wagner 2014 matches. |
| fibre-only-constipation | body | busted | Verified | - | Reynolds 2019 matches. |
| protein-30g-limit | supplement-adjacent | busted | Verified | - | Trommelen 2023 matches. |
| protein-shakes-needed | supplement-adjacent | mostly-false | Verified | - | Morton 2018 and ICMR-NIN match. |
| high-protein-kidneys | supplement-adjacent | mostly-false | Verified | - | Devries 2018 and ICMR-NIN match. |
| vitamin-c-colds | supplement-adjacent | **partly-true → mostly-false** | Verdict changed | verdict | Hemila 2013 matches (RR 0.97 general population). The claim is prevention; only extreme-stress groups benefited. Verdict partly-true to mostly-false. |
| antioxidant-pills | supplement-adjacent | busted | Corrected / softened | truth | Bjelakovic 2012 measured mortality only; "no protection from disease" narrowed to "did not lower deaths". |
| bone-broth-collagen | supplement-adjacent | mostly-false | Verified | - | Alcock 2019 matches. |
| sugar-hyper-kids | kids | busted | Verified | - | Wolraich 1995 matches. |
| avoid-peanuts-babies | kids | busted | Corrected / softened | truth | 13.7% vs 1.9% applied to the 530 skin-test-negative infants, not all 640; qualified. |
| honey-for-babies | kids | busted | Verified | - | Cox 2002, ICMR-NIN (no honey, glucose or water for newborns) and Oduwole 2018 (12 months+) match. |
| honey-cough-kids | kids | mostly-true | Verified | - | Oduwole 2018 matches. |
| juice-equals-fruit | kids | mostly-false | Verified | - | Heyman 2017, Nguyen 2024, Muraki 2013, WHO 2015 match. |
| picky-eaters-dislike | kids | mostly-false | Corrected / softened | truth | Wardle 2003: reward arm was intermediate and not significantly different from exposure; "worked less well" corrected. |
| honey-healthier-sugar | household | mostly-false | Verified | - | WHO 2015 free-sugars definition includes honey; matches. |

## Open items for the king
- **Carrots origin** still rests on one magazine history (Smithsonian, citing the World Carrot Museum
  curator's archive work). It is now attributed, not asserted. A primary archive citation (UK National
  Archives / Imperial War Museum file) would let it be stated plainly.
- **Sutton 2010** is published in the *Internet Journal of Criminology*, a lightly reviewed venue; its
  claims were checked against its own quoted primary sources and are reasonable, but an evidence-auditor
  may want a second source for the "Segar chose spinach for vitamin A" line.
- **`anad-helpline`** expertise text in myths.json now differs from treats.json; align the two files.
- A few gentle, unsourced kernels remain as common-sense framing (e.g. "a calming bedtime ritual can help",
  "spreading protein across meals is a reasonable habit"). They make no numeric or causal claim; the
  article-reviewer may prefer to cut or source them.

## Checks
- `node -e "JSON.parse(...)"` on myths.json: parses.
- `node scripts/atlas/validate.mjs`: errors 0, warnings 0 (whole atlas).
- Word limits (claim 20, origin 40, truth 60, kernel 30, who 25): all within; every ref id used and defined.
