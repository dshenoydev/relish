# Queen O: Plan your order-out (low-structure readers who will order out)

Checked 2026-10-28 by the research queen (Amit operating). Files: `data.json` (74 rows), `raw/prices-and-protein.md`,
`raw/delivery-and-strategy-evidence.md`. Existing articles read first: `find-the-protein`, `desi-menu-decoder`,
`the-app-at-10pm`, `gas-station-dinner`, `stranded-at-the-gate` (none gives prices or a budget ranking, so this fills a
real gap and must link back to them).

## Summary

- **Who:** "hyper Type B" readers who will not cook tonight and will order out. They need one decision: "I have $X; what
  gets me the most protein, with a plant in it?"
- **The data:** 74 items from Chipotle, CAVA, sweetgreen, Taco Bell, Starbucks, Dunkin', Subway, Domino's, Trader Joe's,
  supermarket staples and Indian takeaway. 45 rows carry a price read on the seller's own page on 2026-10-28 (Boston
  stores where the site allowed a store choice). 29 are UNRESOLVED for price (Starbucks, Dunkin', Subway, Domino's,
  Panera, Whole Foods hot bar, Costco chicken, some Indian dishes); they still carry official protein/fibre.
- **The finding in one line:** per dollar, a supermarket can of beans or chickpeas plus a salad kit beats every
  restaurant (about 21 g protein per dollar for the beans alone, 31 g protein for $5.18 with the kit). Among restaurants,
  a **$9.95 Chipotle chicken bowl with fajita veg (45 g protein, 11 g fibre)** and a **$12.45 CAVA bowl of black lentils +
  chicken (49 g protein, 20 g fibre)** are the best protein-plus-plant buys.
- **Plant-first trade-off:** plant bowls cost the same as chicken at Chipotle and CAVA but carry less protein (Chipotle
  sofritas bowl 21 g; CAVA lentils + falafel 29 g, with 26 g fibre). Black lentils are the plant star of the chain set.
- **Strategy evidence:** ordering ahead (VanEpps 2016) and healthy defaults (Anzman-Frasca 2015) are the two levers with
  field data; menu labels have a small, low-quality effect (Cochrane 2018). Delivery in Massachusetts adds a 15% DoorDash
  service fee before delivery fee, markups and tip.

## Method and caveats

- **Prices only from the seller.** Chipotle (553 Boylston St pickup), CAVA (Downtown Crossing pickup), sweetgreen (Back
  Bay), Taco Bell (tacobell.com default, no store), Trader Joe's (web product record, no store), Namastay Boston (its own
  Toast page). Eggs use the BLS national average already in `src/atlas/data/cost.json`. Anything else is `null` with
  UNRESOLVED in `price_checked`. No price was guessed.
- **Prices vary by location and by channel.** In-app delivery prices can be higher than pickup; restaurants set them
  (DoorDash merchant page). DoorDash's own fee page: 15% service fee on most orders in Massachusetts, plus a merchant
  delivery fee, possible small-order and other fees, tax and tip. Trade-press figures of about 20% menu markups could not
  be opened (403) and are left UNRESOLVED.
- **Protein:** chain PDFs and product pages (Chipotle, CAVA, Dunkin', Subway), on-menu values (sweetgreen), product
  labels (Taco Bell, Starbucks, Trader Joe's), USDA FDC / IFCT for generic foods. Chipotle and CAVA build-your-own rows
  are sums of listed portions. Multi-serving grocery packs are totals for the pack (see `notes`).
- **Indian takeaway = ESTIMATE.** FNDDS generic dishes per "1 cup" (Dal, Chickpeas NFS as a chana masala proxy, Palak
  Paneer, Chicken curry, Biryani, Lentil curry, Naan, Samosa). Restaurant recipes and portions differ, usually larger.
  Prices are from one Boston restaurant only.
- **Fields.** `veg` = the item contains a visible vegetable or salad component (fruit does not count). `plant` = main
  protein source: `yes` (plant), `mixed`, `no` (animal), `unverified`. `protein_per_dollar` = protein_g / price_usd.
- **Not checked:** Panera (site would not render without a cafe; no current official PDF). Whole Foods per-lb price
  (not published). Costco rotisserie price/protein (no official page; the press figure is not used).
- **Shelf life:** all prices are a 2026-10-28 snapshot. Menus rotate (sweetgreen seasonal; several CAVA steak items were
  out of stock that day). Re-check before shipping the tool; see Tool spec "freshness".

## Strategy evidence

| Strategy | Evidence | Size of effect | Grade | Relish framing |
|---|---|---|---|---|
| Decide and order ahead, before you are hungry | VanEpps, Downs & Loewenstein 2016, J Mark Res 53(3):369-380 | About 38 kcal less per hour of lead time; advance orders about 10% lighter (Study 3, n = 195; Studies 1-2, 690 employees) | Moderate | "Choose at 4 pm, not at 9 pm": pre-pick your order. No calorie numbers in copy. |
| Let a healthy default do the work | Anzman-Frasca et al. 2015, Obesity 23(5):1055-62 (352,192 orders) | Healthy sides and meals up, fries and soda down; default-acceptors' meals lighter; revenue still grew | Moderate | Save a "usual order" with the veg side already in it. |
| Read the nutrition panel | Crockett et al. 2018, Cochrane CD009315 | About 47 kcal less per meal; low quality | Weak | Use the panel to find protein and fibre, not to count. |
| Ask for the sheet | FDA menu labeling rule | Chains of 20+ must provide protein, fibre, sodium on request | Regulation | "Every chain on this list has a protein number. Ask." |
| Pickup over delivery | DoorDash fee page (official); DoorDash merchant page (restaurants may mark up) | 15% service fee in MA, plus delivery fee, markups, tip | Fact | Same bowl, cheaper at the counter; or order ahead for pickup. |
| The app homepage is not neutral | Wang et al. 2021 (cited in `the-app-at-10pm`) | 80.5% of 13,841 delivery items discretionary | Moderate | Search the dish; don't scroll the feed. |

## Best picks by budget tier

Price on the seller's page, 2026-10-28; protein / fibre in grams.

**$5 (supermarket wins)**
- Trader Joe's black beans or garbanzos (21 g / 14-17.5 g, $0.99-$1.19) + Avocado Ranch salad kit ($3.99): about 31 g
  protein, 21-25 g fibre, veg, all plant, $4.98-$5.18. Best plant pick in the whole dataset.
- Trader Joe's Organic Lentil Vegetable Soup, $2.49: 12 g / 9 g, veg, plant. Add a $0.99 Greek yogurt cup (15 g) for 27 g.
- Taco Bell Bean Burrito, $1.99 (web price): 13 g / 8.5 g, vegetarian. Two = 26 g for about $4, no veg.
- Trader Joe's hard-cooked eggs 6-pack, $3.49: 36 g across 3 meals.

**$10**
- Chipotle chicken bowl, brown rice, black beans, fajita veg, salsa: $9.95, 45 g / 11 g, veg. (Skip the rice: 41 g.)
- Chipotle sofritas bowl, same build: $9.95, 21 g / 14 g, all plant.
- Taco Bell Cantina Chicken Bowl, $8.59: 26 g / 11 g, veg.
- Trader Joe's Chicken Caesar Wrap $5.49 (33 g, veg) + a can of chickpeas $1.19: 54 g for $6.68.

**$15**
- CAVA build-your-own grains bowl, black lentils + grilled chicken + Super Greens: $12.45, 49 g / 20 g. Best
  protein-plus-fibre restaurant meal found.
- CAVA lentils + falafel + greens + hummus: $12.45, 29 g / 26 g, all plant.
- CAVA Greek Chicken pita $12.45 (48 g / 8 g); sweetgreen Harvest Bowl $13.95 (40 g / 10 g); sweetgreen Kale Caesar
  $12.25 (41 g / 5 g).
- Indian: dal tadka $13 at Namastay Boston, ESTIMATE about 21 g protein and 18 g fibre per cup.

**$20+**
- Indian for one: dal tadka + plain naan, $17: ESTIMATE about 40 g protein, 27 g fibre; ask for a kachumber or salad side
  for the veg.
- sweetgreen Hot Honey Chicken $15.45 (49 g / 7 g); CAVA Spicy Chicken + Avocado pita $17.35 (48 g / 13 g).
- Above $20 you are buying convenience, not protein. Better: a $12.45 CAVA lentil bowl plus $5 of beans and a salad kit
  for tomorrow.

## Proposed articles

1. **`order-out-by-budget` — "Five, ten, fifteen: what to order"**
   - *Know your number:* (1) pick tonight's budget before opening anything; (2) protein first, then a plant, then the
     rest (link `find-the-protein`); (3) the counter price is the real price; (4) under $5, walk to the supermarket.
   - *What each tier buys:* (1) $5: beans + salad kit; (2) $10: Chipotle chicken or sofritas bowl with fajita veg;
     (3) $15: CAVA lentils + chicken; (4) $20: dal + naan + a salad side; (5) prices checked on [date], yours may differ.
   - *Make it a habit:* (1) save one order per tier in your notes; (2) set it as your app favourite; (3) re-check prices
     each season; (4) no guilt if you go over: it's one meal.
2. **`order-before-hungry` — "Pick dinner at 4 p.m."**
   - *Why the hungry brain orders big:* (1) the VanEpps finding in plain words; (2) the effect grew with lead time;
     (3) people were just as satisfied; (4) it's a field study, not a lab trick.
   - *How to pre-order:* (1) a 4 p.m. phone reminder; (2) schedule the pickup in the app; (3) choose from your saved
     tier list; (4) add the veg side now; (5) pay now so the decision is done.
   - *When you missed it:* (1) the two-minute rule (link `the-app-at-10pm`); (2) search the dish, not the feed; (3) take
     the default you saved; (4) leftovers count as tomorrow's lunch.
3. **`pickup-not-delivery` — "Same bowl, cheaper at the counter"**
   - *What delivery adds:* (1) 15% service fee in MA on DoorDash; (2) delivery fee; (3) menu markups are allowed;
     (4) the tip is the worker's wage, so keep it.
   - *Cheaper routes:* (1) order ahead for pickup on the chain's own app; (2) walk-in at a set time; (3) membership only
     if you already order weekly; (4) group order to split the fee.
   - *When delivery is right:* (1) sick, snowed in, alone with kids; (2) choose the bowl, not the combo; (3) ask for
     double veg in the notes; (4) no shame.
4. **`supermarket-is-takeout` — "Supermarket dinner in five minutes"**
   - *The shelf map:* (1) canned beans and chickpeas; (2) salad kits; (3) yogurt cups and boiled eggs; (4) frozen
     paneer or lentil meals; (5) lentil soup.
   - *Three no-cook plates:* (1) chickpeas + salad kit; (2) lentil soup + yogurt; (3) eggs + kit + a fruit.
   - *Make it South Asian:* (1) chaat masala and lemon on chickpeas; (2) a packet of Madras lentils over salad;
     (3) paneer tikka masala + bagged spinach; (4) yogurt as raita.
5. **`plant-bowl-math` — "The plant bowl that still fills you"**
   - *The catch:* (1) plant bowls cost the same, carry less protein; (2) fibre is their superpower; (3) lentils beat tofu
     at CAVA and Chipotle for protein per bowl.
   - *Builds that work:* (1) CAVA lentils + falafel + hummus (29 g, 26 g fibre); (2) Chipotle sofritas + double beans;
     (3) Taco Bell bean burrito + black beans; (4) dal + chana for two.
   - *Top it up:* (1) a yogurt cup or edamame; (2) eggs if you eat them; (3) don't chase 40 g every meal.

## Tool spec

**Inputs**
- Budget slider $5-$25, $1 steps, default $10.
- Toggles: "Plant-first" (default on), "Must have veg" (default on), "Pickup / Delivery" (default pickup),
  "Ready to eat only" (default on).
- Optional: "I'm near…" chain filter.

**Candidate set**
1. Drop rows with `price_usd == null` or `protein_g == null` (show them separately as "Check in the app: protein is
   known, price is not").
2. Keep rows with `price_usd <= budget`. To "spend the budget" without hiding cheap wins, show two lists:
   **Meals** (`price_usd >= 0.5 * budget`, category chain/indian, or grocery items flagged as a full meal) and
   **Stretch it** (grocery rows under the band).
3. "Must have veg" keeps `veg == true` or allows a grocery pairing (e.g. beans + salad kit) to pass as a combo.
4. "Ready to eat only" excludes `grocery-eggs-dozen`, `tj-paneer-block` and, if strict, `tj-firm-tofu` (add a `ready`
   field in v2; today it lives in `notes`).

**Ranking**
1. Primary: `protein_per_dollar`, descending.
2. Tie-break / nudge 1 (plant): if Plant-first is on, sort `plant` in the order yes > mixed > no > unverified within
   protein-per-dollar buckets of 0.5 g/$ (so a plant item within 0.5 g/$ of an animal item ranks above it).
3. Tie-break 2: `fiber_g`, descending.
4. Floor: hide items under 15 g protein unless `plant == "yes"` and `fiber_g >= 8` (lentil soup, bean burrito stay).
5. Show the top 3 per list with protein, fibre, veg badge, price, `price_checked` date and the location caveat.

**Combos (v2)** — let the tool add one grocery item to a meal if the total stays within budget (e.g. sweetgreen Kale
Caesar $12.25 + edamame $3.99 = 68 g protein, 23 g fibre, $16.24).

**Delivery toggle** — keep the pickup price and add a line: "Delivery adds a 15% service fee in Massachusetts on
DoorDash, a delivery fee, possible menu markups and a tip." Never compute a delivered price.

**Copy rules** — no calories anywhere in the tool; protein in grams and prices are fine. Every number links to its
`url`. Indian rows carry "estimate". Footer: "Prices checked 2026-10-28 at Boston stores; yours may differ."

**Freshness** — a quarterly re-check script should re-read Chipotle, CAVA, sweetgreen, Taco Bell and Trader Joe's prices
and flag rows older than 90 days.

## Sources

Official seller pages and documents (all fetched 2026-10-28):
1. Chipotle pickup builder, 553 Boylston St — https://www.chipotle.com/order/build/burrito-bowl
2. Chipotle US Nutrition Facts (3-2025) — https://www.chipotle.com/content/dam/chipotle/menu/nutrition/US-Nutrition-Facts-Paper-Menu-3-2025.pdf
3. CAVA Nutrition & Allergen Guide — https://assets.ctfassets.net/kugm9fp9ib18/Ki4gri5pvT2rtPcjBQPjR/c78bed9be8448e2ab700f440f6faa83e/KT6_26_AN_ANGUIDE_RETAIL_T_MKTAN11724.pdf (linked from https://cava.com/nutrition); prices https://cava.com/menu (Downtown Crossing pickup)
4. sweetgreen Back Bay menu — https://order.sweetgreen.com/back-bay/menu
5. Taco Bell product pages, e.g. https://www.tacobell.com/food/burritos/bean-burrito (labels via the linked Nutritionix page)
6. Starbucks product pages, e.g. https://www.starbucks.com/menu/product/371/single
7. Dunkin' Nutrition Guide — https://assets.ctfassets.net/ubkcphxhphh0/3qEP8wMU2IFmLsLyEeWLuc/7bdae361f785d1611d25c4d859f8c721/DD_W7_nutrition_guide.pdf (from https://www.dunkindonuts.com/nutrition)
8. Subway US Nutrition Information, Oct 2026 — https://media.subway.com/dam/urn:aaid:aem:f20a4541-8c88-496b-940d-4aa8318cae26/original/as/us-nutrition-en.pdf (from https://www.subway.com/en-us/menunutrition/nutrition)
9. Trader Joe's product pages, e.g. https://www.traderjoes.com/home/products/pdp/soup-lentil-vegetable-organic-072306
10. Namastay Boston ordering page — https://www.toasttab.com/local/order/namastay-boston-636-beacon-st
11. USDA FoodData Central: 173282 (Domino's cheese pizza), 2707427 (Dal), 2707414 (Chickpeas NFS), 2709631 (Palak Paneer), 2706437 (Chicken curry), 2706538 (Biryani with chicken), 2707431 (Lentil curry), 2707613 (Naan), 2708730 (Samosa), 173424 (egg, hard-boiled) — https://fdc.nal.usda.gov/food-details/{id}/nutrients
12. BLS average price, eggs grade A large, APU0000708111 (Aug 2026, via repo cost.json) — https://data.bls.gov/timeseries/APU0000708111

Fees and markups:
13. DoorDash, "What fees do I pay" — https://help.doordash.com/en-us/consumers/article/what-fees-do-i-pay
14. DoorDash Merchant Learning Center, "How Menu Pricing Could Impact Your Sales" (2024) — https://merchants.doordash.com/en-us/learning-center/menu-pricing-insights
15. Repo groceries evidence (FTC, NBC LA, Consumer Reports) — `src/atlas/data/groceries.json`, section `delivered-basket-cost`

Strategy evidence:
16. VanEpps EM, Downs JS, Loewenstein G. Advance Ordering for Healthier Eating? J Mark Res 2016;53(3):369-380. doi:10.1509/jmr.14.0379 — https://www.cmu.edu/dietrich/sds/docs/loewenstein/AdvOrderFieldExp.pdf
17. Anzman-Frasca S et al. Changes in children's meal orders following healthy menu modifications at a regional U.S. restaurant chain. Obesity 2015;23(5):1055-62. PMID 25919925 — https://pubmed.ncbi.nlm.nih.gov/25919925/
18. Crockett RA et al. Nutritional labelling for healthier food or non-alcoholic drink purchasing and consumption. Cochrane CD009315 (2018) — https://www.cochrane.org/zh-hans/evidence/CD009315_nutritional-labelling-promote-healthier-consumption-and-purchasing-food-or-drinks
19. FDA, Menu Labeling Requirements — https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/menu-labeling-requirements
20. Wang C et al. 2021 (delivery menus), as cited in `src/articles/content/the-app-at-10pm.json` — https://research.bond.edu.au/en/publications/hunger-for-home-delivery-cross-sectional-analysis-of-the-nutritio/

UNRESOLVED (not cited as fact): Gordon Haskett / QSR Magazine and Restaurant Business delivery-markup figures (403);
Uber Eats pricing help page (404); Whole Foods hot bar per-lb price; Costco rotisserie price; Panera nutrition and prices.
