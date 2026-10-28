# Queen Groceries: log (2026-09-27)

Output: `src/atlas/data/groceries.json` (File G, PROTOCOL-5). 10 channels, 10 sections, 48 prices, 41 refs.
`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.

## What I searched and fetched
- **Company fee pages (fetched):** Instacart fees help page and Instacart+ page; DoorDash "What is DashPass" and "What fees do I pay"; Uber grocery fee guide; Whole Foods Market Amazon/Prime page; Costco Same-Day FAQ and membership page; Kroger weekly-ad FAQ; ALDI "This Week's ALDI Finds" (23-29 Sep 2026 = Wed-Tue).
- **Blocked:** walmart.com (bot wall), amazon.com help (captcha), stopandshop.com (403), ridester, saveur, Wiley. Walmart+ terms come from NBC News Select (updated 25 Sep 2026); Amazon Fresh fee tiers from Grocery Dive (Oct 2023; may have changed since, so the channel says to check at checkout); Stop & Shop's Friday start comes from a coupon site mirroring the circular (typed `news`, pointer only).
- **Independent price comparisons:** Consumers' Checkbook Boston and Washington 150-item surveys (Nov 2025); Consumer Reports Costco delivered vs warehouse (2018); NBC LA Instacart markup test (2021); Groundwork/CR/More Perfect Union Instacart price-experiment study (Dec 2025); FTC Instacart settlement (Dec 2025) and FTC delivery-fee comment request (Apr 2026).
- **Academic/federal:** ERS ERR-105 (discount formats 7.5% cheaper on identical UPCs); ERS EIB-180 (3.8 vs 2.1 miles; 10+ miles shifts to small/dollar stores); ERS Amber Waves 2010 (convenience-store premiums) and 2006 (low-income economising, 4.8%); Brandt 2019 JAMA Netw Open (delivery reaches 93% of urban vs 0% of rural food-desert tracts); McGuirt 2022 JAND; Lacko 2020 IJERPH; Zatz 2021 JNEB (online +44% per transaction); Chintala 2024 Marketing Science; Bronnenberg et al. NBER w20295 (chefs and store brands); Emond 2012 Public Health Nutr (tiendas); Xie 2025 Frontiers (ethnic stores in Durham); BLS ATUS 2024 Table A-1 (grocery shopping 0.76 h on days people shop); Inmar coupon figures (2024 via Coupons in the News, 2025 via Inmar).
- **Prices:** BLS AP series active in 2026 were all already used by queen Cost (checked the full `ap.series` list; none of the remaining foods have a BLS series). Added 46 prices from **ERS Purchase to Plate National Average Prices (PP-NAP) 2017/18** (per 100 g edible portion, FNDDS code in each note) and 2 from **ERS Fruit and Vegetable Prices 2023** (rajma mapped to ERS dried kidney beans; red lentils to ERS dried lentils, all types). No overlap with `cost.json` food ids.

## Rejected / left out
- PP-NAP prices for cooked-only FNDDS items (quinoa, bulgur, couscous, buckwheat, brown rice, oats, chickpeas "from dried", edamame cooked): the price is per 100 g cooked, not comparable to raw FDC items.
- Miso (PP-NAP $5.42/100 g) and natto share an imputed price that looks implausible for supermarket tubs; left out rather than publish a doubtful number.
- Pumpkin seeds (two PP-NAP codes disagree 3x), coconut milk (PP-NAP code is the carton beverage, not canned), shredded coconut vs fresh kernel, tamarind "dried (pulpitas)" (a candy), red wine vinegar (only "vinegar, all"), mustard greens/peas/beets/pumpkin (only cooked or canned forms priced).
- DashPass "$35 grocery minimum" and "10% vs 15-18% service fee": only on third-party blogs; DoorDash's own page just says "subtotal minimum". Not used.
- ALDI "prices may be higher than in-store" on Instacart: only via blogs; aldi.us FAQ not reachable. Not used.
- "Asian supermarket vegetables 30-50% cheaper" and the Chinatown produce claim (Imbruce): I could not open a primary source; left out.
- Any Indian-grocer vs supermarket percentage: **no published survey found**. The section says so plainly and gives a unit-price self-test instead.

## Open questions for the king
- PP-NAP prices are 2017/18 nominal dollars, and ERS FV prices are 2023; cost.json BLS prices are 2026. The UI should show the year beside each price, or the king could inflate with CPI food-at-home (I did not, per "never estimate").
- If a Walmart or Amazon fee page becomes reachable, re-verify the Walmart+ $6.99 below-minimum fee and the Amazon Fresh tiers.

## Serendipity
- **Online baskets carry 13% fewer fresh vegetables** (Chintala 2024, two million trips): delivery trims impulse snacks but also trims produce and variety. Added as a rule ("add vegetables to the saved list on purpose").
- **Chefs buy store brands**: professional chefs put 12 points less of their staple spending into national brands (Bronnenberg et al.). A neat, evidence-backed permission slip for store brands.
- **Delivery reached 0 of 59 rural food-desert tracts** in eight SNAP pilot states (Brandt 2019), against 93% of urban ones. Location changes the channel choice more than any coupon.
- **Same basket, different price**: the Dec 2025 volunteer study found 74% of items shown at multiple prices on Instacart; the company ended retailer price tests on 22 Dec 2025. Added a "fees and fairness" section.
