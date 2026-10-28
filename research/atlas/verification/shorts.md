# Verification log: src/atlas/data/shorts.json (independent pass, 2026-09-27)

Method: every short re-checked through the official oEmbed endpoint (youtube.com/oembed, tiktok.com/oembed)
on 2026-09-27. The creator's written recipe was read from the public YouTube page's description field, the
TikTok caption (oEmbed `title`), or the creator's blog (schema.org Recipe JSON-LD, fetched directly). No
video was downloaded and no transcript or audio was read. Section refs: 8 PubMed records pulled as
abstracts through NCBI E-utilities efetch (Zeng 2025 full text read through Europe PMC for the sample size
and dates). The WHO fact sheet, FDA Daily Value table, 21 CFR 101.54 (Cornell LII), the WHO sweetener
guideline, FTC Disclosures 101, ANAD, FoodData Central and the IFCT 2017 PDF all resolved (HTTP 200/206).
A backup of the pre-edit file is in the session scratchpad only.

## 1. Videos (oEmbed)

All 33 returned HTTP 200. `creator` matches oEmbed `author_name` for all 33. Every title is our own short
name for the dish, and each one matches the video's oEmbed title in substance. None dropped.

## 2. Recipe text, grams, food ids, servings

All ingredient lists and quantities match the creator's own written text. For the blog-sourced entries the
blog card matches too: iFoodReal muffins (yield 12, 295 kcal / 12 g), iFoodReal brownies (9, 237 / 7),
HomeCookingShow chilla (5, 215 / 13; the blog returns 403 to scripts but loads by curl), Hayl's tres leches
(9 slices, 136 kcal, "Protein: 10.4g"; grams 90/60+22+11/28/180/10/60/60/28/112 identical), Nutrition
Insider balls (yield 14, 135 kcal / 3 g), Flavour Network baklava balls (12 balls, no nutrition).
Cup and spoon conversions were spot-checked against the LOG table and all were within rounding. Examples:
maple 1/3 cup = 105 g; coconut oil 1/3 cup = 72 g; mashed banana 1 1/4 cup = 281 g; nut split 2 cups =
95 + 78 + 82 g; tres-leches yogurt 1/3 cup + 2 tbsp = 104 g; mochiko 2 1/4 cups = 360 g. Every food id
resolves in `food-index-usda.tsv` or `food-index-ifct.tsv` and is either the named food or a stand-in that
is flagged in `as`. `build-foods.mjs` reports 344 of 344 ids compiled. Servings match the creator where
given; the rest are estimates and carry `servingsNote`.

| Short | Issue | Action |
|---|---|---|
| livcarbonero tres leches | 4 scoops coded 128 g (32 g a scoop), but the creator gives no grams and the LOG rule is 30 g a scoop | 120 g, with the assumption shown in `as` (per slice now about 158 kcal and 17.7 g protein) |
| pranu ragi brownie | "1/4 cup oats flour" coded as rolled oats, 26 g | oat flour `usda:169741`, 23 g (92 g a cup) |
| kirby mochi brownies | Branded matcha protein (the creator says it adds collagen) coded as whey, with no flag | stand-in now stated in `as` |
| quentin mochi | The French original says "haricots rouges (anko)"; YouTube's English auto-translation says "red kidney beans" | adzuki stand-in kept; `as` now quotes the original |
| rukhsaar halwa | "1/4 cup date paste" coded as 45 g of Medjool dates (the paste includes water) | kept as a plausible estimate; noted here |
| salazar arroz | 2 scoops coded 58 g, not 60 | kept (2 g difference) |

## 3. Claims, steps, disclosure, allergens

- **Claims.** All claims are quoted fairly. Alay Shah's "(before the honey-cocoa sauce)" was our inference,
  so it now reads "(sauce amounts not given)". Seven shorts had no `creatorClaim`. Each now has the claim
  from its title, tags or caption (Alice "Titled high-protein"; Salazar's paid-ad scoop claim; etc.).
- **Steps.** All are in our own words (paraphrased, never copied). Flavour Network's steps 1 and 2 had us
  pulse the nuts first and add the wet ingredients after. The publisher puts everything in at once, so we
  rewrote those steps. The Mr. B-fit, Salazar, Joseph Abell and LeanBeefPatty methods are not written in
  the source text; their steps must come from the video, and we can only confirm that they fit the
  ingredient list.
- **Disclosure** (`recipeWhere`). These now disclose a brand tie: FitFoodAE (PEScience code, eBook),
  LeanBeefPatty (Gorilla Mind code), Quentin (ESN code), Kirby (SUNA code), livcarbonero (1UP code,
  cookbook), thathealthjunkie (tagged tahini and vanilla brands), Alay Shah (hashtags a whey brand),
  FITTR (a coaching company's channel), and iFoodReal muffins (affiliate tool links). Salazar (#ad),
  TruNativ and Laxmi were already disclosed.
- **Allergens.** Following the repo convention (recipes-global; household.json on oat cross-contact),
  oats and oat milk are tagged gluten. We added `gluten` to hfm, iFoodReal brownies, Pranu and Salazar
  (oat milk), and `nuts` to Mr. B-fit (the creator lists chopped nuts). The other entries were complete for
  dairy, egg, nuts (peanut included), gluten, soy and sesame. Soy on the Selma and thathealthjunkie
  entries comes only from the soy stand-in for "vegan protein".
- **Diet.** The planner's `dietAllows` treats `vegetarian` as egg-free. Five egg-containing shorts were
  tagged `vegetarian`, so they are now `eggetarian`: iFoodReal muffins, hfm, tbfs, iFoodReal brownies and
  LeanBeefPatty.
- **Why lines.** LeanBeefPatty said "40 g added syrup", but it is 70 g of syrup carrying about 40 g of
  sugar; corrected. Rukhsaar credited paneer with the whole 9 g of protein, so the line now says the bowl
  carries about 9 g. The rest match the recount (re-run from foods.json: median 9.4 g protein, 14 of 33
  at 10 g or more, 5 at 20 g or more).

## 4. Sections and refs

| Section | Claim | Source says | Action |
|---|---|---|---|
| can-a-treat | WHO free sugars under 10%, 5% extra benefit; about 50 g | WHO fact sheet: "less than 10% ... equivalent to 50 g"; "5% or less ... additional health benefits"; "throughout the life course" | kept |
| can-a-treat | Added-sugar DV 50 g | FDA DV table: Added sugars 50 g; Protein 50 g | kept |
| protein-reality | 0.4 g/kg/meal over at least 4 meals | Schoenfeld & Aragon 2018: identical | kept |
| protein-reality | Median 9 g, 14/33 at 10 g or more, 5 at 20 g or more, all dairy or whey | re-run recount: 9.4, 14, 5 (fittr, fitfoodae, alay, mrbfit, leanbeef) | kept |
| protein-reality | "77 g ... means about 16 g when split four ways" | 77/4 is about 19; 16.5 is our recount | reworded to give both |
| sweeteners | WHO 2023 conditional against NSS for weight control | WHO guideline page resolves; conditional | kept |
| sweeteners | Dhillon 2016: 5 meta-analysed, 28 directional; tight conditions | abstract: identical | kept |
| creators | Zeng 2025: 250 posts; 36% fully accurate; 24% mostly and 18% completely inaccurate; 82% lacked transparent advertising; no link to engagement | abstract and full text: identical (posts from Sept 2023 to Mar 2024) | "82% hid advertising" changed to "lacked a clear disclosure"; skim "did not predict views" changed to "likes or shares" (the paper measured likes, comments and shares) |
| creators | Denniss 2023: about half of 64 studies low | 48.8% quality, 48.9% accuracy | kept |
| creators | Tricas-Vidal 2022: 14.3% evidence, over 90% product | abstract: identical (898 survey respondents) | kept |
| creators | Morton 2018: 49 RCTs, 1,863 people, plateau 1.62 g/kg/day | identical; the plateau is for total protein intake | body now says "once total daily protein, food included, reached about 1.6 g per kg" (whole-food framing, and more exact) |
| creators | "Writing out a full recipe ... is more than most posts manage" | unsupported | changed to "is what let us check them" |
| creators | Minadeo 2022: under 3% weight-inclusive, 1,000 videos | identical | kept |
| creators | Kiss 2025: nonexpert videos draw bigger audiences | stated as background (nonexpert videos more popular); the finding is about trust-building styles | why line reworded to match |
| too-good | 21 CFR 101.54: "high" means 20% of DV or more per RACC; protein 10 g | LII text: "20 percent or more of the RDI or the DRV per RACC" | kept |
| too-good | FTC: material connections disclosed in the video | FTC Disclosures 101 | kept |
| too-good | "The owner's instinct is right" | internal wording in public copy | now "The instinct is right" |

Whole-food rule: no text recommends buying protein powder or supplements. The mentions of powder describe
what recipes use or what trials tested. No do-not-cite item is used. No clean/cheat/detox/guilt-free
wording appears in our text; the creators' own hashtags are not reproduced.

## 5. Thumbnails

The `thumbnail` field is removed from all 5 TikTok entries (the signed CDN URLs expire). The 28 YouTube
`i.ytimg.com` thumbnails are kept. `Part6.jsx` already renders without a thumbnail.

## Result

`JSON.parse` succeeds. `node scripts/atlas/validate.mjs` gives 0 errors and 0 warnings, and nothing is
flagged in shorts.json.
