# Verification: groceries.json (2026-09-27)

Independent verifier, fresh context. I fetched every cited source: curl for most; WebFetch for Grocery
Dive, Costco and Checkbook (403 or 401 to curl); BLS ATUS PDF parsed locally; PubMed and PMC through
E-utilities. `node scripts/atlas/validate.mjs`: 0 errors, 0 warnings. JSON parses. No do-not-cite hits.
Every ref has authors and expertise.

## Prices (48 entries): all verified

- Downloaded the ERS **PP-NAP** CSV (Purchase to Plate suite, March 2023). For all 46 PP-NAP entries
  I matched the FNDDS code in the note to the 2017/2018 row. **Every price matches `price_100gm`
  to 3 decimals, and every FNDDS description matches the priced food** (e.g. 81204000 "Ghee,
  clarified butter"; 42111040 "Peanuts, unroasted"; 26155110 "Tuna, canned, NS as to oil or water
  pack"). The notes already flag the approximate mappings: all soy milks, all raw salmon, ricotta at
  any fat level, chilli including jalapeño, and lemon/lime juice in any form. PP-NAP is already priced
  per 100 g edible portion, so no conversion was needed. `year: 2018` is kept.
- **ERS Fruit and Vegetable Prices** CSV (2023 data): kidney beans, dried $1.9963/lb → $0.440/100 g ✓;
  lentils, dried $1.9577/lb → $0.432/100 g ✓ (÷ 4.53592). `year: 2023` kept.
- No food id overlaps `cost.json`.

## Channels, fees and markups

Verified: Instacart+ $99/yr or $9.99/mo, $0 delivery at $10+ ($35+ Costco); no service fee on pickup;
service fee is not the tip. FTC Instacart $60M (18 Dec 2025), fees "as much as 15%". FTC ANPRM
(14 Apr 2026) topics include total price, price differentials and personalised pricing; Grubhub
$25M (Dec 2024). Groundwork: 437 shoppers, 4 cities, ~7% basket spread, up to 23% per item, 74% of
items multi-priced. CR (Kravitz, 22 Dec 2025): Instacart ended price tests. NBC LA (2021): 15–17%
item markup at Vons, 35% total. DashPass $9.99/mo or $96/yr with subtotal minimum; 15% service fee
in the listed fee-capped markets. Uber: delivery $0–7.99, service $2.85–7.75, priority $1.49–4.99,
bags from $0.10, Uber One $9.99/$96, $0 service fee on $60+. Amazon Fresh tiers ($9.95/<$50,
$6.95/$50–100, free >$100; Grocery Dive, Moran, 6 Oct 2023). Whole Foods $9.95 fee from 25 Oct 2021
(Wells); subscription $9.99/mo or $99.99/yr on $25+; Prime extra 10% off sales. Walmart+ $98/yr or
$12.95/mo, $35 minimum, $6.99 fee below (NBC Select, updated 25 Sep 2026). Costco $65/$130 with a
2% reward; Same-Day "marked up higher than your local warehouse", $35 minimum. CR Costco (2018): 31%
overall, 24–46% per item.

## Checkbook price gaps

Boston (Brasler, Nov 2025): ALDI −28%, Price Rite −17%, Market Basket −15%, Walmart −10%, Whole Foods
+17%; $2,652/yr at $300/wk for 17% ✓. DC: ALDI −36%, Lidl −21%, Amazon Fresh −15%, Walmart −13%,
Whole Foods +14% ✓.

## Coupons and circular days

Kroger: midnight ET Wednesday (Thursday in most of IN, IL and eastern MO) ✓. ALDI Finds 9/23–9/29/2026
(Wed–Tue) ✓. Stop & Shop 9/25–10/1/26 (Fri–Thu), from a coupon site used as a pointer only ✓. Inmar:
0.87B (2024) and 0.81B (2025) ✓; over half digital, newspaper inserts 3%, 1.3% redemption ✓.

## Other sources spot-verified

ATUS 2024 Table A-1: grocery shopping 0.76 h for participants, 13.9% participate ✓. Brandt 2019: 93.0%
of urban tracts vs 0 of 59 rural ✓. McGuirt: PRR 1.68 ✓. ERS EIB-180: 3.8 vs 2.1 miles; 10+ miles
shifts purchases to small, dollar and convenience stores ✓. ERR-105: 7.5% (3–28%) ✓. Amber Waves 2010:
convenience vs grocery prices, milk +5%, cereal +25%, bread +10% ✓. Amber Waves 2006: 4.8% ✓. Zatz
2021: $113.58 vs $78.88 ✓. Chintala 2024: 13% fewer vegetables, 5–7% fewer impulse purchases, twice
the item overlap ✓. Bronnenberg: chefs 12 points less on national brands ✓. Emond 2012: $3.00, $3.29
vs $2.69 ✓. Xie 2025: large ethnic stores had the highest median affordability ✓. CR store brands
(Stanger, 4 May 2026): 25–30% cheaper, 24% share (Mar 2026) vs 17.7% ✓.

## Corrections made

1. **Checkbook Boston**: "Wegmans and Shaw's about 3% below Stop & Shop" → Wegmans 3% below Stop & Shop
   and about level with Shaw's (the source says nothing of Shaw's vs Stop & Shop).
2. **Checkbook DC**: "Within 1–2% of each other" is not in the source ("charged similar prices") → "Similar
   to each other; about 25% above Walmart".
3. **Amazon pickup**: the source says pickup is free for Prime on *all* Amazon Fresh orders and on Whole
   Foods orders of $35+. We had $35+ for both; fixed in the channel text, the pickup number and the body.
4. **Pickup rule**: Instacart's page notes some retailers charge a "pickup fee". "Removes the delivery
   fee" is softened to match.
5. **Urban/rural body**: the ERS price premiums (milk +5% etc.) compare *convenience stores* with
   grocery stores; we had applied them to "small grocery, dollar and convenience stores". Rural
   "buy far more of their food at mass merchandisers" → Lacko 2020: "tend to shop more at mass
   merchandisers and dollar stores" (packaged food).
6. **Weekly ads skim**: "Most US chains restart on Wednesday" rested on two chains only → "Kroger and
   ALDI restart on Wednesday … check your own store's day".
7. **Store brands**: "the gap is mostly packaging, not food" and "premiums reflect taste and habit" went
   beyond Bronnenberg. Now paraphrased: misinformation explains only a small share of food brand premiums.
8. **Zatz**: added that online (curbside) shoppers also bought more items (38.3 vs 26.6).
9. **Patel Brothers**: Wikipedia now says 52 locations in 20 states (the infobox says 51 as of Apr 2023).
   Changed to "about 52 stores in 20 states".
10. **Groundwork**: the tests ran in Sep 2025 (published Dec 2025), and only 193 of the 437
    submissions were usable. Label and expertise updated.
11. "US supermarket average" for ERS dried lentils → "US retail average" (ERS covers all retail formats).

Open: the Amazon Fresh tiers are from Oct 2023 (amazon.com is behind a captcha); the channel already
says to check at checkout. PP-NAP prices are 2017/18 nominal dollars; the UI should show the year.
