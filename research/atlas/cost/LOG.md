# Queen COST: log (2026-09-27)

Output: `src/atlas/data/cost.json`: 109 prices, 11 `sections`, 7 `travel`, 31 refs.
Built on `research/05-equity-culture-identity/raw/food-access-cost-and-class.md` (Rao 2013, Drewnowski,
Allcott, ERS prices). Scratch scripts that computed prices and cost-per-nutrient figures stayed in the
session scratchpad. They are not in the repo; the method is below so the numbers can be reproduced.

## Owner's ask, restated
Cost as a factor in food: how super-budget eating differs from unconstrained eating and whether spending
more is worth it; Indian grocery stores and convenience stores; making large portions cheaply; and
principles for vacations ("I'm away, I can do whatever").

## Price sources and method
- **BLS Average Price Data** was read through the public API (`api.bls.gov/publicAPI/v2`, series
  APU0000xxxxxx, US city average, latest non-missing month, mostly Aug 2026). Item names come from
  `download.bls.gov/pub/time.series/ap/ap.item`. Many series are discontinued and return no data: apples,
  carrots, onions, cabbage, broccoli, peanut butter, canned tuna, sweet peppers, dry beans after 2025,
  and others. Those foods were left out rather than estimated.
  Conversions: 1 lb = 453.592 g. Eggs are 12 × 50 g edible (USDA large egg). A milk gallon is taken as
  3,903 g (16 cups × 244 g, USDA FDC portion weight). Yogurt is 8 oz = 226.8 g; strawberries 12 oz = 340.2 g.
- **USDA ERS Fruit and Vegetable Prices**: 2023 data, last updated 12/9/2025, from Circana scanner data.
  Source files: the all-vegetables and all-fruits CSVs, price per pound as purchased. ERS warns that its
  data years are not comparable with each other. Where the recipes use an IFCT id (Indian composition) for
  the same vegetable, we added the US price under that id too, labelled "(US price)".
- **India, Department of Consumer Affairs, Price Monitoring Cell**: fcainfoweb.nic.in is an ASP.NET
  postback form that we could not script. We used the same PMC data as tabled in Parliament: Lok Sabha
  Unstarred Question 3938, 12 Aug 2026, Annexure, all-India average retail prices on 29 Jul 2026 (with
  2025 and 2024 comparisons). It covers 5 dals, rice, wheat, atta, milk, 6 oils, potato, onion and tomato.
  **Sugar, salt, gur and tea are missing**: a Business Standard figure (₹64.24/kg sugar, Aug 2026) came up
  in search but returned 403 when fetched, so it was not used.
- **Cost per nutrient** = price per 100 g × target ÷ nutrient per 100 g. Nutrient values come from
  `src/atlas/data/foods.json` (USDA SR Legacy / IFCT 2017). Chicken breast, ground beef and cheddar were
  checked through the FDC API. These figures are our own calculation and are labelled that way.

## Other sources fetched and used
World Bank/FAO Food Prices for Nutrition (FPN 5.0) via the API for 2025 cost of a healthy diet and
unaffordability in India, the US and the world; World Bank Data Blog (Aug 2025) for the method; USDA Cost of
Food reports for Aug 2026 (Thrifty, Low, Moderate, Liberal); Rao 2013; Drewnowski & Rehm 2013;
Drewnowski 2010; Allcott et al. via ERS Amber Waves 2020; Ver Ploeg 2010; Monsivais 2014; Wolfson & Bleich
2015; Li 2017; Shi 2018; CDC food safety; Buzby 2014; Conrad 2018; Cooper & Tokar 2016; Yanovski 2000;
Kwok 2019; Al Khatib 2017; Raynor & Epstein 2001; Blanken 2015; Grilo & Shiffman 1994; Hendershot 2011;
CDC Yellow Book; ANAD. Abstracts were read through the Europe PMC REST API because PubMed served a
reCAPTCHA. Ref URLs point to PMC, publishers or DOIs.

## Rejected / not used
- **Helander et al. 2016 NEJM holiday weight in three countries**: Wansink is a co-author, and he is on
  the do-not-cite list. We used Yanovski 2000 and Cooper & Tokar 2016 instead.
- **FAO SOFI 2025 web chapter** (401/403 from the server). We used the same numbers from the FPN DataHub
  API and the World Bank blog. Note that the API's 2024 world value (4.55 PPP$) differs from SOFI's
  headline 4.46 PPP$ because of a later data revision. The JSON uses only the API's 2025 values.
- **FSIS leftovers page and foodsafety.gov chart** (403). We used the CDC "Four Steps" page (2-hour rule,
  shallow containers).
- **ERS Purchase to Plate Price Tool**: not needed once the ERS and BLS series covered the staples. It is
  worth adding for mixed dishes later.
- **Claims removed during self-check** because they had no source: "airports charge twice street prices";
  "freezing happens hours after harvest"; "seven hours of sleep"; "Seattle" for Monsivais (not stated in
  the abstract); "weevils".

## Open questions
- **No published price survey of diaspora Indian grocery stores** was found. The section says so and
  gives the reader a two-week self-comparison instead.
- **No trials on protein or fibre while travelling, or on airport and hotel eating specifically.** Those
  rules are marked `weak`.
- **Pressure cookers**: we found no study isolating pressure cooking's nutrient effect on pulses. We
  cite full cooking vs soaking (Shi 2018) only.
- `minimum.json` and `regions.json` did not exist when this file was finished. Once they land, re-run the
  coverage check: of 171 food ids in recipes and planner, 57 are priced.

## Serendipity
- **The healthy-diet paradox of waste.** Conrad 2018 found that people with higher-quality diets waste
  more food, because fruit and vegetables spoil. Frozen produce is both the nutrition-equal option (Li 2017)
  and the waste fix. It went into the food-waste section.
- **The least-cost US healthy diet ($2.86/day, FPN 2025) is about a third of the USDA Thrifty plan for a
  woman ($8.36/day).** One is the cheapest item in every food group; the other is what people actually eat,
  repriced. This is a teaching point about what "affordable" means, and it is noted in the section.
- **Indian price swings since 2024**: tur dal is down 26%, sunflower oil up 56%, mustard oil up 40%. Dal
  rotation and measured oil are now the budget levers. This became a section of its own ("What a rupee buys").
- **Frozen okra costs less than half of fresh okra in US stores** ($2.65 vs $5.68/lb, 2023): a direct win
  for South Asian cooking abroad.
