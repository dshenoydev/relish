# Queen K: kitchen fails (off the rails, round 3, 2026-10-27)

**Queen:** 14-off-the-rails/k-kitchen · **Workers:** 3 · **Raw files:** 3

Raw files (PROTOCOL format, one per worker):
- `raw/spoilage-and-food-safety.md` (K1): mold rules by food, sour dal, rice and *B. cereus*, power cuts, thawing, Listeria, food-poisoning aftercare and danger signs.
- `raw/emergency-meals.md` (K2): forgot to soak or defrost, empty fridge, failed delivery, backup shelf, frozen vs fresh, microwave-only and kettle-only kitchens.
- `raw/cooking-disasters-and-rescue.md` (K3): burnt, oversalted, too spicy, watery, curdled, missing ingredients, overbought produce, leftovers fatigue, reheating.

The queen also added two sources directly, both fetched and read on 2026-10-27: CDC botulism signs [S53] and CDC power-outage safety [S54].

## Summary
Kitchen fails come in three kinds: food that might be unsafe (smell, mold, sat out, power cut), a plan that fell through (nothing soaked, defrosted or bought), and a dish that went wrong (salt, spice, split, burnt, boring). The safety answers are few, portable and official. Food comes out of the 40–140 °F zone within 2 hours (1 hour above 90 °F, which is most Indian summers). Smell can't tell you if food is safe, so never taste to check. Trim mold off hard cheese, but bin soft, wet or porous foods (paneer, dahi, bread). The fridge holds 4 hours without power, a full freezer 48 and a half-full one 24. Rice left out overnight is a toss, because the *B. cereus* toxin survives reheating [S1][S5][S2][S17]. The plan-fell-through answers are swaps, not heroics: masoor and moong need no soak, dry rajma must be boiled hard and never slow-cooked from raw, canned beans lose roughly 40% of their sodium when drained and rinsed, meat can be cooked from frozen (about 50% longer), and frozen vegetables hold vitamins about as well as fresh ones kept 5 days in the fridge [S23][S24][S25][S6][S29][S30]. Rescues are mostly physics: dilute salt (the potato trick is untested), cool chili burn with milk or dahi (skim works as well as whole), keep dahi gravies off a hard boil, and freeze produce before it turns [S36][S44][S40]. We propose 13 recovery articles, and the food-poisoning danger signs, botulism signs and pregnancy and older-adult Listeria risk should be safety intercepts that run before any article ranking [S10][S53][S11].

## What goes wrong
| failure | how common / who (cited if possible) | the recovery move (1 line) | covered by |
|---|---|---|---|
| Dal or curry left on the stove all day, now smells sour | Cook-ahead homes; hot kitchens above 90 °F get a 1-hour limit [S1] | Don't taste to check. Past 2 h (1 h if hot), toss it and make a 20-minute masoor dal [S1][S2][S24] | proposed `dal-smells-off` |
| Rice left in the cooker or pot overnight | Classic *B. cereus* setup; 21% attack rate in CDC's fried-rice outbreak [S17] | Bin it; reheating doesn't remove the toxin [S17] | `fridge-clock` (rule); proposed `dal-smells-off` (the moment) |
| Big pot cooled on the counter "until it's cold" | Batch cookers, Sunday prep | Next time split into shallow containers and refrigerate within 2 h [S1][S8][S18] | `sunday-pot`, proposed `dal-smells-off` |
| Gravy reheated a third time | Common in joint families | Reheat once, to a rolling boil, then discard (FSSAI) [S18][S52] | proposed `kal-ka-khana-remix` |
| Mold spot on hard cheese | Common | Cut at least 1 inch around and below; keep the rest [S5] | proposed `mold-trim-or-toss` |
| Mold on paneer, dahi or soft cheese | Warm, humid kitchens | Toss the whole thing (paneer by soft-cheese logic) [S5] | proposed `mold-trim-or-toss` |
| One green spot on the bread | Very common | Toss the loaf; porous food is contaminated below the surface [S5] | proposed `mold-trim-or-toss` |
| Dahi set overnight smells extra sour | South Asian homes | Sour isn't spoiled: setting is meant to ferment. Mold, pink or slime means toss (no official rule: UNRESOLVED) | `keep-your-dahi`; gap |
| Milk out of the fridge for hours | Common | Over 2 h above 40 °F: discard [S9] | proposed `power-cut-fridge` |
| Paneer slimy or sour-smelling before its date | Common | Toss; dates describe quality, and smell or texture problems win [S22][S5] | proposed `mold-trim-or-toss` |
| Fresh chutney (coriander or coconut) left out | Party and tiffin food | Treat as perishable, 2-hour rule (food-specific rule UNRESOLVED) [S1] | proposed `dal-smells-off` |
| Cut fruit out at a party | Parties, tiffins | Over 2 h (1 h if hot): toss, especially melon (Listeria) [S12] | `fridge-clock` |
| Egg curry or bhurji out all afternoon | Common | Over 2 h: discard [S16] | `fridge-clock` |
| Chicken or fish smells "off" | Common | Smell isn't the test, time and temperature are: if it was above 40 °F past the limit, toss [S2][S3] | proposed `dal-smells-off` |
| Raw moong sprouts for a pregnant guest, toddler or grandparent | Desi salads; higher-risk groups [S11] | Cook the sprouts until steaming [S12][S15][S31] | proposed `microwave-only-week` sidebar; `expecting` |
| Power cut, fridge off | Storms, Indian load-shedding | Keep doors shut; the fridge is safe for 4 h, the freezer 48 h full or 24 h half-full [S2][S54] | proposed `power-cut-fridge` |
| Freezer half-thawed after an outage | After any outage | Ice crystals or 40 °F or below: refreeze or cook [S2][S3] | proposed `power-cut-fridge` |
| Cooking on a camp stove or charcoal indoors during an outage | Outages, winter storms | Never indoors; CO risk [S54] | proposed `power-cut-fridge`; `snowed-in-pantry` |
| Freezer-burned chicken or peas | Very common | Safe: trim the dry spots [S7] | proposed `power-cut-fridge` |
| Forgot to defrost dinner | Very common | Cold-water bath (change water every 30 min), microwave, or cook from frozen about 50% longer [S6][S7] | proposed `forgot-to-defrost` |
| Meat thawed on the counter all day | Common habit | Discard; counter thawing is unsafe [S4][S6] | proposed `forgot-to-defrost` |
| Frozen chicken straight into the slow cooker | Busy parents | Don't; thaw first or use the stove or oven [S7] | proposed `forgot-to-defrost` |
| Forgot to soak rajma | Desi home cooks | Canned rajma drained and rinsed, or quick soak then a hard boil; never raw in a slow cooker [S23][S24][S25] | proposed `forgot-to-soak` |
| Forgot to soak chana | Same | Quick soak (boil 2–3 min, rest 1 h) then pressure-cook, or a can [S24] | proposed `forgot-to-soak` |
| Want dal tonight, nothing soaked | Everyone | Masoor or split moong: no soak needed [S24] | proposed `forgot-to-soak` |
| Canned beans taste too salty | Can users | Drain and rinse, about 41% less sodium [S25][S26] | proposed `forgot-to-soak` |
| Fridge empty, nothing in the house | People in homes that rarely cook dinner are about 8% of US adults [S28] | Eggs, poha, suji, a can, frozen peas: the 10-minute plate | `snowed-in-pantry` (adjacent); proposed `nothing-in-the-fridge` |
| Grocery delivery cancelled or late | App shoppers | The backup shelf and a 10-minute plate | proposed `nothing-in-the-fridge` |
| No supermarket nearby, no car | 14.5% of US households lived in low-income, low-access tracts in 2019 [S32] | Shelf-stable proteins and frozen vegetables [S21][S29] | `budget-desi-week` (adjacent); proposed `nothing-in-the-fridge` |
| Fresh vegetables all gone or bad | Everyone | Frozen vegetables match fresh ones kept 5 days in the fridge [S29][S30] | proposed `nothing-in-the-fridge` |
| Dented, bulging or leaking can | Pantry stockers | Throw out dented, leaking, bulging or rusted cans [S21] | proposed `nothing-in-the-fridge` |
| "Expired" can or packet | Everyone | Date means quality, not safety (except infant formula) [S22] | proposed `nothing-in-the-fridge` |
| Kids hungry in 10 minutes | Parents | Eggs cooked firm, roti, frozen peas [S16] | proposed `nothing-in-the-fridge` |
| Cooking for one, no energy | Living alone goes with less variety, especially in men [S33] | Eggs, frozen spinach and toast; one backup meal written down | `low-spoon-kitchen` (adjacent) |
| Stove broken, repair a week out | Renters | Microwave-only plates: cover, stir, stand, check [S20] | proposed `microwave-only-week` |
| Microwave food cold in the middle | Very common | Stir halfway, let it stand, check several spots [S20][S4] | proposed `microwave-only-week` |
| Only a kettle (hotel, dorm, gas cylinder ran out) | Travellers, students | Poha soaked in hot water, canned fish, fruit | proposed `microwave-only-week` |
| No pressure cooker | New movers, students | Lentils in a pot; canned beans [S24] | `first-time-cook` (adjacent); proposed `forgot-to-soak` |
| Dal or rice scorched on the bottom | Thick dal, cooker ran dry | Don't stir; ladle the top into a clean pot and bin the black layer (technique) | proposed `rescue-the-gravy` |
| Fear that burnt or brown food "causes cancer" | Acrylamide headlines | Cook to golden next time; FDA says no need to stop eating fried, roasted or baked foods [S34][S35] | proposed `rescue-the-gravy` |
| Sabzi or dal oversalted | Indian adults already average about 8 g salt a day [S38] | Add unsalted volume, or ladle out liquid and replace it; skip the potato | proposed `too-much-namak` |
| Believes the potato trick | Widespread; no peer-reviewed test (UNRESOLVED) | The potato soaks up salty liquid; it doesn't pull salt out | proposed `too-much-namak` |
| Curry far too spicy for kids or elders | Mixed-spice-tolerance tables | Dilute; serve dahi, raita or milk; a pinch of jaggery [S36] | proposed `too-much-namak` |
| Reaching for water or beer for chili burn | Common reflex | Milk (skim works) or something sweet beats water and fizz [S36] | proposed `too-much-namak` |
| Kadhi or dahi gravy split | Very common; yogurt sits near casein's clumping point [S44] | Whisk, temper with hot gravy, low heat, no hard boil; besan in the dahi first next time [S44] | proposed `rescue-the-gravy` |
| Curry too watery | New cooks, too much water in the cooker | Simmer uncovered, add a starch slurry or roasted besan, mash some dal [S47] | proposed `rescue-the-gravy` |
| Cream or malai sauce split | High heat with acid | Off the heat, whisk in a splash of cold cream (technique) | proposed `rescue-the-gravy` |
| No buttermilk or dahi for the recipe | US kitchens | 1 Tbsp lemon or vinegar plus milk to make 1 cup, rest 5 min [S45][S46] | proposed `swap-it-in` |
| No lemon | Anyone | ½ tsp vinegar per 1 tsp lemon [S46]; amchur or tamarind in curries (technique) | proposed `swap-it-in` |
| No tomato, onion, or ginger-garlic | Empty pantry; Jain kitchens | Dahi or tamarind for tang; hing and more tomato for no onion (technique, UNRESOLVED) | proposed `swap-it-in`; `vegetarian-and-jain-gaps` |
| No cornstarch or flour to thicken | Anyone | Swap thickeners: flour, cornstarch or roux each work [S47] | proposed `swap-it-in` |
| Greens wilted in the drawer | Vegetables are the most-wasted US food group, 22% [S49] | Slice, ice water 15–20 min; bin if slimy [S48] | proposed `save-the-sabzi` |
| Tomatoes going soft | Common | Scald, peel, freeze for gravy [S42] | proposed `save-the-sabzi` |
| Bananas overripe | Common | Mash with lemon and freeze [S43] | proposed `save-the-sabzi` |
| Dhania or pudina dying | Very common | Dry, wrap, freeze; cook with it rather than garnish [S41] | proposed `save-the-sabzi` |
| Overbought at the market | A family of four wastes almost $3,000 of food a year [S50] | Blanch and freeze the surplus the same day [S40] | `farmers-market-season` (adjacent); proposed `save-the-sabzi` |
| Bored of the same leftovers by day 3 | Sensory-specific satiety [S39] | Change texture or shape: wrap, paratha, a sour or crunchy topping | `sunday-pot` (partial); proposed `kal-ka-khana-remix` |
| Reheating palak or saag for a toddler | EFSA nitrite note on stored leafy vegetables [S51] | Refrigerate promptly; small kids shouldn't eat large amounts of long-stored spinach | proposed `kal-ka-khana-remix`; `toddler-table` |
| Reusing frying oil again and again | Indian homes | Reuse only a few times; bin if dark, thick or smoky (FSSAI, partly verified) | gap |
| Ate something dodgy, now vomiting | Anyone | Sip fluids or ORS; watch for the five danger signs [S10][S19] | proposed `the-day-after-bad-food` |
| Bloody diarrhea, fever over 102 °F, can't keep fluids down | Anyone | See a doctor now [S10] | proposed `the-day-after-bad-food` (safety card) |
| Pregnant and ate deli meat, soft cheese or raw sprouts | Pregnancy carries 10x the Listeria risk [S11] | Fever or body aches: call the provider [S13][S14] | `expecting`; proposed `the-day-after-bad-food` |
| Older parent sick after yesterday's leftovers | Nearly half of adults 65+ with lab-confirmed infection are hospitalized [S11] | Lower threshold to call the doctor [S10][S11] | `feeding-a-parent`; proposed `the-day-after-bad-food` |
| Ate from a bulging can, now blurry or double vision | Rare | Emergency: botulism signs, go now [S53] | safety intercept |
| Tiffin or delivery sat in a hot car | Commuters, Indian summers | 1-hour rule above 90 °F [S1] | gap (Queen D / Queen E) |

65 rows.

## New personas
All personas are internal composites (no names). Cites point to `## Sources`.

| ID | persona | situation | why it's real (cited) | what's missing on Relish |
|---|---|---|---|---|
| P-K01 | Working woman, 30s, cooks dal and sabzi in the morning for the day | Comes home at 7 pm in a hot kitchen, the dal smells sour, friends arrive at 8 | Above 90 °F the safe window is 1 hour [S1]; FSSAI's cooling rule is 60 to 21 °C within 2 h [S18] | A toss-or-keep call for the moment, plus a replacement dal; `fridge-clock` gives times, not the moment |
| P-K02 | Shared-flat student who leaves rice in the cooker overnight | Plans fried rice from it for lunch | CDC outbreak: rice cooled overnight, then fried; 21% of those who ate it fell ill [S17] | "Reheating doesn't save it" in sister voice |
| P-K03 | Family with a full chest freezer (parathas, meat, frozen peas) in a storm or load-shedding area | Power has been out 6 hours | 4/48/24-hour rules [S2][S54]; CO risk from indoor stoves [S54] | A power-cut card: keep or toss, refreeze, cook safely |
| P-K04 | Working parent, two kids, home at 7 pm | Chicken is frozen solid and the rajma was never soaked | Dry rajma's lectin is destroyed only by a hard boil [S23]; cooking from frozen is safe [S7] | Fast, safe swaps; slow-cooker warnings |
| P-K05 | Man in his 30s living alone, fridge holds condiments only | Delivery fatigue, too tired to shop | Living alone goes with less variety and fewer vegetables, especially in men [S33] | A backup shelf and 10-minute plates |
| P-K06 | Parent without a car in a low-access neighbourhood | The delivery slot fell through | 14.5% of US households lived in low-income, low-access tracts in 2019 [S32] | Shelf-stable and frozen insurance that is still whole food |
| P-K07 | Renter with a broken stove, or a student or traveller with only a kettle or microwave | Repair is a week out, or the gas cylinder ran out | Microwaves leave cold spots, so cover, stir, stand [S20] | Microwave-only eating that is still protein plus vegetables |
| P-K08 | Host, 30s, cooking for visiting in-laws | The sabzi is too salty or too spicy and the doorbell rings | Indian adults average about 8 g salt a day [S38]; milk halves chili burn [S36] | Five-minute dilution fixes; myth correction |
| P-K09 | Grad student cooking Mom's kadhi for the first time, on FaceTime | It turned grainy and watery | Yogurt proteins sit near the pH where casein clumps, so heat splits them [S44] | A no-shame rescue card for split, watery or burnt |
| P-K10 | Pregnant reader, or someone feeding a pregnant guest | Ate deli meat, soft cheese or raw sprouts, or leftovers that sat out | 10x Listeria risk; 1 in 4 pregnancies with listeriosis are lost [S11][S13] | A calm "when to call" card linked from `expecting` |
| P-K11 | Working parent who overbuys at the farmers' market | Thursday crisper: limp dhania, soft tomatoes, spotty bananas | Vegetables are the most-wasted US food group at 22% [S49]; about $3,000 a year per family [S50] | Same-day freeze and rescue moves |
| P-K12 | Sunday batch cook | By Wednesday can't face the rajma again and orders takeout | Sensory-specific satiety: pleasantness drops for the food just eaten [S39] | Remix moves, not a new recipe |
| P-K13 | Adult child of an older parent | Parent is vomiting after eating yesterday's leftovers | Nearly half of adults 65+ with lab-confirmed infection are hospitalized [S11] | Aftercare and danger signs with an older-adult threshold |

## Proposed new articles
| slug | title | kind | months | personas | the context | the practical promise | sources |
|---|---|---|---|---|---|---|---|
| `dal-smells-off` | Smells off? Make the call. | home | any (peaks 5–9) | P-K01, P-K02 | The dal sat on the stove all day and smells sour, the rice spent the night in the cooker, and guests come in an hour | Toss or keep in one minute (never taste to check; rice toxin survives reheating), a 20-minute masoor replacement, and how to cool the next pot | CDC Four Steps to Food Safety https://www.cdc.gov/food-safety/prevention/index.html ; CDC Keep Food Safe After a Disaster or Emergency https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html ; CDC MMWR *B. cereus* fried rice https://www.cdc.gov/mmwr/preview/mmwrhtml/00025744.htm ; FSSAI Catering Guidance https://www.fssai.gov.in/upload/uploadfiles/files/Guidance_Document_Catering_Sector_19_01_2018(4).pdf ; UNL How to Cook Dry Beans https://food.unl.edu/article/how-cook-dry-beans-scratch |
| `mold-trim-or-toss` | Mold on the paneer? Read this. | home | any (peaks 6–9) | P-K02, P-K01 | A fuzzy spot on the bread, the paneer, the cheddar or the dahi, and you hate wasting it | One trim-or-toss table: hard cheese trim 1 inch, soft, wet or porous food goes | FSIS Molds on Food https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/molds-food-are-they-dangerous ; FoodSafety.gov Power Outage chart https://www.foodsafety.gov/food-safety-charts/food-safety-during-power-outage ; FSIS Food Product Dating https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/food-product-dating |
| `power-cut-fridge` | Power's out. Save the freezer. | season | 1, 2, 6, 7, 8, 9, 12 | P-K03 | Storm or load-shedding, six hours dark, a freezer full of homemade parathas | The 4/48/24 clock, a keep-or-toss list, refreezing, freezer burn is fine, and never cook on charcoal indoors | CDC Power Outage https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html ; CDC Keep Food Safe After Emergency (above) ; FDA Power Outages and Floods https://www.fda.gov/food/buy-store-serve-safe-food/food-and-water-safety-during-power-outages-and-floods ; FoodSafety.gov chart (above) ; FSIS Freezing and Food Safety https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/freezing-and-food-safety |
| `forgot-to-defrost` | The chicken is still frozen. | home | any | P-K04 | 7 pm, the freezer bag is a brick, dinner was supposed to be at 8 | Cold-water, microwave and cook-from-frozen routes (about 50% longer), never the counter or slow cooker, plus a no-meat pivot | FSIS The Big Thaw https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/big-thaw-safe-defrosting-methods ; FSIS Freezing and Food Safety (above) ; FDA Safe Food Handling https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling ; FSIS Cooking with Microwave Ovens https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/cooking-microwave-ovens |
| `forgot-to-soak` | Forgot to soak? Still dal. | home | any (peaks 10–3) | P-K04, P-K05 | Rajma-chawal night, the rajma is still dry, kids hungry | No-soak dals, the 1-hour quick soak, canned and rinsed, and why raw rajma never goes in a slow cooker | FDA Natural Toxins in Food https://www.fda.gov/food/chemical-contaminants-pesticides/natural-toxins-food ; UNL How to Cook Dry Beans (above) ; Duyff, Mount & Jones 2011 https://doi.org/10.1080/15428052.2011.582405 ; Today's Dietitian on rinsing canned beans https://www.todaysdietitian.com/reducing-sodium-in-canned-beans-easier-than-1-2-3/ |
| `nothing-in-the-fridge` | Fridge empty, dinner anyway. | home | any | P-K05, P-K06, P-K04 | Thursday, delivery cancelled, one egg and frozen peas | Five 10-minute plates from a backup shelf, why frozen counts, which cans to bin, and what dates mean | FSIS Shelf-Stable Food https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/shelf-stable-food ; FSIS Food Product Dating (above) ; Li et al. 2017 https://digitalcommons.montclair.edu/nutr-foodstudies-facpubs/93 ; Bouzari et al. 2015 https://doi.org/10.1021/jf5058793 ; FDA Egg Safety https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety ; Wolfson & Bleich 2015 https://www.cambridge.org/core/journals/public-health-nutrition/article/is-cooking-at-home-associated-with-better-diet-quality-or-weightloss-intention/B2C8C168FFA377DD2880A217DB6AF26F |
| `microwave-only-week` | Stove's dead. Microwave works. | home | any (8–9 move-in) | P-K07 | The landlord says the repair is a week out, or the gas cylinder ran out on a Sunday | A week of protein plus vegetables from a microwave and kettle: cover, stir, stand, check, and cook sprouts | FSIS Cooking with Microwave Ovens (above) ; FDA Safe Food Handling (above) ; CDC sprouts Salmonella outbreak https://cdc.gov/salmonella/outbreaks/typhimurium-12-22/index.html ; FDA Egg Safety (above) |
| `too-much-namak` | Too salty or too spicy? | home | any (peaks 10–12) | P-K08 | The sabzi tastes wrong and the in-laws are at the door | Three dilution moves in five minutes, the potato myth, and milk or dahi for chili burn (skim works too) | Nolden, Lenart & Hayes 2019 https://pmc.ncbi.nlm.nih.gov/articles/PMC6620146 ; WHO Salt reduction https://www.who.int/news-room/fact-sheets/detail/salt-reduction ; Mathur et al. 2023 https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10517942/ ; Texas A&M Thickening Your Sauces https://dinnertonight.tamu.edu/thickening-your-sauces/ |
| `rescue-the-gravy` | Split, watery, burnt: rescued. | home | any (kadhi 7–1) | P-K09 | First kadhi, Mom on FaceTime, it went grainy; or the dal caught on the bottom | Temper and keep off a boil; three thickeners; decant a burnt pot; acrylamide without panic | Asaduzzaman et al. 2021 https://pmc.ncbi.nlm.nih.gov/articles/PMC8483934/ ; Texas A&M Thickening (above) ; FDA Acrylamide Q&A https://www.fda.gov/food/process-contaminants-food/acrylamide-questions-and-answers ; FDA Acrylamide and Diet https://www.fda.gov/food/process-contaminants-food/acrylamide-and-diet-food-storage-and-food-preparation |
| `swap-it-in` | No dahi? Swap it in. | home | any | P-K09, P-K05 | Halfway through a recipe: no curd, lemon, buttermilk or cornstarch | Tested swaps (lemon plus milk for buttermilk, vinegar for lemon, flour for cornstarch) and clearly labelled kitchen-tradition swaps | Illinois Extension Recipe Substitutions https://extension.illinois.edu/food/recipe-substitutions ; USU Extension Ingredient Substitutions https://extension.usu.edu/archive/list-of-ingredient-substitutions-for-cooking-and-baking ; Texas A&M Thickening (above) |
| `save-the-sabzi` | Your vegetable drawer, rescued. | home | 6, 7, 8, 9, 11 | P-K11 | Thursday crisper: limp dhania, soft tomatoes, spotty bananas, a sad bunch of palak | A 20-minute rescue session: ice-water revival, freeze herbs, tomatoes and bananas, blanch greens | NCHFP Freezing https://nchfp.uga.edu/how/freeze/ ; NCHFP Freezing Fresh Herbs https://nchfp.uga.edu/how/freeze/vegetable/freezing-fresh-herbs/ ; NCHFP Freezing Tomatoes https://nchfp.uga.edu/how/freeze/vegetable/freezing-tomatoes/ ; NCHFP Freezing Bananas https://nchfp.uga.edu/how/freeze/fruits/freezing-bananas/ ; Harvard Tackling Food Waste at Home https://nutritionsource.hsph.harvard.edu/sustainability/food-waste/food-waste-home/ ; USDA ERS food loss https://www.ers.usda.gov/amber-waves/2013/june/ers-food-loss-data-help-inform-the-food-waste-discussion |
| `kal-ka-khana-remix` | Same dal, new dinner. | home | any | P-K12 | Wednesday, third day of Sunday's rajma, takeout app open | Why day 3 tastes flat, five remixes (wrap, paratha, chaat, soup, rice bowl), and safe reheating (boil the gravy, reheat once) | Rolls et al. 1981 https://pure.psu.edu/en/publications/sensory-specific-satiety-in-man/ ; FSIS Leftovers and Food Safety https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety ; CDC MMWR *B. cereus* (above) ; FSSAI Catering Guidance (above) |
| `the-day-after-bad-food` | Food poisoning: sip, rest, watch. | life | any (peaks 6–9) | P-K13, P-K10 | Up all night after a dodgy meal, or your mother is | Fluids and ORS first, gentle food when ready, the five go-now signs, and lower thresholds for pregnancy, under-5s and 65+ | CDC Symptoms of Food Poisoning https://www.cdc.gov/food-safety/signs-symptoms/index.html ; CDC Clinician Brief https://www.cdc.gov/food-safety/hcp/clinical-overview/index.html ; CDC People at Increased Risk https://www.cdc.gov/food-safety/risk-factors/index.html ; CDC Listeria People at Risk https://www.cdc.gov/listeria/risk-factors/index.html ; CDC Botulism Symptoms https://www.cdc.gov/botulism/signs-symptoms/index.html |

13 articles. Notes for writers:
- The FSIS and FoodSafety.gov pages returned HTTP 403 to direct fetch and were read through search-result text. The evidence-auditor must re-open them in a browser before any article ships.
- `dal-smells-off` sits next to `fridge-clock`: `fridge-clock` is the reference table, and this article is the moment. Link both ways.
- `the-day-after-bad-food`: no allowed source gives a "first foods" list, so BRAT-style advice is UNRESOLVED. Say "eat bland food you can keep down when you're ready" without citing a list.

## Search lexicon
```json
{
  "spoiled-or-sat-out": {
    "phrases": ["dal smells sour", "dal khatta ho gaya", "dal kharab ho gayi", "sabzi kharab ho gayi", "curry smells weird", "is this rice still ok", "rice left out overnight", "kal ka chawal", "basi chawal", "rice in cooker overnight", "cooker mein chawal raat bhar", "can i reheat rice left out", "fried rice food poisoning", "food left out all day", "food left out 4 hours", "how long can food sit out", "left dal on stove all day", "is it spoiled", "smells off", "chicken smells weird", "fish smells fishy", "chutney left out", "baasi khana", "khana kharab to nahi", "guests coming dal smells bad", "can i just boil it again", "danger zone food", "when in doubt throw it out", "food spoild", "spoilt dal"],
    "words": ["spoiled", "spoilt", "spoild", "sour", "khatta", "basi", "baasi", "rancid", "stale", "smells", "off"],
    "articles": ["dal-smells-off", "fridge-clock", "kal-ka-khana-remix"]
  },
  "mold": {
    "phrases": ["mold on paneer", "mould on paneer", "paneer slimy", "paneer smells sour", "mold on cheese", "can i cut mold off cheese", "moldy bread just one spot", "fungus on bread", "fungus lag gaya", "bread pe fungus", "dahi pe fungus", "mold on yogurt", "mold on curd", "white spots on dahi", "green spot on bread", "can i eat bread with mold cut off", "is moldy cheese safe", "mold on jam", "pickle pe fungus", "achaar mein fungus", "mold on fruit", "fuzzy spot", "is a little mold ok"],
    "words": ["mold", "mould", "moldy", "fungus", "fuzz", "slimy"],
    "articles": ["mold-trim-or-toss", "dal-smells-off", "keep-your-dahi"]
  },
  "power-cut": {
    "phrases": ["power went out fridge", "power cut fridge food", "light chali gayi fridge", "bijli nahi hai fridge", "electricity gone 6 hours", "how long does fridge stay cold", "fridge off overnight", "freezer thawed", "freezer defrosted during outage", "can i refreeze chicken", "can i refreeze after power cut", "is my food safe after power outage", "storm power outage food", "hurricane fridge food", "load shedding fridge", "milk left out power cut", "freezer burn safe", "freezer burn chicken", "cook on grill indoors power out", "camp stove inside", "generator in garage", "what to throw out after power outage", "ice crystals refreeze"],
    "words": ["outage", "blackout", "powercut", "refreeze", "thawed", "generator"],
    "articles": ["power-cut-fridge", "snowed-in-pantry", "fridge-clock"]
  },
  "forgot-to-defrost": {
    "phrases": ["forgot to defrost", "forgot to defrost chicken", "forgot to take chicken out", "chicken still frozen", "meat still frozen", "can i cook frozen chicken", "cook chicken from frozen", "cook from frozen safe", "thaw chicken fast", "defrost chicken quickly", "defrost in microwave", "thaw in cold water", "thaw in hot water", "left meat on counter to thaw", "meat on counter all day", "frozen chicken slow cooker", "frozen chicken crock pot", "frozen fish dinner fast", "keema frozen", "mutton frozen still", "chicken barf jaisa hai", "defrost karna bhool gayi"],
    "words": ["defrost", "thaw", "frozen", "unthawed", "defrosted"],
    "articles": ["forgot-to-defrost", "nothing-in-the-fridge"]
  },
  "forgot-to-soak": {
    "phrases": ["forgot to soak rajma", "rajma bhigona bhool gaya", "rajma bhigoye nahi", "chana bhigoye nahi", "forgot to soak chickpeas", "forgot to soak chole", "can i cook rajma without soaking", "unsoaked rajma pressure cooker", "how long to cook chana without soaking", "quick soak beans", "quick soak method", "dal without soaking", "which dal no soak", "masoor dal quick", "moong dal 15 minutes", "canned rajma", "canned chickpeas salty", "rinse canned beans", "raw kidney beans slow cooker", "is undercooked rajma dangerous", "rajma hard after cooking", "chole kaise banaye bina bhigoye", "no soak dal recipe"],
    "words": ["soak", "unsoaked", "rajma", "chana", "chole", "lentils", "beans"],
    "articles": ["forgot-to-soak", "nothing-in-the-fridge", "first-time-cook"]
  },
  "nothing-in-the-fridge": {
    "phrases": ["nothing in the fridge", "fridge khali hai", "ghar mein kuch nahi hai", "nothing to eat at home", "empty fridge dinner", "no groceries what to cook", "grocery delivery cancelled", "instacart didnt come", "delivery late no food", "10 minute dinner", "5 ingredient meal", "quick desi dinner", "kya banau", "kya khau", "dinner idea fast", "kids hungry now", "too tired to cook", "khana banane ka mann nahi", "pantry staples list", "emergency food list", "backup meals", "are frozen vegetables healthy", "frozen vs fresh vegetables", "is expired can safe", "dented can", "bulging can", "egg bhurji quick", "poha in 10 min", "besan chilla quick", "plan fell through", "forgot to plan dinner"],
    "words": ["empty", "pantry", "staples", "quick", "fast", "nothing", "kuch"],
    "articles": ["nothing-in-the-fridge", "snowed-in-pantry", "low-spoon-kitchen", "budget-desi-week"]
  },
  "no-stove": {
    "phrases": ["no stove", "stove broken", "stove not working", "gas khatam", "cylinder khatam", "gas cylinder empty", "no gas what to cook", "only microwave", "microwave only meals", "microwave dal", "microwave eggs safe", "only kettle", "kettle meals", "hotel room food", "dorm food no kitchen", "no pressure cooker", "cooker kharab", "induction not working", "kitchen renovation food", "microwave food cold in middle", "can i eat raw sprouts", "sprouts for kids safe"],
    "words": ["microwave", "kettle", "dorm", "stove", "cylinder"],
    "articles": ["microwave-only-week", "nothing-in-the-fridge", "move-in-day"]
  },
  "too-salty-too-spicy": {
    "phrases": ["namak zyada ho gaya", "sabzi mein namak zyada", "dal mein namak zyada", "too much salt", "oversalted", "too salty fix", "how to fix salty curry", "does potato remove salt", "potato salt trick", "tooo salty", "mirchi zyada ho gayi", "too spicy", "to spicy", "too much chilli", "how to reduce spice", "curry too hot", "mouth burning chili", "milk for spicy food", "teekha ho gaya", "bahut teekha", "kids cant eat spicy", "in laws coming food too salty", "fix spicy dal", "does yogurt help spice"],
    "words": ["salty", "namak", "spicy", "teekha", "mirchi", "chilli", "chili"],
    "articles": ["too-much-namak", "rescue-the-gravy"]
  },
  "gravy-rescue": {
    "phrases": ["kadhi phat gayi", "kadhi curdled", "kadi split", "dahi phat gaya gravy", "yogurt curdled in curry", "sauce split", "gravy split", "cream curdled", "curry watery", "gravy patli ho gayi", "how to thicken curry", "dal too thin", "dal jal gayi", "dal burnt", "rice burnt bottom", "chawal jal gaya", "burnt smell in dal", "tastes burnt", "is burnt food cancer", "acrylamide", "cooker mein dal jal gayi", "ruined dinner", "i ruined it", "cooking disaster", "grainy kadhi"],
    "words": ["curdled", "split", "watery", "burnt", "jal", "phat", "thicken"],
    "articles": ["rescue-the-gravy", "too-much-namak", "first-time-cook"]
  },
  "missing-ingredient": {
    "phrases": ["no buttermilk", "buttermilk substitute", "chaas nahi hai", "no curd", "dahi nahi hai", "curd substitute", "yogurt substitute curry", "no tomato", "tamatar khatam", "no onion", "pyaz nahi hai", "no ginger garlic", "adrak lehsun nahi", "no lemon", "nimbu nahi hai", "lemon substitute", "amchur instead of lemon", "tamarind instead of tomato", "no cornstarch", "cornflour substitute", "what can i use instead of", "substitute for cream in curry", "missing ingredient recipe"],
    "words": ["substitute", "instead", "swap", "replace", "nahi", "khatam"],
    "articles": ["swap-it-in", "rescue-the-gravy", "vegetarian-and-jain-gaps"]
  },
  "overbought-produce": {
    "phrases": ["wilted spinach", "palak murjha gaya", "wilted lettuce revive", "dhania kharab ho raha", "how to freeze coriander", "freeze mint leaves", "soft tomatoes what to do", "tomatoes going bad", "overripe bananas", "bananas turning black", "too many vegetables", "bought too much produce", "vegetables going bad", "save vegetables before they spoil", "can i freeze spinach", "blanching vegetables", "limp carrots", "food waste at home", "sabzi kharab hone wali hai", "use up vegetables", "farmers market haul too much"],
    "words": ["wilted", "limp", "overripe", "freeze", "blanch", "waste"],
    "articles": ["save-the-sabzi", "farmers-market-season", "fridge-clock"]
  },
  "leftovers-fatigue": {
    "phrases": ["bored of leftovers", "same dal again", "kal ka khana", "leftover dal ideas", "leftover rajma ideas", "leftover rice ideas", "leftover sabzi paratha", "what to do with leftover curry", "tired of meal prep", "sick of eating the same thing", "meal prep boring", "reheat rice twice", "can i reheat rice", "reheat spinach", "reheat palak", "how many times can you reheat", "reheat gravy again", "baasi khana kaise use kare", "leftovers remix", "batch cook boring by wednesday", "leftover roti ideas"],
    "words": ["leftovers", "leftover", "reheat", "remix", "boring"],
    "articles": ["kal-ka-khana-remix", "sunday-pot", "fridge-clock"]
  },
  "food-poisoning-aftercare": {
    "phrases": ["food poisoning what to eat", "ate bad food", "stomach upset after eating", "pet kharab", "pet kharab hai", "dast", "loose motions", "ulti", "ulti ho rahi hai", "khana kharab tha", "vomiting after eating out", "food poisoning how long", "what to eat after vomiting", "ors for food poisoning", "sports drink for diarrhea", "is it food poisoning or stomach flu", "when to see doctor food poisoning", "food poisoning elderly parent", "food poisoning pregnant", "toddler vomiting after eating", "sick after leftovers", "upset stomach after biryani"],
    "words": ["poisoning", "vomiting", "diarrhea", "diarrhoea", "dast", "ulti", "ors"],
    "articles": ["the-day-after-bad-food", "gut-trouble", "flu-season-kitchen"]
  }
}
```

13 topics, 310 phrases. Every proposed article is the best match for at least one topic with 20 or more phrases. `dal-smells-off` (30), `too-much-namak` (24) and `rescue-the-gravy` (25) also appear as secondary matches elsewhere.

## Safety notes
These phrases must raise safety content before any article (route through `src/content/safety.json`):

- **Food-poisoning danger signs → medical card** [S10][S19]: "blood in stool", "bloody diarrhea", "bloody poop", "khoon aa raha hai", "fever over 102", "high fever after eating", "can't keep water down", "vomiting won't stop", "ulti nahi ruk rahi", "throwing up everything", "haven't peed all day", "peeing very little", "dizzy when standing", "diarrhea for 3 days", "loose motions for days", "dry mouth can't drink".
- **Higher-risk people → medical card with a lower threshold** [S11][S13][S14]: "pregnant and food poisoning", "pregnant ate deli meat", "pregnant ate soft cheese", "pregnant fever body aches", "baby has diarrhea", "toddler vomiting can't drink", "my parent is vomiting", "elderly food poisoning", "chemo and food poisoning".
- **Botulism signs → emergency** [S53]: "double vision after eating", "blurry vision after eating", "drooping eyelids", "slurred speech after eating", "can't swallow after eating", "trouble breathing after eating", "ate from bulging can", "ate from swollen can". CDC: "Botulism is a medical emergency."
- **Raw kidney beans (PHA) → medical card if symptomatic** [S23]: "vomiting after rajma", "undercooked rajma stomach pain", "raw kidney beans sick".
- **Carbon monoxide during outages → emergency** [S54]: "headache dizzy generator", "cooking on charcoal inside", "using gas stove for heat", "camp stove indoors".
- **Eating-disorder signals → `recovery-first`**: kitchen and food-poisoning contexts have their own ED phrasing. "food poisoning lost weight good", "glad i threw up", "want to throw up after eating", "made myself sick", "purge", "ate the whole pot now i have to starve", "skip dinner to make up for it", "throw away food so i won't eat it", "ate leftovers all night can't stop". Overeating content (for example `kal-ka-khana-remix` and `nothing-in-the-fridge`) must carry the one-line ED check that links to `recovery-first`.
- **Food insecurity (not crisis, but not "advice" either)**: "no food for days", "can't afford groceries", "kids have nothing to eat". Route to a help card (211 / local food bank) before `nothing-in-the-fridge`. That card does not exist yet: **gap for the king**.
- Copy rule: never tell a reader to "taste it to check", and never present a reheat as making unsafe food safe [S2][S17].

## Sources
All fetched or read on 2026-10-27 by workers K1–K3 or the queen. Nine sources were read only through search-result text from the official domain because direct fetch returned HTTP 403: S5–S9, S20–S22 and S52. Re-open these in a browser before publishing.

- [S1] CDC, Four Steps to Food Safety — https://www.cdc.gov/food-safety/prevention/index.html
- [S2] CDC, Keep Food Safe After a Disaster or Emergency — https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html
- [S3] FDA, Food and Water Safety During Power Outages and Floods — https://www.fda.gov/food/buy-store-serve-safe-food/food-and-water-safety-during-power-outages-and-floods
- [S4] FDA, Safe Food Handling — https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling
- [S5] USDA FSIS, Molds on Food: Are They Dangerous? — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/molds-food-are-they-dangerous (search text)
- [S6] USDA FSIS, The Big Thaw — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/big-thaw-safe-defrosting-methods (search text)
- [S7] USDA FSIS, Freezing and Food Safety — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/freezing-and-food-safety (search text)
- [S8] USDA FSIS, Danger Zone and Refrigeration — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/danger-zone-40f-140f ; https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/refrigeration (search text)
- [S9] FoodSafety.gov, Food Safety During Power Outage — https://www.foodsafety.gov/food-safety-charts/food-safety-during-power-outage (search text)
- [S10] CDC, Symptoms of Food Poisoning — https://www.cdc.gov/food-safety/signs-symptoms/index.html
- [S11] CDC, People at Increased Risk for Food Poisoning — https://www.cdc.gov/food-safety/risk-factors/index.html
- [S12] CDC, Preventing Listeria Infection — https://www.cdc.gov/listeria/prevention/index.html
- [S13] CDC, Listeria: People at Risk — https://www.cdc.gov/listeria/risk-factors/index.html
- [S14] FDA, Listeria (Listeriosis) — https://www.fda.gov/food/foodborne-pathogens/listeria-listeriosis
- [S15] FDA, Selecting and Serving Produce Safely — https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-produce-safely
- [S16] FDA, What You Need to Know About Egg Safety — https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety
- [S17] CDC MMWR, *Bacillus cereus* Food Poisoning Associated with Fried Rice at Two Child Day Care Centers, Virginia, 1993 (1994) — https://www.cdc.gov/mmwr/preview/mmwrhtml/00025744.htm
- [S18] FSSAI, Guidance Document: Catering Sector (2018) — https://www.fssai.gov.in/upload/uploadfiles/files/Guidance_Document_Catering_Sector_19_01_2018(4).pdf
- [S19] CDC, Clinical Overview: Food Safety — https://www.cdc.gov/food-safety/hcp/clinical-overview/index.html
- [S20] USDA FSIS, Cooking with Microwave Ovens — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/cooking-microwave-ovens (search text)
- [S21] USDA FSIS, Shelf-Stable Food Safety — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/shelf-stable-food (search text)
- [S22] USDA FSIS, Food Product Dating — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/food-product-dating (search text)
- [S23] FDA, Natural Toxins in Food — https://www.fda.gov/food/chemical-contaminants-pesticides/natural-toxins-food
- [S24] University of Nebraska–Lincoln Extension, How to Cook Dry Beans from Scratch — https://food.unl.edu/article/how-cook-dry-beans-scratch
- [S25] Duyff RL, Mount JR, Jones JB. Sodium Reduction in Canned Beans After Draining, Rinsing. J Culinary Sci Technol 2011 — https://doi.org/10.1080/15428052.2011.582405 (metadata verified; abstract paywalled)
- [S26] Today's Dietitian, Reducing Sodium in Canned Beans — https://www.todaysdietitian.com/reducing-sodium-in-canned-beans-easier-than-1-2-3/
- [S27] Ducrot P et al. Meal planning is associated with food variety, diet quality and body weight status. IJBNPA 2017 — https://doi.org/10.1186/s12966-017-0461-7 (cross-sectional)
- [S28] Wolfson JA, Bleich SN. Is cooking at home associated with better diet quality or weight-loss intention? Public Health Nutr 2015 — https://www.cambridge.org/core/journals/public-health-nutrition/article/is-cooking-at-home-associated-with-better-diet-quality-or-weightloss-intention/B2C8C168FFA377DD2880A217DB6AF26F (cross-sectional)
- [S29] Li L et al. Selected nutrient analyses of fresh, fresh-stored, and frozen fruits and vegetables. J Food Compos Anal 2017 — https://digitalcommons.montclair.edu/nutr-foodstudies-facpubs/93 (industry-funded)
- [S30] Bouzari A, Holstege D, Barrett DM. Vitamin retention in eight fruits and vegetables. J Agric Food Chem 2015 — https://doi.org/10.1021/jf5058793
- [S31] CDC, Salmonella Outbreak Linked to Alfalfa Sprouts (2022) — https://cdc.gov/salmonella/outbreaks/typhimurium-12-22/index.html
- [S32] USDA ERS, Updated Food Access Research Atlas (2021) — https://www.ers.usda.gov/amber-waves/2021/june/updated-food-access-research-atlas-now-maps-changes-in-low-income-and-low-supermarket-access-areas-in-2019
- [S33] Hanna KL, Collins PF. Relationship between living alone and food and nutrient intake. Nutr Rev 2015 — https://doi.org/10.1093/nutrit/nuv024 (systematic review)
- [S34] FDA, Acrylamide Questions and Answers — https://www.fda.gov/food/process-contaminants-food/acrylamide-questions-and-answers
- [S35] FDA, Acrylamide and Diet, Food Storage, and Food Preparation — https://www.fda.gov/food/process-contaminants-food/acrylamide-and-diet-food-storage-and-food-preparation
- [S36] Nolden AA, Lenart G, Hayes JE. Putting out the fire: efficacy of common beverages in reducing oral burn from capsaicin. Physiol Behav 2019 — https://pmc.ncbi.nlm.nih.gov/articles/PMC6620146
- [S37] WHO, Salt reduction fact sheet — https://www.who.int/news-room/fact-sheets/detail/salt-reduction
- [S38] Mathur P et al. Dietary salt intake in adults: National NCD Monitoring Survey, India. Sci Rep 2023 — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10517942/ (abstract-level read)
- [S39] Rolls BJ, Rolls ET, Rowe EA, Sweeney K. Sensory specific satiety in man. Physiol Behav 1981 — https://pure.psu.edu/en/publications/sensory-specific-satiety-in-man/
- [S40] National Center for Home Food Preservation, Freezing — https://nchfp.uga.edu/how/freeze/
- [S41] NCHFP, Freezing Fresh Herbs — https://nchfp.uga.edu/how/freeze/vegetable/freezing-fresh-herbs/
- [S42] NCHFP, Freezing Tomatoes — https://nchfp.uga.edu/how/freeze/vegetable/freezing-tomatoes/
- [S43] NCHFP, Freezing Bananas — https://nchfp.uga.edu/how/freeze/fruits/freezing-bananas/
- [S44] Asaduzzaman M et al. Heat-Induced Interaction of Milk Proteins: Impact on Yoghurt Structure. Int J Food Sci 2021 — https://pmc.ncbi.nlm.nih.gov/articles/PMC8483934/
- [S45] University of Illinois Extension, Recipe Substitutions — https://extension.illinois.edu/food/recipe-substitutions
- [S46] Utah State University Extension, List of Ingredient Substitutions — https://extension.usu.edu/archive/list-of-ingredient-substitutions-for-cooking-and-baking
- [S47] Texas A&M AgriLife Dinner Tonight, Thickening Your Sauces — https://dinnertonight.tamu.edu/thickening-your-sauces/
- [S48] Harvard T.H. Chan Nutrition Source, Tackling Food Waste at Home — https://nutritionsource.hsph.harvard.edu/sustainability/food-waste/food-waste-home/
- [S49] USDA ERS, ERS's Food Loss Data Help Inform the Food Waste Discussion (2013) — https://www.ers.usda.gov/amber-waves/2013/june/ers-food-loss-data-help-inform-the-food-waste-discussion
- [S50] US EPA, Preventing Wasted Food at Home — https://www.epa.gov/recycle/preventing-wasted-food-home
- [S51] EFSA, Nitrate in leafy vegetables for infants and young children (2010 press release) — https://www.efsa.europa.eu/en/press/news/contam101209 (EU regulator; context only)
- [S52] USDA FSIS, Leftovers and Food Safety — https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety (search text)
- [S53] CDC, Botulism: Symptoms — https://www.cdc.gov/botulism/signs-symptoms/index.html (fetched by queen)
- [S54] CDC, What to Do to Protect Yourself During a Power Outage — https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html (fetched by queen)

**UNRESOLVED (do not cite until verified):** pressure-cooker times for unsoaked rajma and chana; the potato desalting trick; flour or besan stabilizing dahi; dahi set or left out overnight, paneer and fresh-chutney rules from an official source; a "first foods after food poisoning" list; the ICMR-NIN 2024 salt cap (primary PDF); UNEP Food Waste Index 2024 household figures; UK FSA "reheat once"; FSSAI frying-oil reuse primary page; the FoodKeeper app.
