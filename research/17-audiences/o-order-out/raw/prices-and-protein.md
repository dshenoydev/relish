# Raw: order-out prices and protein (checked 2026-10-28)

Worker file for queen O (order-out). All rows end up in `../data.json`. A price appears only if I read it on
the seller's own page or ordering system that day; otherwise it is `null` and marked UNRESOLVED. Protein and fibre come
from the seller's own nutrition document, or from USDA FoodData Central (FDC) / IFCT 2017 for generic foods. Generic Indian
dishes are labelled ESTIMATE.

## How each source was read

| Place | Price source (location) | Nutrition source | Notes |
|---|---|---|---|
| Chipotle | chipotle.com pickup builder, store 2341 = 553 Boylston St, Boston 02116 | US Nutrition Facts PDF, 3-2025 (`chipotle.com/content/dam/chipotle/menu/nutrition/US-Nutrition-Facts-Paper-Menu-3-2025.pdf`) | Bowl price is set by the protein: chicken/sofritas/veggie $9.95, carnitas $10.70, steak/barbacoa $12.10, pollo asado $10.55; guac +$2.95. Bowl protein = sum of 4 oz/2 oz portions. |
| CAVA | cava.com menu after choosing Downtown Crossing pickup | Nutrition & Allergen Guide PDF linked from cava.com/nutrition (ctfassets) | Curated bowls and BYO bowls/pitas $12.45; steak/salmon/lamb items $16.20-$19.95 (several "Out of Stock" that day). |
| sweetgreen | order.sweetgreen.com/back-bay/menu (659 Boylston St) | Same menu cards (protein, fibre per item) | Seasonal menu; items rotate. |
| Taco Bell | tacobell.com product page default price (no store chosen) | Nutrition label linked from each product page (Nutritionix-hosted, Taco Bell data) | The web default price is not a Boston store price. |
| Starbucks | not shown without picking a store and signing in: UNRESOLVED | starbucks.com product pages (`/menu/product/{id}/single`) | |
| Dunkin' | store-specific: UNRESOLVED | DD Nutrition Guide PDF linked from dunkindonuts.com/nutrition | Food columns: kcal, fat, sat, trans, chol, sodium, carbs, fibre, sugars, added sugars, protein. |
| Subway | store-specific: UNRESOLVED | US Nutrition Information PDF, October 2026 edition, linked from subway.com/en-us/menunutrition/nutrition | Protein Bowls, Fresh Fit 6-inch, wraps and salads read from the PDF. |
| Panera | UNRESOLVED | UNRESOLVED | Menu pages rendered empty without a cafe; no current official PDF found (only a 2016 copy on a university site). |
| Domino's | UNRESOLVED | USDA SR Legacy FDC 173282 (Domino's 14-inch cheese, hand-tossed; analysed 2011) | 10.8 g protein, 2.2 g fibre per 100 g; 1 slice = 108 g. |
| Trader Joe's | traderjoes.com product records (store code "TJ", no store selected) | Same product records (nutrition panel) | Pack totals = per-serving value x servings per container as printed. |
| Whole Foods hot/salad bar | Not published online: UNRESOLVED | n/a | Press reports range widely by city; none official. |
| Costco rotisserie chicken | No official costco.com page found: UNRESOLVED | UNRESOLVED | The famous price exists only in press coverage. Do not print it as verified. |
| Eggs (generic) | BLS APU0000708111, Aug 2026, $2.272/dozen (national) via repo `src/atlas/data/cost.json` | FDC 173424 hard-boiled egg, 12.58 g/100 g | National average, not Boston. |
| Indian takeaway | Namastay Boston (636 Beacon St) own Toast ordering page: chana masala $14, dal tadka $13, dal makhani $14, matar paneer $15, paneer butter masala $16, chole bhatura $14, plain naan $4, garlic naan $5, onion raita $3, rice $4 | FNDDS generic dishes: Dal 2707427, Chickpeas NFS 2707414 (proxy for chana masala), Palak Paneer 2709631, Chicken curry 2706437, Biryani with chicken 2706538, Lentil curry 2707431, Samosa 2708730, Naan 2707613 | One restaurant only. Portion sizes unknown; protein is per FNDDS "1 cup". Restaurant portions are usually bigger. |

## Price ranges seen elsewhere (not used in data.json)

A web search surfaced third-party listings (menupix, allmenus/Grubhub, order.online, FoodBoss) for other Boston-area Indian
restaurants: chana masala roughly $14-$22, dal tadka $14-$19. These are aggregator pages, undated, and may carry app
markups, so they are pointers only.

## What could not be verified

- Starbucks, Dunkin', Subway, Domino's and Panera prices (store selection or sign-in wall).
- Whole Foods per-lb hot bar price; Costco rotisserie price and protein.
- Trader Joe's hummus servings per tub (only per-serving protein is listed).
- FDC API key quota ran out mid-session; the remaining FNDDS values were read from the FDC website's own data endpoint.

## Things that surprised me

- At Chipotle, the plant bowls cost the same as chicken ($9.95) but carry half the protein or less: price is set by the
  protein choice, not by the protein grams.
- CAVA's black lentils (18 g protein, 15 g fibre per side) make a build-your-own bowl the best protein-plus-fibre deal in
  the chain set: lentils + chicken + greens = 49 g protein and 20 g fibre for the base $12.45.
- sweetgreen's Classic Chicken Caesar is high-protein (47 g) but has 2 g fibre. Protein/$ alone would rank it first in its
  band, which is why the tool needs a veg/fibre tie-breaker.
- The cheapest protein per dollar is nowhere near a restaurant: a can of beans plus a salad kit from the supermarket.
