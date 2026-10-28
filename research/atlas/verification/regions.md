# Verification — `src/atlas/data/regions.json` (2026-09-27)

Independent verifier. Brief: PROTOCOL-4.md File 1, `research/atlas/region/LOG.md`, CLAUDE.md hard rules.
Every ref was fetched this session unless noted.

## How each source was read
| Ref | How fetched | Result |
|---|---|---|
| lee-2022-mmwr | cdc.gov 403s curl; full text + all three tables read from PMC8735562 via efetch | every state figure checked against Table 1 |
| kafai-2003, park-2015-ssb, looker-2002, bersamin-2007, binkley-2007, sanchez-pimienta-2016, webb-1988, farrar-2011, weiler-2023, dhillon-2009, cakmak-2009-zinc-india, suri-2016, mahaffey-2009 | PubMed abstracts (efetch) | checked |
| shikany-2015, verly-2021, antunes-2021, zava-2011, balk-2017, anjana-2025-indiab, boucher-2022, donin-2025 | PMC full text (efetch db=pmc) | checked |
| obrien-2017, ahmed-2021, agarwal-2002 | PMC front matter + abstract | checked |
| ods-potassium, -vitd, -magnesium, -calcium, -iodine, -selenium | curl of ODS pages | checked |
| iom-2000-selenium | nationalacademies.org reader, chapter 7 text | quote confirmed verbatim |
| passarelli-data | `output/2018_national_nutrient_intake_inadequacy_estimates.csv` from the GitHub repo | Japan Ca 0.691, Brazil Se 0.748, USA Se 0.0107: all match |
| gain-nfcms-2024 | PDF downloaded, text extracted | checked; authors Ojo, Akpata, Toromade confirmed |
| cnns-2019, nfhs5-india-report | Not re-read from the PDFs. Every state figure in regions.json was matched against `geo-g.json` indiaStates, whose 324 values were checked against the PDFs in `geo-g.md` | all region numbers match geo-g |
| wiki-* | MediaWiki API | used only as pointers for typical foods |

All 55 refs have `authors` and `expertise`. None matches `do-not-cite.json` (validator also clean).

## Corrected (the source says something different)
| Where | Was | Now | Source |
|---|---|---|---|
| us-west context and potassium gap | Nevada "lowest in the country" on fruit (8.6%) | second-lowest, after West Virginia (8.4%) | MMWR Table 1 |
| us-new-york context | fruit 15.3% "behind only Connecticut" | tied with Vermont (15.3%), behind only Connecticut | MMWR Table 1 |
| us-south vitamin-d gap | "25–57% **of groups**" under 62.5 nmol/L | 25–57% **of people, depending on the group** | Looker 2002 |
| india-north/south/east/northeast context | cereal share "of households" | "of adults surveyed" (INDIAB reports individual participants) | Anjana 2025 |
| india-northeast typical note | animal protein "led by Meghalaya" | led by Nagaland (7.4%E) and Mizoram (6.9%E); Meghalaya is 4.9%E | Anjana 2025 |
| india-south context and B12 strength | B12 deficiency "far lower than in the north" | low except Karnataka, which at 45.5% matches Punjab | CNNS via geo-g |
| india-south vitamin-d strength | only the two lowest southern states quoted | Kerala (31.6%) added as the exception | CNNS via geo-g |
| mexico context | calcium **and iron** short "in most adults" | calcium in most people over 5, iron in nearly half (">45%") | Sánchez-Pimienta 2016 |
| nigeria context | oil, sugar, salt, bouillon "in nearly every household" | eaten by nearly every respondent (the survey reports respondents) | GAIN NFCMS brief |
| japan calcium gap | "survey averages across much of Asia sit under 500 mg" next to Japan, implying Japan <500 | Japan's own survey average in Balk's table is ~533 mg (2003–07); stated as "near 530 mg" | Balk 2017 Table 1 |
| brazil context | rice and beans "Brazil's most common eating pattern" | the "traditional" pattern found in both surveys (the paper does not rank patterns by prevalence) | Antunes 2021 |
| brazil calcium gap | "Brazilians" | "Brazilians aged 10 and over" (survey population) | Verly 2021 |
| us-national iodine gap | pregnant women insufficient "especially those who skip dairy" | two separate ODS statements: pregnant women insufficient; low-dairy eaters also at risk | ODS iodine |
| india-punjab zinc gap | "much of India's rice–wheat belt grows on zinc-poor soil" | nearly half of India's cultivated soils are low in plant-available zinc, much of it under rice and wheat | Cakmak 2009 |

## Softened (overclaim from a larger area, a proxy, or unsourced framing)
- **Mercury as a DHA proxy** (us-northeast context, typical note and strength; us-new-york strength): Mahaffey measures blood mercury, which tracks fish *species* as well as amount. Now "a rough marker, not a DHA measurement". The New York strength now says it is Northeast census-region data and that no New York DHA data exist.
- **Selenium wording** (us-northeast, us-south, us-texas): "slightly lower" removed; Kafai reports a significant regional difference but the abstract gives no regional means, so "slightly" was not supported. us-midwest and us-west contexts said "than in the East"; now "than in the South and Northeast", as Kafai grouped them.
- **us-midwest vitamin D**: "Most of the region lies near or north of 42° N" is now "Much of the region". Missouri, Kansas and southern Ohio, Indiana and Illinois lie well south of it.
- **us-mississippi**: "in the heart of the stroke belt, where the heaviest Southern-pattern eaters were most likely to live" is now "in the stroke belt, where heavier Southern-pattern eaters were more likely to live". REGARDS reports the stroke belt as a region, not Mississippi. The soda note is now marked as regional data.
- **us-south typical notes**: "Added fats and fried food define the Southern pattern" is now "Foods that load on the REGARDS 'Southern' eating pattern". This avoids implying that Southerners eat this way. Park 2015 found the *regular soda* excess in the South. Sweetened coffee and tea were *higher* in the Northeast, so the note now names regular soda.
- **us-alaska context**: "as store food replaced them" was an inference. It is now "as traditional marine food fell (1960s–1990s)", which is what O'Brien measured (Yukon–Kuskokwim women only; the gap text already says so).
- **india-west context**: "a large vegetarian population" had no fetched source and edged into stereotype, so it was removed. "Strong dairy habits" is now "Gujarat's dairy protein intake is among India's highest" (INDIAB). Gujarat "led" fermented dairy protein is now "among the top", because it is tied with Haryana and Rajasthan at 0.7%E.
- **uk-south-asian context**: "The problem is not the food. It is the light" overclaimed, since Farrar found dietary vitamin D "very low" in both groups. It is now "light as much as food ... with little vitamin D in most diets". The deficiency line now names UK Biobank (57.2% winter / 50.8% summer, as reported in Boucher 2022) and the Donin survey years (2004–07).
- **mexico niacin strength**: the "ancient Mesoamerica" and "pellagra elsewhere" history is not in the fetched Suri 2016 abstract. It is now limited to what the review says: nixtamalization makes the niacin available and, for niacin, the processing is necessary.

## Complement foods: removed or changed (foods.json per-100 g values)
Every complement id was checked against `food-index-usda.tsv` / `food-index-ifct.tsv`. All ids exist and match their labels. Foods whose per-portion amount of the gap nutrient is trivial were removed:
| Region / nutrient | Removed | Why |
|---|---|---|
| us-south vitamin D | usda:175166 farmed catfish | 0.3 µg/100 g (0.26 µg per portion) |
| india-north, india-kerala, india-punjab vitamin D | ifct:P034 Indian mackerel | IFCT 0.2 µg/100 g (0.15 µg per portion). The "why" texts no longer name ayala |
| india-east, india-west-bengal iron | ifct:S009 small prawns | 0.87 mg/100 g |
| india-east vitamin A | ifct:D066 orange pumpkin | IFCT 12.4 µg RAE/100 g |
| india-kerala, nigeria folate | ifct:C019 moringa leaves | 42.9 µg/100 g, 21 µg per 50 g portion (kept where it is a real source: iron, vitamin A, calcium) |
| nigeria calcium | usda:169407 egusi seeds | 15 mg per portion |
| us-national iodine | usda:174210 shrimp | 13 µg per 3 oz (9% DV) in the ODS table |
| brazil magnesium | usda:170569 Brazil nuts | at a 6-nut portion the selenium exceeds the 400 µg UL. One nut gives ~19 mg Mg |

Other changes:
- `complementFoods` Brazil nut portion changed from 28 g ("about 6 nuts") to 5 g ("1 nut"). ODS says 68–91 µg per nut and that regular intake can cause toxicity, so six nuts (~400–550 µg) would reach or exceed the UL. The Brazil selenium "why" now reads "one a day or a few a week is plenty".
- The Nigeria vitamin A "why" now says to eat liver in small, occasional portions. Goat liver is 15,655 µg RAE/100 g, so a 50 g portion is about 7,800 µg, well over the 3,000 µg UL.
- Kept after checking: guava and amla in iron lists (the texts say they are there for vitamin C); modest but real sources such as wild blueberries (vitamin C), brown rice and pecans (fibre), avocado and banana (magnesium; both in the ODS magnesium table), eggs (vitamin D) and tuna (DHA). Canned pink salmon and the Alaska Native salmon entries have no vitamin D value in foods.json; they were kept because ODS lists salmon among the best vitamin D sources.

## Wiki fields and refs
- `us-alaska.wiki` "Alaska Native cuisine" does not exist, so it is now "Alaska Natives". `india-west.wiki` "Cuisine of Western India" does not exist, so it is now "Western India". `india-northeast.wiki` now points to "Northeast India". Its old target redirects to an empty "Cuisines" section.
- `wiki-east-india` ("East Indian cuisine") redirects to East India#Cuisine and could be confused with the Bombay East Indian community's cuisine. It now points to `East_India#Cuisine`. Added `wiki-bihari` (Bihari cuisine; litti, sattu confirmed) for the Bihar typical line.
- `wiki-northeast-india` now points to "Naga cuisine", which supports bamboo shoot and axone. The "fermented fish" in the NE typical line was not found in any fetched source, so it was removed.

## Kept (checked and correct)
- MMWR state figures: NE (PA 8.4 / VT 16.0), Midwest (veg 7.2 MI – 10.5 IN; fruit 8.7 MO – 13.0 IN; none ≥11%), South (KY 5.6, AL 6.7, OK/WV 6.9), West veg (NV 7.4 – AZ 12.8), fruit max AZ 14.8, TX 11.9/13.8, CA 13.6/11.3, MS 7.7/10.5, LA 7.3/11.2, NY 15.3/14.2 (85%/86% missed), HI 11.9/12.2, national 12.3/10.0. The Hispanic fruit claim (16.4%, the highest group) is correct.
- ODS: potassium 3,016/2,320 mg (NHANES 2013–14); vitamin D 92% / >97% below EAR; magnesium 48% (teens, men 71+); calcium 39% / 49%; iodine UIC 164 µg/L; selenium 108 µg and the food-transport sentence; Brazil nut 68–91 µg.
- Webb 1988 (Boston Nov–Feb, Edmonton Oct–Mar = "six months"); Kafai (14,619; Midwest/West > South/Northeast; low levels uncommon); IOM quote; Shikany (17,418; pattern foods; lower fibre, fruit and veg; stroke-belt states list); Park (South highest regular soda); Bersamin (548 people, 7 communities, 22% energy, nutrient directions); O'Brien; Binkley (93, 28.9 h/wk, 51% <30 ng/mL, mean age 24); Weiler (19.0%, South Asian OR 4.63); Ahmed (vitamin D >94%, Mg >45%, Ca >44%, fibre <25%, K <40%, n 11,992); Farrar (90% of white participants sufficient, all 15 South Asian participants insufficient); Donin (4,650; OR 25.49); Agarwal (12.4 vs 27.1 ng/mL); Dhillon (31° N 76° E; oilseeds 19–29 mg/kg); Zava (1,000–3,000 µg/day); Verly (44,744; >50% Ca, Mg, vitamin A; vitamin A and Mg rose among women; North/Northeast worst); Antunes (3 patterns; Midwest, Southeast, South); INDIAB (99/87/78/90%, Karnataka 47.6%, Bihar 53%, NE 13.6%E, North overweight 54%, East obesity lowest, West T2D 12%); NFCMS (95.4/85.2% folate, 31.3/11.6% vitamin A, 35.2% zinc, flours 57/29/28%, oil/sugar/salt/bouillon 88–99%, biofortified 3.4–13.5%, women >50% inadequate Ca, C, B1, B2, folate, B12; suspected high iodine).
- All India state percentages (anaemia, B12, vitamin D, zinc, folate, vitamin A) match geo-g. The "highest of 30 states" claims are correct: Punjab vitamin D, Gujarat B12 and zinc, Nagaland folate, WB adolescent anaemia; Jharkhand vitamin A is highest of 29.
- Passarelli model numbers stay flagged as model estimates (`weak`, "a model, not a blood survey").

## Left for the king
- `passarelli-2024.type` is "meta-analysis"; it is a modelling study. It is copied from geo-g with the same id, so I left it for a joint fix to keep the merge clean.
- CNNS and NFHS values were not re-read from the PDFs in this pass. They rely on the geo-g verification.
- 32 of the 128 complementFoods are now unused by any region (28 before this pass, plus 4 left orphaned by the removals above). This is by design, for the planner.

`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings. regions.json parses.
