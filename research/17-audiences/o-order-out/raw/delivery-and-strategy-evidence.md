# Raw: delivery-app markups and ordering strategies (checked 2026-10-28)

## A. Delivery apps vs ordering direct

| Claim | Source (type) | Fetched? | Use |
|---|---|---|---|
| In Massachusetts (also CA, Chicago, CO, DC, MN, NYC, PR, Seattle) DoorDash's service fee is 15% of the subtotal for most orders, 5% for most eligible DashPass restaurant orders; a flat minimum may apply. Delivery fee is set per merchant; small-order, long-distance, regulatory-response, weather and optional express fees plus tax and tip can be added. | DoorDash Help Center, "What fees do I pay" (official fee page) | Yes | Main number for the tool's "delivery adds" note. |
| DoorDash does not require restaurants to match in-store prices, only recommends it. Its internal 2023 study (4,500+ restaurants, one month) found restaurants that mark up menus can see "up to 37% fewer sales" and up to 78% lower reorder rates. | DoorDash Merchant Learning Center, "How Menu Pricing Could Impact Your Sales" (23 Jul 2024; company-run analysis) | Yes | Shows markups exist and are the restaurant's choice. Company data, not peer reviewed. |
| Delivered grocery baskets: up to 15% service fee (FTC); 15-17% item markups and about 35% more in total at one supermarket (NBC LA test); delivered Costco basket 31% more than in the warehouse (Consumer Reports). | Repo `src/atlas/data/groceries.json` section "delivered-basket-cost" (verified by queen Groceries, 2026-09-27) | Not re-fetched | Grocery, not restaurant; cite through the existing groceries refs. |
| Restaurant menu premiums of about 20% on delivery apps (Gordon Haskett 2023; quick-service about 26%); Restaurant Business test of 13 restaurants found an average premium above 20%. | Trade press (QSR Magazine, Restaurant Business, Food On Demand) | No: 403 on fetch | UNRESOLVED. Do not cite numbers until a primary source is opened. |
| Uber Eats says restaurants set their own app prices. | Uber help page | No: help URL 404 | UNRESOLVED. |
| Of 13,841 items from 202 popular outlets on one delivery platform, 80.5% were discretionary foods. | Wang et al. 2021, already cited in `src/articles/content/the-app-at-10pm.json` | Already verified there | Background for "the app homepage is not neutral". |

**Bottom line for the tool:** show the in-app pickup/direct price as the default; when the reader toggles "delivery", add
a plain note: "Delivery adds a 15% service fee in Massachusetts on DoorDash, a delivery fee, possible menu markups and a
tip" and do NOT compute a fake delivered price.

## B. Ordering strategies

| Strategy | Study | Design and size | Result | Grade |
|---|---|---|---|---|
| Order ahead, before you are hungry | VanEpps, Downs & Loewenstein 2016, *J Marketing Research* 53(3):369-380, doi 10.1509/jmr.14.0379 (CMU PDF read) | Two field studies of online lunch orders at a corporate cafeteria (690 employees; Study 1 n = 394 in the main model), plus a third study of 195 students | Lunch calories fell about 38 kcal for each hour between ordering and eating (Study 1); orders placed in advance carried about 100 kcal (about 10%) less than orders for immediate eating (Study 3) | Moderate (field data, one workplace + one campus) |
| Make the healthy side the default | Anzman-Frasca et al. 2015, *Obesity* 23(5):1055-62, PMID 25919925 (PubMed abstract read) | Regional full-service chain; 352,192 children's meal orders before vs after a menu change (healthy sides by default, fries/soda removed but swappable) | Orders of healthy sides, milk and healthy meals rose; fries and soda fell (P < 0.0001). Children accepting defaults: 684 vs 621 kcal; non-acceptors no change. Revenue kept rising. | Moderate (pre/post, one chain, children) |
| Read the nutrition panel | Crockett et al. 2018, Cochrane CD009315 (already verified in repo, `research/atlas/verification/body-and-behavior.md`) | 28 studies, mostly US, many in university settings | Energy labels at point of purchase: about 47 kcal less per meal; low-quality evidence | Weak |
| Use the posted nutrition sheet, not the calorie column | FDA Menu Labeling Requirements (already cited in repo) | Rule: chains with 20+ outlets post calories and must give protein, fibre, sodium etc. on request | Lets the reader find protein and fibre | Regulation |

**Writer note (Relish rules):** the evidence is reported in calories, but Relish copy must not count calories. Translate:
"people who chose ahead picked lighter, more planned lunches" and "kids who kept the default side ate the fruit or veg".
Never tell readers a calorie number to aim for.

## C. Not found / dropped

- A peer-reviewed study of restaurant (not grocery) delivery markups: none opened this session.
- Evidence that ordering ahead specifically raises protein: none found; the VanEpps outcome is total calories.
