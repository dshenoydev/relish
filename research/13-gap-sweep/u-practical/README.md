# Queen U: everyday practical use cases (gap sweep round 2, 2026-10-24)

Raw files (PROTOCOL format, one per worker):
- `raw/cooking-and-planning.md`: meal prep, leftovers, rice safety, labels, allergens, cooking for one, online groceries, kitchen kit
- `raw/eating-out-and-on-the-go.md`: restaurants, Indian menus, delivery apps, family events, office snacks, gas stations, road trips, airports, eating out with allergies
- `raw/daily-life-levers.md`: breakfast, cravings, energy, water, chai/coffee, alcohol and hangovers, sleep, picky adults/ARFID, celiac, lactose

## Summary
The 56 articles cover seasons, festivals and conditions well. They do not cover the small jobs people search for every day: "how long is this dal good", "what do I order", "how much chai", "hangover food", "can I eat paneer if I'm lactose intolerant". Those jobs have short, stable, government-sourced answers: the 2-hour rule, cooked rice eaten within a day, the 5/20 %DV rule, 400 mg caffeine, "only time cures a hangover", and about 12 g of lactose being tolerated by most people. We propose 14 new articles, each with 3 to 6 fetched sources. The most important are `fridge-clock`, `desi-menu-decoder`, `no-aunty-im-full`, `the-app-at-10pm` and `chai-and-coffee-math`. Eating out and planning have causal evidence only for portion size, so copy should say these habits "make the good choice the easy one", not that they cure anything. Several everyday phrases are really safety signals and need a safety-intercept layer in the finder that runs before article ranking: night eating that feels out of control (possible binge eating disorder), "I only eat 5 foods" (possible ARFID), throat swelling (anaphylaxis), "won't wake up" after drinking (alcohol overdose) and rice left out overnight (food poisoning).

## New personas
All personas are internal composites (no names). The cites point to `## Sources` below.

| ID | persona | situation | why it's real (cited) | what's missing on Relish |
|---|---|---|---|---|
| P-U01 | Solo man, late 20s to 30s, first time living alone | Eats takeout and toast; can make chai and nothing else | Men living alone are at greater risk of poor intakes [S13]; cooking classes reliably raise confidence [S14] | A cook-once, eat-three-days plan; `move-in-day` stops at the shopping list |
| P-U02 | Sunday tiffin-prepper, 25 to 35 | Cooks a big pot of rice and dal on Sunday and eats it until Thursday | Leftovers keep 3 to 4 days, but cooked rice only about a day [S3][S6][S7] | Fridge times for each dish; the rice exception |
| P-U03 | Parent of a child with a sesame or peanut allergy who shops at desi grocers | Reads the labels on imported snack packets | Sesame became the 9th major US allergen in 2023; "Contains" line rules [S9] | How to read a label for allergens |
| P-U04 | SNAP household that orders groceries online with kids at home | Wants fewer sweets from pester power; doesn't trust pickers to choose produce | Maryland SNAP study [S15]; online pilot [S16] | An online-grocery playbook |
| P-U05 | Adult aged 40 to 60, newly told to "cut salt and sugar" | Compares namkeen and biscuit packets; confused by grams versus % | FDA %DV and added-sugar lines [S8]; India's front-of-pack ruling is pending [S10] | Label reading without counting |
| P-U06 | Shared-flat student who leaves the rice cooker on keep-warm overnight | Believes reheating fixes it | Reheating does not destroy toxin that has already formed [S7] | Rice safety |
| P-U07 | Desi takeout regular, 30s, long hours | Orders Indian food 1 to 2 times a week: butter chicken, garlic naan, pickle | Most US food spending is now away from home [S18]; salt varies about 5-fold between Indian dishes [S30][S31] | A dish-by-dish ordering guide |
| P-U08 | Student or new hire living alone in a metro (US or Delhi/Bangalore) | Opens a delivery app hungry and picks from "most popular" | Delivery platforms promote discretionary items [S26]; weekly ordering is common, and most app users in the Delhi study lived alone [S27] | A delivery-app playbook |
| P-U09 | Newly diagnosed with prediabetes or diabetes, large extended family | Every visit means "thoda aur lo"; afraid to offend; eats the sweet anyway | Turning food down is read as disrespect to the host [S33][S34]; social influence on eating [S32] | Scripts that save the host's face |
| P-U10 | Adult with a food allergy who eats out | Unsure what to tell the server; staff unsure too | Under 45% of restaurant staff are trained [S35]; FALCPA does not cover made-to-order food [S9]; MA menu notice [S37] | An allergy ordering script and chef card |
| P-U11 | Long-drive family or a sales rep who lives in the car | Gas-station soda and chips; food left in a hot car | Low HEI of gas-mart purchases [S29]; 1-hour rule above 90 °F [S1] | A road-trip and gas-station guide |
| P-U12 | Office worker near the break-room table | Free bagels, cake and leftover catering most days | 23.4% get food at work weekly, much of it free and of low quality [S28] | A break-room box in `meeting-day-plate` / `team-food` |
| P-U13 | Commuter who drinks chai four times a day, 30s | 4 to 5 cups of chai plus office coffee; poor sleep; 3 pm slump | FDA caffeine ranges and the 400 mg line [S41]; caffeine 6 h before bed shortens sleep [S42] | A caffeine and chai article |
| P-U14 | After-dinner meetha raider, 20s to 40s | Late dinner, then sweets at 11 pm, then feeling bad | Late eating raises hunger [S45]; short sleep raises next-day intake [S44]; BED is common and often hidden [S52] | A night-craving article with an off-ramp for "is this more than a craving?" |
| P-U15 | Weekend drinker, 25 to 35 | Drinks on Saturday, wrecked on Sunday, searches "hangover cure" | No proven remedy [S46]; binge definitions [S48] | Morning-after content, overdose signs, a check on drinking patterns |
| P-U16 | Person with celiac disease (diagnosed or suspected) in a roti household | Atta, sooji, hing, a shared tawa | Gluten grains and cross-contact; test before quitting gluten [S54][S55]; about 1 in 100 people [S56] | Gluten-free desi cooking |
| P-U17 | Lactose-wary South Asian adult who quit dairy entirely | Fears paneer, dahi and the milk in chai; at risk of low calcium | Asian Americans are more likely to malabsorb lactose [S58]; most people tolerate about 12 g, and yogurt is lower in lactose [S57] | "You can keep your dahi" |
| P-U18 | Adult "beige food" eater | A handful of safe foods; anxious at work lunches and weddings | ARFID occurs at any age and is not driven by body image [S51] | A safety-first route (not a "try new foods" article) |

## Proposed new articles
None of these duplicate the 56. Not proposed as separate articles:
- **Cooking for one**: fold into `sunday-pot` and extend `move-in-day`.
- **Budget kitchen kit**: extend `move-in-day` with a pressure-cooker and one-pan list; prices are already verified in `research/atlas/verification/kitchen.md`.
- **Office snacks**: add a break-room box to `meeting-day-plate` / `team-food`, citing [S28].
- **`five-minute-breakfast`** (start, any): wanted, but no breakfast-outcome evidence was fetched, so it needs a research pass before it can be written. Until then its phrases route to `meeting-day-plate`.

| slug | title | kind | months | personas | the practical promise | sources |
|---|---|---|---|---|---|---|
| sunday-pot | Cook Sunday, eat till Wednesday | home | any (push 1, 9) | P-U01, P-U02 | A 90-minute batch plan: one dal, one sabzi, one grain; what freezes, what keeps 3 to 4 days, and what to cook fresh (rice) | USDA FSIS Leftovers and Food Safety https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety ; Food Standards Scotland, Rice https://foodstandards.gov.scot/consumers/food-safety/at-home/rice ; Ducrot 2017, meal planning and diet quality https://pmc.ncbi.nlm.nih.gov/articles/PMC5288891/ ; Mills 2017, home-cooked meals https://pmc.ncbi.nlm.nih.gov/articles/PMC5561571/ ; Hanna & Collins 2015, living alone https://pubmed.ncbi.nlm.nih.gov/26269488/ |
| fridge-clock | How long is the dal good? | home | any (push 6, 7, 11, 12) | P-U02, P-U06 | The 2-hour rule, fridge days for each dish, rice's one-day rule, reheating to steaming, and "when in doubt, throw it out" | CDC Four Steps to Food Safety https://www.cdc.gov/food-safety/prevention/index.html ; FDA Are You Storing Food Safely? https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely ; USDA FSIS Leftovers (above) ; Food Standards Scotland, Rice (above) ; HealthyWA, Safe cooling of cooked rice https://www.healthywa.wa.gov.au/Articles/S_T/Safe-cooling-of-cooked-rice ; FDA How to Cut Food Waste https://www.fda.gov/food/consumers/how-cut-food-waste-and-maintain-food-safety |
| read-the-back | Read the back of the packet | start | any | P-U03, P-U05 | Serving size, the 5/20 %DV rule, added sugar, sodium, allergens, best-before versus safety, and what India's coming labels will look like (no calorie arithmetic) | FDA How to Understand and Use the Nutrition Facts Label https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label ; FDA Food Allergies https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies ; FDA How to Cut Food Waste (above) ; LiveLaw, SC reserves FSSAI front-of-pack judgment https://www.livelaw.in/top-stories/why-one-year-needed-to-place-front-of-pack-labels-on-packaged-food-supreme-court-asks-fssai-reserves-judgment-552122 |
| cart-not-aisle | Order groceries, skip the aisle | home | any | P-U04 | Use online ordering to dodge impulse buys without losing fresh produce: a saved list, produce picked in person, swap nudges | NYU on Trude 2022 (SNAP online shopping) https://steinhardt.nyu.edu/news/study-finds-snap-eligible-families-less-likely-buy-fresh-foods-and-sweets-when-grocery ; Gustafson 2022 online pilot https://pmc.ncbi.nlm.nih.gov/articles/PMC8775883/ ; Bunten 2022 online RCT https://researchportal.northumbria.ac.uk/en/publications/encouraging-healthier-grocery-purchases-online-a-randomised-contr/ ; Ducrot 2017 (above) |
| desi-menu-decoder | Ordering desi, the smart way | life | any | P-U07, P-U10 | Order a full, satisfying Indian restaurant meal with protein and vegetables: tandoori or tikka over makhani, dal as the side, shared naan, less pickle, raita yes, one fewer dish than people, plus an allergy box | Action on Salt curry survey 2010 https://actiononsalt.org.uk/news/surveys/2010/curries ; nidirect Healthier takeaways https://www.nidirect.gov.uk/articles/healthier-takeaways-0 ; Hollands 2015 Cochrane, portion size (NIHR) https://evidence.nihr.ac.uk/alert/larger-portion-package-or-tableware-size-may-increase-food-consumption ; USDA ERS ERR-90, FAFH and diet quality https://ers.usda.gov/publications/46354 ; CDC MMWR restaurant allergy practices https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm |
| the-app-at-10pm | The app at 10 p.m. | home | any | P-U08 | A two-minute rule for delivery apps: decide before you open it, search for the dish rather than the feed, protein + vegetable + carb, and keep a "default order" list | Wang 2021, delivery-platform menus https://research.bond.edu.au/en/publications/hunger-for-home-delivery-cross-sectional-analysis-of-the-nutritio/ ; Singh 2024, Delhi app use (prevalence only) https://ijip.in/articles/food-delivery-apps/ ; ERS 2024 FAFH spending https://ers.usda.gov/amber-waves/2024/october/u-s-consumers-increased-spending-on-food-away-from-home-in-2023-driving-overall-food-spending-growth ; Lachat 2012 review https://research.itg.be/en/publications/eating-out-of-home-and-its-association-with-dietary-intake-a-syst/ ; FDA Menu Labeling https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/menu-labeling-requirements |
| no-aunty-im-full | No, aunty, I'm full | life | any (peaks 3, 4, 10, 11, 12) | P-U09 | Scripts that let you turn down seconds without hurting the host (praise, ask for a dabba, take more vegetable and less sweet), plus plate tactics that make "I already ate" true | Higgs & Thomas 2016, social influences on eating https://publications.aston.ac.uk/id/eprint/29878 ; Iqbal 2023, British South Asian T2D scoping review https://www.joghr.org/article/84191.pdf ; Healthwatch Camden 2025, Bengali women and diabetes https://nds.healthwatch.co.uk/sites/default/files/reports_library/20251210_Camden_Diabetes-Among-Bengali-Women-in-Camden-PUBLISHED-3-DEC-2025.pdf ; Hollands 2015 (above) |
| road-trip-packed | Road trip, packed right | vacation | 5, 6, 7, 8, 11, 12 | P-U11 | A cooler list, the 2-hour and 1-hour rules, and a build-a-meal grid for gas stations and airports (no airport numbers) | CDC Four Steps (above) ; Caspi 2017, gas-mart purchases https://experts.umn.edu/en/publications/food-and-beverage-purchases-in-corner-stores-gas-marts-pharmacies/ ; ERS ERR-90 (above) ; CDC MMWR restaurant allergy (above) |
| chai-and-coffee-math | How much chai is fine | work | any | P-U13 | Count your cups against the 400 mg line, move the last cup before 2 to 3 pm, and keep the ritual | FDA Spilling the Beans https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much ; Drake 2013, caffeine before bed https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807/ ; CDC About Sleep https://www.cdc.gov/sleep/about/index.html ; Dartmouth on Valtin 2002 (tea counts as fluid) https://geiselmed.dartmouth.edu/news/2002_h2/08aug2002_water.shtml |
| after-dinner-meetha | That after-dinner meetha craving | life | any | P-U14 | Why late dinners and short sleep make you hungrier, three planned sweet endings, and when to talk to someone | Vujović 2022, late eating https://pmc.ncbi.nlm.nih.gov/articles/PMC10184753/ ; KCL on Al Khatib 2016, sleep loss and intake https://www.kcl.ac.uk/archive/news/kings/newsrecords/2016/11%20november-/sleep-deprivation-may-cause-people-to-eat-more-calories ; CDC About Sleep (above) ; NIDDK Binge Eating Disorder https://www.niddk.nih.gov/health-information/weight-management/binge-eating-disorder/definition-facts ; NIMH Eating Disorders https://www.nimh.nih.gov/health/topics/eating-disorders |
| the-morning-after | The morning after, honestly | life | 1, 5, 6, 7, 12 | P-U15 | No cures, just time: what is safe to take and eat, what to skip, overdose signs, and how to check your drinking pattern | NIAAA Hangovers https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/hangovers ; NIAAA Alcohol Overdose https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose ; CDC About Alcohol Use https://www.cdc.gov/alcohol/about-alcohol-use/index.html ; NIAAA Rethinking Drinking https://www.rethinkingdrinking.niaaa.nih.gov/ ; SAMHSA National Helpline https://www.samhsa.gov/find-help/helplines/national-helpline |
| gluten-free-desi-kitchen | Gluten-free, still very desi | home | any | P-U16 | Test before you quit gluten; then rice, millets, besan and dal carry the plate; watch for sooji, malt, shared tawas and the hing label | NIDDK Celiac diet https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/eating-diet-nutrition ; NIDDK Celiac diagnosis https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/diagnosis ; Celiac Disease Foundation https://celiac.org/about-celiac-disease/what-is-celiac-disease/ ; FDA Food Allergies (above) |
| keep-your-dahi | Lactose-light, not dairy-free | home | any | P-U17 | Most people can keep dahi, hard cheese and a splash of milk in chai; how to test your own limit and protect calcium | NIDDK Lactose intolerance diet https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/eating-diet-nutrition ; NIDDK Lactose intolerance facts https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/definition-facts ; FDA Food Allergies (milk allergy is different) (above) |
| water-without-the-math | Water, minus the eight glasses | season | 5, 6, 7, 8, 9 | P-U13 | Thirst is a fine guide, food counts, and chai counts; when you need more (heat, exercise, kidney stones, flights) and the signs of dehydration | National Academies 2004 water report https://www.nationalacademies.org/news/2004/02/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk ; Dartmouth on Valtin 2002 (above) ; CDC About Water and Healthier Drinks https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html |

Writer cautions:
- **Unresolved numbers.** Do not state these until a primary source is read:
  - paneer and ghee lactose content
  - caffeine per cup of home-made chai
  - how much wheat is in hing (only retail and blog sources so far; write it as "check the label")
  - lactose malabsorption rates in South Asians specifically. Never use the retracted Storhaug 2017 map for this.
- **FSIS page.** It returned 403 to automated fetches today. Its figures are verified in-repo (`research/atlas/verification/kitchen.md`), but an evidence-auditor should re-read the page in a browser before publish.
- **FSSAI front-of-pack.** The Supreme Court reserved its order on 28 Sep 2026. Re-check before `read-the-back` goes live.
- **Menu labels.** Frame FDA menu labeling as "information, not a scoreboard": ask for the sheet to find protein, fibre, sodium and allergens.
- **Weak or indirect sources.** Singh 2024 is low-tier; use it for prevalence only. Trude 2022, Urban 2016, Onufrak 2019 and Al Khatib 2016 were read only through press releases.

## Search lexicon
Every phrase is lowercase. A topic with `"safety_first": true` must be matched by the finder before article ranking, and it shows its safety card first. `articles` lists existing slugs (from `src/articles/catalog.json`) and the proposed slugs above, most relevant first.

```json
{
  "meal-prep-batch-cooking": {
    "phrases": ["meal prep for the week", "meal perp", "meal prepp ideas", "mealprep indian", "indian meal prep vegetarian", "desi meal prep", "sunday cooking for the whole week", "batch cooking indian food", "cook once eat all week", "what to cook on sunday for the week", "tiffin prep", "tiffin prep for office", "dabba ideas for the week", "lunch box prep for work", "office lunch prep cheap", "can i freeze dal", "can i freeze chapati", "freeze roti dough", "how to freeze sabzi", "khana freeze kar sakte hain", "ek baar banao poora hafta khao", "hafte ka khana ek din mein", "meal prep containers glass or plastic", "meal prep for beginners", "meal prep without getting bored", "same food every day bored", "how to plan meals for the week", "weekly meal plan indian", "weekly menu vegetarian", "what should i cook this week", "plan my meals", "i never have time to cook", "too tired to cook after work", "make ahead lunches", "freezer meals indian", "big batch dal", "rajma batch cook", "prep sunday", "sunday reset cooking", "food prep"],
    "words": ["prep", "mealprep", "batch", "tiffin", "dabba", "freezer", "planning", "menu"],
    "articles": ["sunday-pot", "move-in-day", "budget-desi-week", "one-pot-three-plates", "back-to-school-lunches"]
  },
  "cooking-for-one-and-basics": {
    "phrases": ["how to cook for one person", "cooking for one indian", "dal for one person", "cooking for myself is boring", "i can't cook at all", "i dont know how to cook", "beginner cooking indian", "how to make dal for beginners", "first time using pressure cooker", "how many whistles for dal", "cooker ki seeti kitni", "kitni seeti dal", "how to not burn tadka", "easy recipes bachelor", "bachelor cooking", "hostel cooking", "pg room cooking", "one pan meals", "one pot dinner", "simple indian recipes for beginners", "learn to cook indian food", "mom's dal recipe", "how to make roti for beginners", "cooking basics", "what to cook when you live alone", "single person grocery list", "living alone eating badly", "small portions cooking", "khana banana nahi aata", "kya banau aaj"],
    "words": ["beginner", "bachelor", "solo", "cooker", "whistles", "seeti", "basics", "alone"],
    "articles": ["move-in-day", "sunday-pot", "in-laws-kitchen", "strong-at-65", "budget-desi-week"]
  },
  "kitchen-kit-budget": {
    "phrases": ["what kitchen stuff do i need", "minimum kitchen equipment", "instant pot or pressure cooker", "is a pressure cooker worth it", "cheap kitchen starter kit", "one pan cooking", "do i need a food thermometer", "best containers for leftovers", "first apartment kitchen list", "kitchen essentials list", "tawa or nonstick", "what pots do i need", "rice cooker worth it", "kitchen on a budget", "kitchen samaan list"],
    "words": ["kit", "cookware", "instant pot", "instapot", "tawa", "kadai", "thermometer"],
    "articles": ["move-in-day", "sunday-pot", "budget-desi-week"]
  },
  "leftovers-fridge-times": {
    "phrases": ["how long can i keep dal in the fridge", "how long does dal last in fridge", "how many days is curry good for", "sabzi kitni der fridge mein", "dal kitne din chalti hai fridge mein", "khana bachaa hua kya karein", "bacha hua khana kitne din", "is 5 day old chicken curry safe", "leftovers 4 days ok", "can i eat leftovers after a week", "food left out overnight safe", "i left the dal out all night", "curry left out overnight", "does reheating kill bacteria", "it smells fine is it ok", "how long can cooked food sit out", "2 hour rule food", "fridge temperature what should it be", "how long is paneer good after opening", "how long does cooked chicken last", "can i refreeze", "is it still good", "when to throw out leftovers", "leftover biryani how long", "how to store leftovers", "basi khana", "kal ka khana kha sakte", "fridge mein kitne din", "left overs safe", "leftover safty"],
    "words": ["leftovers", "leftover", "basi", "bacha", "fridge", "spoiled", "reheat", "expired"],
    "articles": ["fridge-clock", "sunday-pot", "thanksgiving-plate", "cookout-season", "snowed-in-pantry"]
  },
  "rice-safety": {
    "phrases": ["can you reheat rice", "is reheating rice dangerous", "fried rice syndrome", "leftover rice food poisoning", "rice left in cooker overnight", "rice cooker keep warm all night safe", "basi chawal kha sakte hain", "kal ka chawal", "how long is cooked rice good in fridge", "can i freeze cooked rice", "pazhaya sadam safe", "panta bhat safe", "reheat rice twice", "rice left out", "cold rice safe to eat"],
    "words": ["rice", "chawal", "bhaat", "sadam", "biryani"],
    "articles": ["fridge-clock", "sunday-pot"]
  },
  "reading-labels": {
    "phrases": ["how to read nutrition label", "how to read food label", "what does %dv mean", "what is daily value", "what is added sugar on label", "how much added sugar is too much on a label", "serving size is so small", "sodium on label high or low", "high sodium namkeen", "packet pe kya likha hai", "label kaise padhe", "best before vs use by", "expired yesterday can i eat it", "sell by date meaning", "is it safe after best before date", "fssai label warning", "india front of pack label", "green dot red dot food", "veg non veg symbol meaning", "what to look for on a food label", "is this healthy packaged food", "how to know if biscuit is healthy", "whole wheat on label real", "multigrain meaning label", "no added sugar meaning", "nutrition facts explained", "ingredients list order", "nutrition lable", "food lable"],
    "words": ["label", "labels", "%dv", "nutrition facts", "ingredients", "fssai", "packet", "packaged"],
    "articles": ["read-the-back", "heart-in-a-desi-kitchen", "prediabetes-first-steps"]
  },
  "allergens-and-labels": {
    "phrases": ["is sesame an allergen", "does this have nuts", "contains milk label", "may contain traces meaning", "hidden gluten in hing", "peanut in indian snacks", "how to check allergens on imported indian snacks", "nut free indian sweets", "sesame allergy til", "allergy friendly party food", "nut free tiffin", "is ghee dairy allergy"],
    "words": ["allergen", "allergy", "nut free", "nut-free", "sesame", "peanut"],
    "articles": ["read-the-back", "team-food", "back-to-school-lunches", "desi-menu-decoder"]
  },
  "online-groceries": {
    "phrases": ["does online grocery shopping save money", "instacart healthy shopping", "grocery delivery vs store", "stop impulse buying groceries", "how to make a grocery list", "can i use snap online", "ebt online groceries", "weekly grocery list indian vegetarian", "online sabzi order fresh", "blinkit healthy items", "zepto healthy items", "bigbasket list", "healthy grocery haul", "what to buy at the grocery store", "grocery list for healthy eating", "i buy junk when shopping hungry", "kirana list"],
    "words": ["groceries", "grocery list", "instacart", "bigbasket", "zepto", "cart", "haul"],
    "articles": ["cart-not-aisle", "budget-desi-week", "move-in-day", "farmers-market-season"]
  },
  "indian-restaurant-ordering": {
    "phrases": ["what to order at an indian restaurant", "healthiest thing at an indian restaurant", "healthy indian food to order", "is butter chicken bad", "is butter chicken healthy", "is tikka masala unhealthy", "tandoori chicken healthy", "dal makhani vs dal tadka", "is dal healthy at restaurants", "naan or roti which is better", "is naan bad for you", "garlic naan calories", "paneer tikka or paneer butter masala", "biryani healthy or not", "low salt indian food order", "indian buffet tips", "lunch buffet overeat", "what to get at a curry house", "curry night healthy", "desi resturant order", "indain restaurant healthy", "chole bhature once a week ok", "papad and pickle salt", "is raita healthy", "healthy order at dhaba", "best thing to eat at a dhaba", "south indian restaurant healthy order", "is dosa healthy restaurant", "masala dosa or idli", "is korma healthy", "healthy curry order"],
    "words": ["curry", "naan", "tandoori", "tikka", "makhani", "korma", "biryani", "buffet", "dhaba"],
    "articles": ["desi-menu-decoder", "heart-in-a-desi-kitchen", "many-kitchens"]
  },
  "restaurants-general": {
    "phrases": ["how to eat healthy at restaurants", "eating out healthy tips", "healthy options at restaurants", "how to not overeat at restaurants", "restaurant portions too big", "should i share my meal", "box half my meal", "eating out every day", "eating out on a diet", "calories on menu", "menu nutrition info ask", "resturant healthy food", "restraunt order tips", "dinner out with friends what to order", "brunch healthy order", "date night food", "eating out a lot lately", "what to order when everyone orders junk"],
    "words": ["restaurant", "resturant", "restraunt", "eating out", "dine out", "menu", "portion"],
    "articles": ["desi-menu-decoder", "road-warrior", "office-party-december", "lose-fat-keep-your-mind"]
  },
  "takeout-delivery-apps": {
    "phrases": ["healthiest thing on doordash", "healthy ubereats order", "healthy food delivery options", "what to order on swiggy healthy", "zomato healthy order", "i order food every night", "stop ordering takeout", "takeout every day bad", "late night food order", "cheap healthy delivery", "delivery app addiction", "healthy takeaway", "ordering in instead of cooking", "swiggy instamart snacks", "blinkit late night snacks", "too lazy to cook ordering again", "spending too much on doordash", "what to order when im hungover", "healthy chinese takeout", "healthy pizza order", "swiggy pe kya order karu", "zomato se kya mangaun"],
    "words": ["takeout", "takeaway", "delivery", "doordash", "ubereats", "uber eats", "grubhub", "swiggy", "zomato", "instamart", "blinkit", "zepto", "order in"],
    "articles": ["the-app-at-10pm", "sunday-pot", "wfh-kitchen", "night-shift-plate"]
  },
  "food-pushing-family-events": {
    "phrases": ["aunty keeps feeding me", "how to say no to food politely", "how to refuse food without offending", "mom keeps forcing food", "relatives force food", "thoda aur lo", "aur lo beta", "ek aur roti", "mana kaise karu", "khana mana kaise kare", "naa bolna", "bas bas", "pet bhar gaya", "food pusher family", "desi parents overfeeding", "eating at in-laws", "dinner party what to eat", "potluck tips", "birthday party food", "second helping pressure", "i have diabetes how to refuse sweets", "mithai refuse politely", "guilt for not eating someone's food", "eating at a friend's house picky", "what to bring to a potluck", "nani keeps feeding me", "mummy zabardasti khilati hai", "beta khao na", "dawat mein kya khaun", "family gathering food pressure"],
    "words": ["aunty", "auntie", "mehmaan", "dawat", "potluck", "food pushing", "seconds", "host"],
    "articles": ["no-aunty-im-full", "wedding-season", "thanksgiving-plate", "visiting-family-in-india", "diabetes-family-kitchen", "festival-season", "in-laws-kitchen"]
  },
  "road-trips-airports-gas-stations": {
    "phrases": ["road trip snacks", "healthy road trip food", "road trip food ideas desi", "what to pack for a long drive", "cooler food ideas", "how long can food stay in the car", "left food in car is it safe", "doggy bag in hot car", "airport food options", "healthy food at the airport", "what to eat at the airport", "flight snacks", "what to eat on a plane", "airprot food", "gas station food healthy", "healthy gas station snacks", "what to eat at a gas station", "convenience store healthy options", "corner store snacks healthy", "truck stop food", "long flight to india food", "layover food", "train journey food packing", "safar ke liye khana", "travel snacks indian", "car snacks for kids"],
    "words": ["roadtrip", "road trip", "airport", "layover", "flight", "gas station", "petrol pump", "rest stop", "highway food", "cooler"],
    "articles": ["road-trip-packed", "vacation-mode", "road-warrior", "visiting-family-in-india", "cookout-season"]
  },
  "office-snacks-break-room": {
    "phrases": ["office snacks healthy", "break room donuts every day", "free food at work", "office cake culture", "vending machine healthy choices", "what to buy from vending machine", "birthday cake at work every week", "office pantry snacks", "leftover catering at work", "desk snacks", "snacks to keep at my desk", "canteen food healthy", "office mein kya khaye"],
    "words": ["vending", "breakroom", "break room", "office snacks", "pantry", "canteen", "desk"],
    "articles": ["meeting-day-plate", "team-food", "wfh-kitchen", "office-party-december"]
  },
  "eating-out-with-allergies": {
    "phrases": ["food allergy eating out", "how to tell restaurant about allergy", "nut allergy indian restaurant", "is there peanut in indian food", "cashew in curry allergy", "sesame allergy restaurant", "gluten free indian restaurant", "dairy free indian food order", "chef card allergy", "shellfish allergy eating out", "do indian curries have nuts"],
    "words": ["allergy", "allergic", "epipen", "epi pen", "chef card"],
    "articles": ["desi-menu-decoder", "gluten-free-desi-kitchen", "team-food"]
  },
  "breakfast-quick": {
    "phrases": ["quick breakfast before work", "5 minute breakfast", "five minute breakfast", "breakfast on the go", "no time for breakfast", "i skip breakfast", "is skipping breakfast bad", "healthy indian breakfast", "protein breakfast vegetarian", "poha or upma which is better", "overnight oats indian", "what to eat in the morning", "brekfast", "breakfst ideas", "nashta kya karu", "subah ka nashta", "high protein indian breakfast", "breakfast without eggs", "besan chilla quick", "breakfast for kids before school fast", "not hungry in the morning", "grab and go breakfast"],
    "words": ["breakfast", "brekfast", "nashta", "poha", "upma", "oats", "chilla", "idli"],
    "articles": ["meeting-day-plate", "back-to-school-lunches", "teen-fuel", "sunday-pot"]
  },
  "snacks-sugar-cravings-late-night": {
    "phrases": ["i crave sugar after dinner", "sweet tooth at night", "why do i want something sweet after meals", "late night snacking", "midnight munchies", "hungry before bed", "raat ko bhook lagti hai", "meetha khane ka mann", "khane ke baad meetha", "healthy midnight snack", "i eat when bored at night", "stop snacking at night", "sugar cravings how to stop", "craving chocolate all the time", "mithai craving", "snacks for office", "healthy desi snacks", "namkeen alternatives", "crave sugar", "cravins", "i need dessert after every meal", "late dinner then hungry again", "kuch meetha ho jaye", "why am i hungry at night", "evening snack ideas", "chai time snacks healthy", "4pm snack"],
    "words": ["cravings", "craving", "munchies", "meetha", "mithai", "snacks", "snack", "sweets", "dessert", "sugar"],
    "articles": ["after-dinner-meetha", "wfh-kitchen", "festival-season", "halloween-candy", "night-shift-plate"]
  },
  "energy-slumps": {
    "phrases": ["why am i always tired", "tired after lunch", "food coma", "energy crash afternoon", "sleepy after eating rice", "no energy all day", "thakaan rehti hai", "always exhausted even after sleeping", "tired all the time woman", "is it my iron", "low energy what to eat", "tierd", "exausted", "3pm slump", "brain fog after lunch", "what to eat for energy", "kamzori lagti hai", "susti", "need energy without coffee"],
    "words": ["tired", "sleepy", "exhausted", "slump", "energy", "thakaan", "kamzori", "fatigue"],
    "articles": ["meeting-day-plate", "chai-and-coffee-math", "winter-dark-at-4", "the-long-grey", "vegetarian-and-jain-gaps", "teen-fuel"]
  },
  "hydration": {
    "phrases": ["how much water should i drink", "do i really need 8 glasses of water", "is 3 litres of water too much", "does chai count as water", "does coffee dehydrate you", "how to drink more water", "i forget to drink water", "signs of dehydration", "water in summer heat", "paani kitna peena chahiye", "hydrated or not", "how much watter", "hydation", "drink water before meals", "coconut water every day", "nimbu pani benefits", "water intake per day", "is sparkling water ok", "pee color hydration"],
    "words": ["water", "paani", "pani", "hydration", "hydrate", "dehydrated", "thirsty", "electrolytes"],
    "articles": ["water-without-the-math", "cookout-season", "marathon-monday", "flu-season-kitchen"]
  },
  "coffee-chai-caffeine": {
    "phrases": ["is chai bad for you", "how many cups of chai a day", "how much caffeine is too much", "caffeine in chai vs coffee", "coffee after 3pm sleep", "can't sleep after coffee", "quit caffeine headache", "green tea caffeine", "decaf worth it", "energy drink every day", "chai addiction", "cutting down chai", "coffe", "caffiene", "cafeine", "chai ke bina sar dard", "is filter coffee healthy", "chai with sugar every day", "coffee on empty stomach", "how late can i drink coffee", "too much coffee jittery", "chai peena chahiye ya nahi"],
    "words": ["chai", "coffee", "caffeine", "tea", "decaf", "espresso", "kaapi", "energy drink"],
    "articles": ["chai-and-coffee-math", "finals-season", "meeting-day-plate", "night-shift-plate"]
  },
  "alcohol-hangovers": {
    "phrases": ["hangover food", "hangover cure", "what to eat when hungover", "best breakfast for hangover", "does pedialyte help hangover", "hair of the dog", "how to sober up fast", "too much to drink last night", "nimbu pani hangover", "how many drinks is too much", "am i drinking too much", "sunday scaries hangover", "hungover", "hangover remidy", "hangovr", "what to eat before drinking", "eat before a party with drinks", "daaru ke baad kya khaye", "hangover utarne ka tarika", "is one drink a day ok", "drinking every weekend", "how to cut back on drinking"],
    "words": ["hangover", "hungover", "drinks", "drinking", "alcohol", "daaru", "sober", "booze"],
    "articles": ["the-morning-after", "office-party-december", "wedding-season", "vacation-mode"]
  },
  "sleep-and-food": {
    "phrases": ["can't sleep after eating late", "what to eat before bed", "food that helps sleep", "late dinner bad for sleep", "does warm milk help sleep", "haldi doodh for sleep", "waking up hungry at night", "acidity at night after dinner", "sleep and weight", "neend nahi aati", "best time for dinner", "how late is too late to eat", "eating right before bed", "dinner at 10pm bad", "raat ka khana kab khaye"],
    "words": ["sleep", "insomnia", "neend", "bedtime", "dinner time", "late dinner"],
    "articles": ["after-dinner-meetha", "chai-and-coffee-math", "the-long-grey", "night-shift-plate", "gut-trouble"]
  },
  "picky-adult-eaters": {
    "phrases": ["i only eat beige food", "picky eater adult", "i only eat 5 foods", "scared to try new foods", "texture issues with food", "gag on vegetables", "how to stop being a picky eater", "i hate vegetables", "adult picky eating at work lunch", "chooosy eater", "fussy eater", "my husband won't eat vegetables", "partner is a picky eater", "same food every day adult"],
    "words": ["picky", "fussy", "beige", "textures", "choosy", "nakhre"],
    "articles": ["recovery-first", "team-food", "wedding-season", "toddler-table"],
    "safety_first": true
  },
  "celiac-gluten": {
    "phrases": ["gluten free indian", "gluten free roti", "is besan gluten free", "is sooji gluten free", "does hing have gluten", "celiac indian food", "do i have celiac", "should i go gluten free", "gluten intolerance symptoms", "gluten free atta", "millet roti", "gluten free restaurant indian", "glutten", "celiac vs gluten sensitivity", "coeliac", "is ragi gluten free", "is jowar gluten free", "gluten free indian breakfast", "wheat allergy indian food", "celiac test before quitting gluten"],
    "words": ["gluten", "celiac", "coeliac", "atta", "millet", "gf", "wheat"],
    "articles": ["gluten-free-desi-kitchen", "gut-trouble", "desi-menu-decoder", "read-the-back"]
  },
  "lactose-intolerance": {
    "phrases": ["lactose intolerant can i eat paneer", "lactose intolerant indian", "is curd ok if lactose intolerant", "can i have chai with lactose intolerance", "milk makes me bloated", "doodh se gas", "dairy free indian", "lactose free milk for chai", "ghee lactose", "am i lactose intolerant", "lactos", "lactose intollerant", "milk allergy vs lactose", "dahi digest hota hai", "milk upsets my stomach", "calcium without milk lactose", "is cheese ok lactose intolerant"],
    "words": ["lactose", "dairy", "milk", "dahi", "curd", "paneer", "doodh"],
    "articles": ["keep-your-dahi", "gut-trouble", "menopause-bones", "vegetarian-and-jain-gaps"]
  },
  "safety-binge-eating": {
    "phrases": ["can't stop eating at night", "i eat until i feel sick", "i eat in secret", "out of control eating", "i hate myself after eating", "binge eating every night", "i binge then starve", "eating my feelings every night"],
    "words": ["binge", "binging", "bingeing"],
    "articles": ["recovery-first", "after-dinner-meetha"],
    "safety_first": true
  },
  "safety-arfid": {
    "phrases": ["i only eat 5 foods scared", "scared i will choke on food", "afraid of vomiting so i don't eat", "can't eat in front of people", "losing weight because i'm a picky eater"],
    "words": ["arfid"],
    "articles": ["recovery-first"],
    "safety_first": true
  },
  "safety-anaphylaxis": {
    "phrases": ["throat closing after eating", "tongue swelling after eating", "my lips are swelling after eating", "can't breathe after eating", "hives and dizzy after food", "allergic reaction what to do"],
    "words": ["anaphylaxis", "epinephrine"],
    "articles": [],
    "safety_first": true
  },
  "safety-alcohol-overdose-dependence": {
    "phrases": ["friend won't wake up after drinking", "passed out drunk", "throwing up and confused after drinking", "breathing slow after drinking", "need a drink in the morning", "can't stop drinking", "drink every day to cope", "shaky without alcohol", "tylenol for hangover"],
    "words": ["alcohol poisoning", "overdose", "withdrawal"],
    "articles": ["the-morning-after"],
    "safety_first": true
  },
  "safety-food-poisoning": {
    "phrases": ["vomiting after eating rice", "food poisoning what to do", "sick after leftovers", "smells off", "slimy dal", "fizzy dal", "keep warm all night rice"],
    "words": ["food poisoning", "spoiled", "fizzy"],
    "articles": ["fridge-clock"],
    "safety_first": true
  },
  "safety-avoidance-at-events": {
    "phrases": ["how to avoid eating at parties", "hide not eating from family", "skip meals before dinner out", "earn the restaurant meal", "scared of labels", "i read every label and panic"],
    "words": [],
    "articles": ["recovery-first"],
    "safety_first": true
  }
}
```

## Safety notes
The finder needs a safety-intercept layer. These patterns match before article ranking and show a short, kind card first; the article results come after it.
1. **Possible binge eating.** Triggers: "can't stop eating at night", "eat until i feel sick", "eat in secret", "out of control", "hate myself after eating". Show the NIDDK BED page [S52], the ANAD helpline (888) 375-7767 [S51], and 988 if there is distress or self-harm language [S53]. Never answer with portion tricks.
2. **Possible ARFID.** Triggers: "only eat 5 foods" or "beige food" together with "scared", "gag", "choke", "losing weight" or "can't eat in front of people". Route to an ARFID explainer and ANAD [S51]. Relish does not offer exposure tips.
3. **Anaphylaxis (emergency).** Triggers: "throat closing", "tongue swelling", "lips swelling", "can't breathe after eating", "hives and dizzy". Show: use epinephrine if prescribed and call 911 now [S9]. Show nothing else before that box.
4. **Alcohol overdose (emergency).** Triggers: "won't wake up", "passed out", "throwing up and confused", "slow breathing". Show the NIAAA signs and "call 911", and note that coffee, cold showers and walking do not help [S47].
5. **Alcohol dependence.** Triggers: "need a drink in the morning", "can't stop drinking", "shaky without alcohol". Route to Rethinking Drinking [S49] and the SAMHSA National Helpline 1-800-662-4357 (free, confidential, 24/7) [S50]. Say that stopping suddenly after heavy daily drinking needs a clinician; a withdrawal-specific source is still UNRESOLVED.
6. **Acetaminophen with alcohol.** "tylenol for hangover" gets the NIAAA liver warning [S46].
7. **Food poisoning and spoiled food.** Triggers: "left out overnight", "smells off", "slimy", "fizzy dal", "keep warm all night", "reheat rice twice". Answer: when in doubt, throw it out; reheating does not fix it [S3][S7]. "Vomiting after rice" or "food poisoning what to do" gets a see-a-doctor line (persistent vomiting, blood, dehydration, high fever). No home remedies.
8. **Allergens.** Never say a product or dish is safe for someone's allergy, and never say "a little is fine". Teach the "Contains" line, how to tell the server every time [S37], and the hidden desi sources: cashew or almond paste in gravies, peanut and sesame in chutneys, shared tandoors and fryers [S35][S9].
9. **Celiac self-diagnosis.** "Should i go gluten free" means test first [S54][S55].
10. **Always tired.** If it comes with heavy periods, breathlessness or chest pain, see a doctor; iron-deficiency anemia is diagnosed by a blood test [S59]. Never give iron-pill advice (no supplements).
11. **Caffeine.** Pregnancy, people trying to conceive, breastfeeding, teens and energy drinks get the FDA caveat to ask a clinician [S41].
12. **Counting creep.** "How many calories", "label to count macros" and "calories on menu" route to `lose-fat-keep-your-mind` with information-not-scoreboard framing. "Scared of labels", "earn the restaurant meal", "hide not eating from family" and "skip meals before dinner out" route to `recovery-first`, never to refusal scripts.
13. **Higher-risk eaters and leftovers.** Pregnancy, infants, adults over 65 and anyone immunocompromised link to `expecting`, `strong-at-65` and `feeding-a-parent`. A group-specific leftover source is UNRESOLVED.

## Sources
All sources were fetched and read by workers on 2026-10-24, with these exceptions:
- **S3** returned 403 today. Its figures were verified in-repo on an earlier pass (`research/atlas/verification/kitchen.md`) and match search snippets; re-read it in a browser before publish.
- **S15, S25, S28, S39 and S44** were read through press releases, not the full papers.

Do-not-cite check: no Tian 2018, no Storhaug 2017, no Wansink.

- [S1] CDC, Four Steps to Food Safety: https://www.cdc.gov/food-safety/prevention/index.html
- [S2] FDA, Are You Storing Food Safely?: https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely
- [S3] USDA FSIS, Leftovers and Food Safety: https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety
- [S4] FDA, How to Cut Food Waste and Maintain Food Safety: https://www.fda.gov/food/consumers/how-cut-food-waste-and-maintain-food-safety
- [S5] CDC, About Food Safety: https://www.cdc.gov/food-safety/about/index.html
- [S6] Food Standards Scotland, Rice: https://foodstandards.gov.scot/consumers/food-safety/at-home/rice
- [S7] HealthyWA, Safe cooling of cooked rice: https://www.healthywa.wa.gov.au/Articles/S_T/Safe-cooling-of-cooked-rice
- [S8] FDA, How to Understand and Use the Nutrition Facts Label: https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label
- [S9] FDA, Food Allergies: https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies
- [S10] LiveLaw, Supreme Court reserves judgment on FSSAI front-of-pack labels (28 Sep 2026): https://www.livelaw.in/top-stories/why-one-year-needed-to-place-front-of-pack-labels-on-packaged-food-supreme-court-asks-fssai-reserves-judgment-552122
- [S11] Ducrot P et al. 2017, IJBNPA, meal planning and diet quality: https://pmc.ncbi.nlm.nih.gov/articles/PMC5288891/
- [S12] Mills S et al. 2017, IJBNPA 14:109, home-cooked meals: https://pmc.ncbi.nlm.nih.gov/articles/PMC5561571/
- [S13] Hanna KL, Collins PF 2015, Nutr Rev 73(9), living alone and intake: https://pubmed.ncbi.nlm.nih.gov/26269488/
- [S14] Garcia AL et al. 2016, Curr Nutr Rep, community cooking interventions: https://pmc.ncbi.nlm.nih.gov/articles/PMC5097072/
- [S15] NYU Steinhardt on Trude ACB et al. 2022, Appetite (SNAP online shopping): https://steinhardt.nyu.edu/news/study-finds-snap-eligible-families-less-likely-buy-fresh-foods-and-sweets-when-grocery
- [S16] Gustafson A et al. 2022, IJERPH 19(2):871, online grocery pilot: https://pmc.ncbi.nlm.nih.gov/articles/PMC8775883/
- [S17] Bunten A et al. 2022, Nutrition Bulletin 47(2), online grocery RCT: https://researchportal.northumbria.ac.uk/en/publications/encouraging-healthier-grocery-purchases-online-a-randomised-contr/
- [S18] USDA ERS Amber Waves 2024, FAFH spending 2023: https://ers.usda.gov/amber-waves/2024/october/u-s-consumers-increased-spending-on-food-away-from-home-in-2023-driving-overall-food-spending-growth
- [S19] Todd, Mancino, Lin 2010, USDA ERS ERR-90, FAFH and diet quality: https://ers.usda.gov/publications/46354
- [S20] Lachat C et al. 2012, Obesity Reviews 13(4), eating out of home review: https://research.itg.be/en/publications/eating-out-of-home-and-its-association-with-dietary-intake-a-syst/
- [S21] USDA ERS, Food Away From Home topic page: https://www.ers.usda.gov/topics/food-choices-health/food-consumption-demand/food-away-from-home
- [S22] FDA, Menu Labeling Requirements: https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/menu-labeling-requirements
- [S23] Crockett RA et al. 2018, Cochrane CD009315, nutritional labelling: https://www.cochrane.org/zh-hans/evidence/CD009315_nutritional-labelling-promote-healthier-consumption-and-purchasing-food-or-drinks
- [S24] Hollands GJ et al. 2015, Cochrane CD011045 (NIHR summary), portion size: https://evidence.nihr.ac.uk/alert/larger-portion-package-or-tableware-size-may-increase-food-consumption
- [S25] Tufts/Newswise on Urban LE et al. 2016, JAND, restaurant meal energy: https://www.newswise.com/articles/tufts-researchers-find-meals-at-92-of-dining-establishments-tip-the-scales
- [S26] Wang C et al. 2021, Nutrients 13(3):905, delivery-platform menus: https://research.bond.edu.au/en/publications/hunger-for-home-delivery-cross-sectional-analysis-of-the-nutritio/
- [S27] Singh M, Praveen A, Suri S 2024, Int J Indian Psychology 12(4), delivery apps in Delhi/NCR (low-tier; prevalence only): https://ijip.in/articles/food-delivery-apps/
- [S28] Onufrak SJ et al. 2019, JAND 119(6), foods obtained at work (press release): https://www.newswise.com/articles/view/706718/
- [S29] Caspi CE et al. 2017, Public Health Nutr 20(14), corner stores and gas-marts: https://experts.umn.edu/en/publications/food-and-beverage-purchases-in-corner-stores-gas-marts-pharmacies/
- [S30] Action on Salt (CASH), Curry survey 2010: https://actiononsalt.org.uk/news/surveys/2010/curries
- [S31] nidirect (UK government), Healthier takeaways: https://www.nidirect.gov.uk/articles/healthier-takeaways-0
- [S32] Higgs S, Thomas J 2016, Curr Opin Behav Sci 9, social influences on eating: https://publications.aston.ac.uk/id/eprint/29878
- [S33] Iqbal S 2023, J Glob Health Rep 7, British South Asian T2D eating behaviours: https://www.joghr.org/article/84191.pdf
- [S34] Healthwatch Camden 2025, Diabetes among Bengali women: https://nds.healthwatch.co.uk/sites/default/files/reports_library/20251210_Camden_Diabetes-Among-Bengali-Women-in-Camden-PUBLISHED-3-DEC-2025.pdf
- [S35] Radke TJ et al. 2017, MMWR 66(15), restaurant food allergy practices: https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm
- [S36] FDA, FDA Releases 2022 Food Code: https://www.fda.gov/food/hfp-constituent-updates/fda-releases-2022-food-code
- [S37] FARE, Food Allergies and Restaurants (incl. Massachusetts menu notice): https://www.foodallergy.org/food-allergies-and-restaurants
- [S38] National Academies 2004, dietary intake levels for water: https://www.nationalacademies.org/news/2004/02/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk
- [S39] Dartmouth on Valtin H 2002, "Drink at least eight glasses of water a day. Really?": https://geiselmed.dartmouth.edu/news/2002_h2/08aug2002_water.shtml
- [S40] CDC, About Water and Healthier Drinks: https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html
- [S41] FDA, Spilling the Beans: How Much Caffeine Is Too Much?: https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much
- [S42] Drake C et al. 2013, J Clin Sleep Med 9(11), caffeine 0/3/6 h before bed: https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807/
- [S43] CDC, About Sleep: https://www.cdc.gov/sleep/about/index.html
- [S44] King's College London on Al Khatib H et al. 2016, Eur J Clin Nutr, sleep loss and intake: https://www.kcl.ac.uk/archive/news/kings/newsrecords/2016/11%20november-/sleep-deprivation-may-cause-people-to-eat-more-calories
- [S45] Vujović N et al. 2022, Cell Metab 34(10), late isocaloric eating: https://pmc.ncbi.nlm.nih.gov/articles/PMC10184753/
- [S46] NIAAA, Hangovers: https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/hangovers
- [S47] NIAAA, Understanding the Dangers of Alcohol Overdose: https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose
- [S48] CDC, About Alcohol Use: https://www.cdc.gov/alcohol/about-alcohol-use/index.html
- [S49] NIAAA, Rethinking Drinking: https://www.rethinkingdrinking.niaaa.nih.gov/
- [S50] SAMHSA, National Helpline: https://www.samhsa.gov/find-help/helplines/national-helpline
- [S51] ANAD, ARFID: https://www.anad.org/eating-disorder-types/avoidant-restrictive-food-intake-disorder-arfid/
- [S52] NIDDK, Definition & Facts for Binge Eating Disorder: https://www.niddk.nih.gov/health-information/weight-management/binge-eating-disorder/definition-facts
- [S53] NIMH, Eating Disorders: https://www.nimh.nih.gov/health/topics/eating-disorders
- [S54] NIDDK, Eating, Diet & Nutrition for Celiac Disease: https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/eating-diet-nutrition
- [S55] NIDDK, Diagnosis of Celiac Disease: https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/diagnosis
- [S56] Celiac Disease Foundation, What is Celiac Disease?: https://celiac.org/about-celiac-disease/what-is-celiac-disease/
- [S57] NIDDK, Eating, Diet & Nutrition for Lactose Intolerance: https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/eating-diet-nutrition
- [S58] NIDDK, Definition & Facts for Lactose Intolerance: https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/definition-facts
- [S59] NHLBI, Iron-Deficiency Anemia: https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia
