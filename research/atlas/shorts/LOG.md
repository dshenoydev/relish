# Queen Shorts — LOG (2026-09-27)

Output: `src/atlas/data/shorts.json` — 33 short videos with written recipes, 5 sections, 16 refs.
Owner's idea: "It's too good to be true" — fitness creators post protein muffins, pancakes, cookies and
treats from many cuisines. Show that a treat can be healthy, and check the numbers honestly.

## Method (File S rules, PROTOCOL-5)
- **Discovery:** WebSearch for YouTube Shorts / TikTok by dish and cuisine (protein muffins, pancakes,
  cookies, brownies, banana bread; besan and ragi ladoo, halwa, paneer desserts, kulfi, rasmalai, chilla,
  dosa; mochi, matcha; churros, tres leches, arroz con leche, flan; dates, baklava, halva, kunafa).
- **Verification:** every video was checked through the official oEmbed endpoint
  (`youtube.com/oembed`, `tiktok.com/oembed`) on 2026-09-27; `creator`, `creatorUrl` and `thumbnail`
  are copied from the oEmbed response. One candidate returned 401 (embedding disabled) and was dropped.
  Each record carries `verified: { oembed, date }`.
- **Recipe text:** ingredients were taken only from text the creator published: the video description
  (read from the public Shorts page's description field), the TikTok caption (returned by oEmbed as
  `title`), or the creator's own blog (schema.org Recipe block or WebFetch of the page). No video was
  downloaded, no transcript or audio was read, and no pinned comment was scraped. Videos whose recipe
  lived only "in the comments" or "link in bio" were skipped.
- **Steps** are written in our own words, at most five, at most 20 words each.
- **Grams:** cups and spoons converted with USDA SR Legacy household weights (table below).
  Ingredients under about 2 g, water, non-nutritive sweeteners (stevia, monk fruit, sucralose), matcha,
  saffron, rose water and "to taste" items are left out. Food ids were all taken from
  `research/atlas/plan/food-index-usda.tsv` / `food-index-ifct.tsv`; `node scripts/atlas/build-foods.mjs`
  reports **0 missing ids** (foods.json: 344 foods; it already reads `shorts.json`).
- **Claims:** the creator's own nutrition claim is kept verbatim-in-substance in `creatorClaim`
  (20 words max) and never mixed with our recount.

### Household weights used (USDA SR Legacy unless noted)
| Item | Weight |
|---|---|
| Almond / peanut butter | 16 g per tbsp (1 cup 256 g) |
| Applesauce, unsweetened | 244 g per cup |
| Maple syrup | 20 g per tbsp; 315 g per cup |
| Honey | 21 g per tbsp; 339 g per cup |
| Egg, large | 50 g; egg white 33 g; liquid egg whites 243 g per cup |
| Rolled oats | 81 g per cup |
| Oat flour | 92 g per cup |
| Whole-wheat / all-purpose / self-rising flour | 120 / 125 / 125 g per cup |
| Almond flour | 112 g per cup (coded as whole almonds) |
| Greek yogurt | 227 g per cup |
| Cottage cheese | 226 g per cup |
| Milk | 245 g per cup; 1.03 g per ml |
| Cocoa, unsweetened | 86 g per cup; 5.4 g per tbsp |
| Chocolate chips | 168 g per cup |
| Coconut oil | 13.6 g per tbsp; 4.5 g per tsp |
| Tahini | 15 g per tbsp (1/2 cup 120 g) |
| Walnuts / pistachios | ~100-117 / ~123 g per cup |
| Medjool date | 24 g; Deglet Noor or small date 7-8 g |
| Banana | medium 118 g; large 136 g; 1 cup mashed 225 g |
| Baking powder / soda | 4.6 g per tsp; salt 6 g per tsp (kosher ~3 g) |
| Protein powder | 30 g per scoop unless the creator gave grams; ~7 g per tbsp; 1/2 cup ~56 g |
| Ragi flour | ~120 g per cup (IFCT values); besan ~92 g per cup |
| Glutinous rice flour (mochiko) | ~160 g per cup |

### Stand-ins (flagged in each ingredient's `as` text)
- Coconut flour -> desiccated coconut (overstates fat); evaporated oat milk and oat milk -> rice milk
  (no oat milk in SR Legacy); rice paper -> white rice flour; "light butter" -> butter; low-fat paneer ->
  IFCT paneer (full-fat values, overstates fat); vegan protein blends -> soy protein powder; whey-casein
  blends and branded powders -> "Beverages, Protein powder whey based"; sprinkles -> sugar; besan ->
  IFCT Bengal gram dal; anko red beans -> boiled adzuki; pudding mix (5 g) left out.

### Servings we estimated (each carries a `servingsNote`)
joseph-abell-cottage-pancakes (10), alice-quinoa-crunch-bites (9; creator says 8-10), mrbfit (1),
rukhsaar (4), flavourful ragi ladoo (12), pranu ragi brownie (12), laxmi besan ladoo (20), parth mousse
(4; creator says 2-4), healthykelsi mousse (4), kirby mochi brownies (16), salazar arroz con leche (4),
thathealthjunkie halva bars (12).

## Our recount (per serving, USDA SR Legacy + IFCT 2017; before the king's script)
Median across 33: about 9 g protein, about 160 kcal, about 5 g protein per 100 kcal. 14 of 33 reach
10 g protein per serving; 5 reach 20 g (all dairy or whey based). Most written creator macros matched
our recount within a few grams; the misses were headlines (below).

| id | creator | cuisine | servings | kcal | protein g | P per 100 kcal | creator claim |
|---|---|---|---|---|---|---|---|
| 2explore-yogurt-mochi | 2 Explore Wellness | Japanese-inspired | 1 | 115 | 14 | 12.2 | 117 kcal, 12 g protein each. |
| fittr-protein-gajar-halwa | FITTR | North Indian | 1 | 260 | 30.9 | 11.9 | none given |
| livcarbonero-protein-tres-leches | livcarbonero | Latin American | 8 | 161 | 18.4 | 11.5 | About 165 kcal and 19 g protein per eighth. |
| fitfoodae-cookie-dough | Amanda | FitFoodAE | Western no-bake | 1 | 381 | 39.4 | 10.3 | Whole bowl: 395 kcal, 37 g protein. |
| learnlively-protein-matka-kulfi | Learn Lively | North Indian | 4 | 239 | 19.8 | 8.3 | About 293 kcal and 22 g protein per pot. |
| parth-matcha-protein-mousse | Parth Bajaj | Japanese-inspired | 4 (est.) | 199 | 16.5 | 8.3 | 77 g protein for the batch; about 20 g in a quarter. |
| neha-palak-paneer-dosa | Chef Neha Deepak Shah | South Indian | 8 | 131 | 9.7 | 7.4 | 175 kcal and 10 g protein per dosa. |
| hayls-healthy-tres-leches | Hayl's Kitchen | Latin American | 9 | 143 | 10.4 | 7.3 | Blog card: 136 kcal and 10.4 g protein per slice. |
| joseph-abell-cottage-pancakes | Joseph Abell | Western breakfast | 10 (est.) | 122 | 8.8 | 7.2 | 130 kcal, 10 g protein per pancake; about 40 US cents each. |
| alay-shah-protein-pancakes | Alay Shah | Western breakfast, Indian gym kitchen | 1 | 551 | 39.4 | 7.1 | 530 kcal, 45 g protein for the plate (before the honey-cocoa sauce). |
| trunativ-protein-rasmalai | TruNativ | Bengali / North Indian | 7 | 131 | 9.4 | 7.1 | 137 kcal and 9.8 g protein per piece. |
| tbfs-protein-banana-muffins | Better From Scratch | Western bake | 12 | 105 | 7 | 6.7 | Title says 20 g protein; the description says about 130 kcal and 6 g protein per muffin. |
| homecooking-paneer-moong-chilla | HomeCookingShow | North Indian | 5 | 272 | 17.8 | 6.5 | Blog card: 215 kcal and 13 g protein per chilla. |
| mrbfit-paneer-bread-dessert | Mr. B-fit. | North Indian (shahi tukda style) | 1 (est.) | 666 | 41 | 6.2 | About 584 kcal and 31 g protein. |
| macromagic-blueberry-muffins | Stefan Bodegrajac | Western bake | 6 | 109 | 6.5 | 6 | 106 kcal, 7 g protein per muffin (sweetened with stevia). |
| fitfoodieselma-microwave-cookie | fitfoodieselma | Western bake | 1 | 269 | 13.7 | 5.1 | none given |
| quentin-matcha-anko-mochi | Quentin et Japon | Japanese | 6 | 138 | 7.1 | 5.1 | Six mochi: 795 kcal and 41 g protein in total. |
| hfm-oatmeal-protein-muffins | Healthy Fitness Meals | Western bake | 12 | 135 | 5.7 | 4.3 | none given |
| leanbeefpatty-banana-bread | LeanBeefPatty | Western bake | 1 | 524 | 22.5 | 4.3 | 574 kcal, 24 g protein, 106 g carbohydrate for the whole loaf. |
| ifoodreal-protein-muffins | iFoodReal | Western bake | 12 | 283 | 12 | 4.2 | Blog card: 295 kcal and 12 g protein per muffin. |
| noahperlo-air-fryer-churros | NoahPerloFit | Spanish and Latin American | 6 | 112 | 4.8 | 4.2 | 86 kcal and 5 g protein each, against 231 kcal for a restaurant churro. |
| rukhsaar-gajar-halwa-paneer | MasterChef Rukhsaar Sayeed | North Indian | 4 (est.) | 237 | 9.5 | 4 | Instant, high-protein and diabetic-friendly (her words; no numbers given). |
| salazar-protein-arroz-con-leche | Elizabeth Salazar | Mexican | 4 (est.) | 308 | 12.2 | 4 | none given |
| laxmi-besan-ladoo | Laxmi Foods Brand | North Indian (Diwali) | 20 (est.) | 125 | 4.8 | 3.8 | Sugar-free and protein-packed (no numbers given). |
| thathealthjunkie-halva-bars | LINA | Middle Eastern-inspired | 12 (est.) | 204 | 7.5 | 3.7 | none given |
| alice-quinoa-crunch-bites | Alice Scott | Western no-bake | 9 (est.) | 77 | 2.7 | 3.5 | none given |
| ifoodreal-greek-yogurt-brownies | iFoodReal | Western bake | 9 | 224 | 6.2 | 2.8 | Blog card: 237 kcal and 7 g protein per brownie. |
| flavournetwork-baklava-balls | Flavour Network | Greek, Turkish and Levantine-inspired | 12 | 115 | 3.1 | 2.7 | Called high-protein; no protein number given. |
| healthykelsi-matcha-tofu-mousse | Healthy Kelsi | Japanese-inspired | 4 (est.) | 237 | 5.8 | 2.4 | Called a protein mousse; no numbers given. |
| nutritioninsider-date-tahini-balls | The Nutrition Insider | Middle Eastern-inspired | 14 | 152 | 3.3 | 2.2 | Blog card: 135 kcal and 3 g protein per ball. |
| kirby-matcha-mochi-brownies | Eating With Kirby | Japanese-American | 16 (est.) | 186 | 3.9 | 2.1 | An extra 20 g protein and 10 g collagen across the batch. |
| pranu-ragi-brownie | Pranu's Kitchen | Indian home baking | 12 (est.) | 117 | 1.9 | 1.6 | none given |
| flavourful-ragi-almond-ladoo | Flavourful Food | South Indian | 12 (est.) | 110 | 1.3 | 1.2 | Full of protein and calcium (no numbers given). |

## Cuisine spread
Western bakes and breakfasts 11 (muffins x4, pancakes x2, cookie dough, microwave cookie, brownies,
banana bread, quinoa bites); South Asian 10 (shahi-tukda-style paneer bread pudding, two gajar halwas,
paneer moong chilla, palak paneer dosa, matka kulfi, rasmalai, ragi ladoo, ragi brownie, besan ladoo);
East Asian 5 (two matcha tofu mousses, matcha-anko mochi, matcha mochi brownies, yogurt rice-paper
mochi); Latin 4 (two tres leches, air-fryer churros, arroz con leche); Middle Eastern 3 (date-tahini
balls, baklava balls, tahini halva bars). Platforms: 28 YouTube Shorts, 5 TikTok.

## Rejected (and why)
- Recipe only in comments / "link in bio" / no written quantities: Jenn Lueke pancake muffins,
  Low Carb with Jennifer chocolate-chip muffins, Alyssa Knudsen banana muffins, Calla Ramont brownies,
  Jeremy Sry matcha mochi muffins, Panacea Palm cookie and cinnamon pancakes, The Big Man's World banana
  bread, Healthy Emmie pancakes, Diet Kundali halwa, Origin Nutrition kheer, Joci Delgado arroz con leche,
  Leo's Lean Kitchen tres leches, Pehle Health cheela, Shellyfoodspot and Khaaja Sim Sim chillas,
  Natural Body Aesthetics kulfi, Ekansh Taneja rasmalai, Spice Cravings shrikhand (blog returned 403),
  Alexa churros, Cooking with Brad churro bites (long video, no description).
- Not the creator's own recipe: Legend's Cooking tres leches (same text as @livcarbonero; we used the
  original), Mystic Snack flan (repost of @ellena_fit), Food Link kulfi (credits an Instagram reel).
- Embedding disabled: She Cooks pesarattu (oEmbed 401).
- Quantities garbled or unusable: Bake With Shivesh paneer chocolate pudding (bullet digits merged into
  amounts, e.g. "17 tbsp milk"; blog URL 404); Josh Bailey 5-ingredient muffins and nourishmovelove
  cookies (no yield, so per-item macros cannot be checked); Nate's Honey cookie dough (no yield);
  Baraa El Sabbagh baklava parfait (granola recipe only; parfait amounts missing); Marianna's Pantry
  stuffed dates (no date count); Justin's fried churros (unclear whether the list is the doubled batch).
- Product-dependent: lilsipper brownies (says only her own branded powder works), Nu Harvest banana
  bread (a boxed mix), Plix chilla (supplement brand, partial quantities).
- Kept but flagged: Elizabeth Salazar arroz con leche is a paid `#ad` for the protein brand (noted in
  `recipeWhere`); TruNativ rasmalai and Laxmi besan ladoo are posted by brand channels (noted); several
  creators include discount codes, which the "too good to be true" section addresses.
- Dropped for creator diversity: Joseph Abell's banana bread (kept his pancakes), Vivs chocolate mochi and
  Jeremy Sry taro mochi bars (no yield).

## Sections and sources
1. can-a-treat-be-healthy — WHO healthy-diet fact sheet (free sugars <10%, <=5% further benefit);
   FDA Daily Values (added sugars 50 g).
2. protein-treats-reality-check — our recount; Schoenfeld & Aragon 2018 (0.4 g/kg/meal).
3. sweeteners-and-fullness — WHO 2023 non-sugar-sweetener guideline (conditional, against use for
   weight control); Dhillon 2016 meta-analysis of protein and fullness (with its stated limits).
4. creators-right-and-wrong — Zeng et al. 2025 (#WhatIEatinaDay, 250 TikTok posts); Denniss et al. 2023
   (64 studies); Tricas-Vidal et al. 2022 (Instagram); Minadeo & Pope 2022 (weight-normative TikTok);
   Kiss et al. 2025 (114 YouTube sports-nutrition videos); Morton et al. 2018 (49 RCTs). ED refer-out: ANAD.
5. too-good-to-be-true — 21 CFR 101.54 ("high" = >=20% DV per RACC; protein DV 50 g -> 10 g);
   FTC "Disclosures 101 for Social Media Influencers".
All PubMed records confirmed through Europe PMC (title, authors, journal, DOI, abstract numbers);
WHO, FDA, Cornell LII and FTC pages fetched. Nothing on the do-not-cite list is used.
`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.

## Open questions for the king
- **TikTok thumbnails** from oEmbed are signed CDN URLs (`tiktokcdn-us.com ... x-expires`) and will
  expire. YouTube thumbnails (`i.ytimg.com/vi/<id>/hq2.jpg`, as oEmbed returns for Shorts) are stable.
  Suggest the UI re-fetches TikTok oEmbed at build time or shows the embed without a poster.
- `recipeWhere`, `creatorUrl`, `servingsNote` and `verified` are extra keys beyond the File S schema; the
  UI can ignore them. The per-short `refs` point at `usda-sr` / `ifct-2017` (the recount's data source).
- The "Serendipity" numbers below are our recount; the king's script will recompute from the same ids.

## Serendipity
- **The title that outran its recipe.** One banana-muffin Short is titled "20g Protein" while its own
  description says about 6 g per muffin; our recount says about 7 g. Used in "too good to be true".
- **"High-protein" with no protein ingredient.** The baklava balls (pistachio, walnut, oats, honey)
  come to about 3 g protein per ball, a third of the 10 g a US label needs to say "high".
- **Protein per 100 kcal as a sorting line.** About 5 g per 100 kcal cleanly split the dairy/whey-based
  treats (7-12 g) from nut-, date- and ragi-based sweets (1-4 g), independent of any caption.
- **Ragi's real gift is calcium, not protein.** The ragi-almond-date ladoo sold as a "protein calcium
  ladoo" carries about 1 g protein; ragi is famous for calcium (IFCT), which is the better headline.
- **The 45 g pancake plate and the 574 kcal mug loaf** are honest numbers that show the trade-off: protein
  rose, and so did everything else. Fitness creators who post full macros make this checkable, which is
  more than most nutrition posts do (in Zeng 2025, 82% of applicable TikTok posts lacked transparent advertising).
