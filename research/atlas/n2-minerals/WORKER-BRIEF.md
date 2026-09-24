# N2 worker brief (minerals and trace elements)

You are a WORKER under queen N2 building the Relish Nutrient Atlas. Repo root:
`D:\Users\ashenoy00000\PycharmProjects\relish`. Do NOT spawn agents. Do NOT run git.
Write ONLY the three files named in your assignment, inside `research/atlas/n2-minerals/`.

## Read first (binding)
1. `research/atlas/PROTOCOL.md` — the nutrient-object schema (File 1), species schema (File 2),
   voice, banned words, controlled vocabularies, no-empty-fields rule. Follow it exactly.
2. `research/00-king/do-not-cite.json` — banned sources.
Load web tools with ToolSearch query `select:WebSearch,WebFetch`.

## What to produce per element
One nutrient object per element (schema = PROTOCOL File 1), with:
- `id` kebab-case = element name (e.g. `calcium`, `iron`). `element`: {symbol, number}.
- `class`: `mineral` for calcium, phosphorus, magnesium, sodium, potassium, chloride, sulfur;
  `trace-element` for everything else. `subclass` e.g. "macromineral", "essential trace element",
  "ultratrace element".
- Honest `status`: chromium = `candidate` (EFSA 2014 found no evidence of a requirement; US keeps
  an AI; say both); fluoride = `beneficial`; cobalt = `essential` only as part of vitamin B12
  (say so plainly; no free-cobalt requirement); boron, silicon, nickel, vanadium = `candidate`
  or `not-essential`, no human requirement set; sulfur = `essential` but delivered via
  methionine/cysteine (no RDA for sulfur itself). Everything else `essential`.
- Do NOT include `pubchemCid` (queen adds verified CIDs).
- `reactions` (2-5): named enzymes/transporters/proteins with tissue, compartment, cellState,
  frequency. Examples: Na+/K+-ATPase; cytochrome c oxidase (Cu); glutathione peroxidase and
  iodothyronine deiodinases (Se); carbonic anhydrase, zinc fingers (Zn); hemoglobin, ferritin,
  hepcidin-ferroportin (Fe); Mg-ATP; hydroxyapatite; thyroid peroxidase (I); MnSOD, arginase (Mn);
  sulfite oxidase, xanthine oxidase, aldehyde oxidase, mARC (Mo); methionine synthase and
  methylmalonyl-CoA mutase via cobalamin (Co); CFTR/HCl gastric acid (Cl); urease in microbes (Ni).
  UniProt/Reactome/LPI/ODS refs.
- `bodySites` only from the PROTOCOL list.
- `requirement`: adult (US RDA/AI with year), india (ICMR-NIN 2020 RDA/EAR — fetch
  https://www.nin.res.in/RDA_short_Report_2020.html or the NIN PDF; if you truly cannot
  verify an Indian number, omit the `india` key and note it), ul, labelDV (FDA DV), turnover
  (body pool, half-life/turnover). Omit `requirement` only for candidates with no requirement.
- `foods` 4-8 with amounts per 100 g or per serving; mark `southAsian: true` for Indian foods
  (ragi, sesame/til, rajma, chana, amaranth leaves, curry leaves, jaggery, dried fish, bajra,
  moringa, etc.). Prefer IFCT 2017 (NIN) numbers when you can fetch them; otherwise USDA
  FoodData Central or the ODS table; cite whichever you actually opened.
- `conditional` where evidence exists: endurance exercise and sweat (Na, K, Fe, Mg, Zn),
  menstruation (Fe), pregnancy (Fe, I, Ca, Zn), vegetarian phytate load (Fe, Zn: vegetarian
  iron x1.8, zinc up to 50% more), high altitude (Fe), heat (Na), older age (Ca, Mg), PPIs
  (Mg, Fe, B12/Co, Ca), diuretics (K, Mg, Na). evidence: strong|moderate|weak.
- `deficiency`: name, signs, global, india. India data: NFHS-5 anaemia (57.0% women 15-49,
  67.1% children 6-59 mo — verify), CNNS 2016-18 (zinc deficiency, iodine status), goitre belts,
  soil zinc deficiency, fluorosis-endemic states. Selenium: Keshan disease belt China.
- `excess`: UL basis, fluorosis (India's fluorosis states), sodium and blood pressure, iron
  overload and HFE C282Y hemochromatosis (Northern European), selenosis (Enshi, China),
  manganism, Wilson disease for copper, iodine-induced hyperthyroidism.
- `evolution`: why sodium hunger exists (land animals, salt-poor plant diets), why iron is
  precious and dangerous (Fenton chemistry, nutritional immunity), why iodine became thyroid
  hormone (ancient marine iodotyrosines), the Great Oxidation and metal availability (Fe to Cu/Zn
  shift), soil geochemistry. Only what you can cite.
- `concentrators`: text + `species` ids (e.g. brazil-nut for Se via Bertholletia selenium
  uptake from soils; kelp/kombu for iodine; oyster for zinc; beef liver/oyster for copper;
  sesame for calcium; tea plant for fluoride and manganese; horsetail or rice husk for silicon).
  Every species id you use MUST appear in your species file.
- `ancestry`: e.g. HFE C282Y; salt sensitivity; high-altitude Tibetan EPAS1 (not iron per se,
  be careful); lactase not relevant here. Verdict honest.
- `deeper` 1-3 sections (≤150 words each), `links` 1-3 (LPI MIC page, ODS fact sheet).
- `refs`: ref objects, ids unique within the nutrient. EVERY ref must be a URL you actually
  fetched and read in this session. Never invent DOIs/PMIDs. If a claim can't be sourced, drop it.

## Voice (hard)
Field-guide narration: short sentences, concrete, one vivid image per paragraph. oneLiner ≤18
words; why ≤60; any text ≤90; deeper body ≤150. Banned: delve, tapestry, crucial, vital role,
plays a key role, powerhouse, superfood, unlock, journey, game-changer, "it's important to
note", "in conclusion", boost, "the body's", "a testament to", exclamation marks, emojis.
NO empty strings/arrays, no "TBD"/"N/A"/"unknown": omit the key instead.

## Species file
Array of species objects (PROTOCOL File 2) for every concentrator id you used: id, name, latin,
kingdom, group, wiki (exact English Wikipedia title), habitat, lat, lon, nutrients (element ids),
system (≤60 words), why (≤60 words), refs (full ref objects, fetched).

## Files to write
- `research/atlas/n2-minerals/partial-<X>.json` — JSON array of nutrient objects.
- `research/atlas/n2-minerals/partial-<X>-species.json` — JSON array of species objects.
- `research/atlas/n2-minerals/partial-<X>-log.md` — searches, sources used, rejected claims,
  anything you could not verify (esp. any Indian number you could not open).
Validate with `node -e "JSON.parse(require('fs').readFileSync('<path>','utf8'))"` before you
finish. Your final reply: ≤8 lines, counts, and unverified items.
