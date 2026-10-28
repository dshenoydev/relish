# Nutrient Atlas — research protocol (king → queens → workers)

Binding contract for every agent working on the Relish Nutrient Atlas (branch `feat/nutrient-atlas`).
The atlas is a single, very large, navigable page: an exhaustive nutrient index at the top
(drop-downs within drop-downs), a world map of where nutrients concentrate and why, species and
evolution, civilizations, seasons, a human-body map with lifestyle archetypes, and side studies
(labels vs needs, shelf losses, label accuracy, the "next protein"). India is the primary lens.

## Two outputs per agent
1. **Machine data** (consumed by the UI): JSON files in `src/atlas/data/` with exactly the shapes
   below. Valid JSON (no comments, no trailing commas). UTF-8.
2. **Human log**: `research/atlas/<queen-folder>/LOG.md` — what you searched, what you found,
   what you rejected and why, open questions. Plain prose + bullet lists. This is the audit trail.

## Non-negotiable rules
- **Every factual claim carries a ref id**, and every ref has a real, fetched URL. Prefer: NIH ODS
  fact sheets, IOM/NASEM DRI reports, EFSA opinions, WHO, ICMR-NIN 2020/2024 (India RDA/EAR),
  PubMed/PMC papers, Linus Pauling Institute Micronutrient Information Center, UniProt/Reactome
  for reactions, Wikipedia only for images and as a last-resort pointer (never as the sole source
  of a numeric claim).
- **Fetch before you cite.** If you cannot open a page, do not cite it. No invented DOIs/PMIDs.
  Check `research/00-king/do-not-cite.json` (Wansink, Tian 2018, Storhaug 2017 are banned).
- **No empty fields.** If you do not have content for an optional field, OMIT the key entirely.
  Never write `""`, `[]`, `"TBD"`, `"N/A"`, `"unknown"`, or placeholder text. The UI hides a
  dropdown whose key is missing; an empty string produces an empty dropdown, which is the bug
  we are eliminating.
- **Say "we don't know" honestly** where the evidence is thin, using `evidence: "weak"` or
  `verdict: "unsupported"`. A confident wrong claim is worse than a gap.
- **Reframe loaded premises honestly.** E.g. "intellectual vs barbaric civilizations" is not an
  evidence-based category; write about specific civilizations and what their diets demonstrably
  did (nixtamalization and pellagra, iodine and cretinism in the Alps, rice polishing and beriberi).
- **Numbers carry units and population** ("75 mg/day, adult women, US DRI 2000").
- **India lens:** wherever it exists, add Indian data (ICMR-NIN RDA 2020, NFHS-5, CNNS 2016–18,
  Indian Food Composition Tables 2017) and Indian food sources.

## Voice
Field-guide narration in the spirit of a nature documentary: curious, concrete, unhurried, short
sentences, one vivid image per paragraph, no hype. Write as if pointing at the thing.
- `oneLiner` ≤ 18 words. `why` ≤ 60 words. Any single text field ≤ 90 words; longer material goes
  into `deeper[]` sections (each ≤ 150 words).
- Banned words/phrases: delve, tapestry, crucial, vital role, plays a key role, powerhouse,
  superfood, unlock, journey, game-changer, "it's important to note", "in conclusion",
  boost (unless literal), "the body's", "a testament to". No exclamation marks. No emojis.
- Good: "The salmon did not make this oil. It borrowed it, one mouthful of krill at a time, from
  algae that bloom in cold water."

## Controlled vocabularies
`class`: `vitamin` | `mineral` | `trace-element` | `fatty-acid` | `amino-acid` | `other-essential` | `conditional` | `bioactive`
`status`: `essential` | `conditionally-essential` | `beneficial` | `candidate` | `not-essential`
`evidence`: `strong` | `moderate` | `weak` | `none`
`verdict`: `supported` | `mixed` | `unsupported`
`bodySites` (only these ids): `brain`, `eyes`, `thyroid`, `heart`, `lungs`, `liver`, `stomach`,
`gut`, `pancreas`, `kidneys`, `adrenals`, `bones`, `muscle`, `blood`, `skin`, `immune`,
`reproductive`, `nerves`, `teeth`, `joints`
`kingdom` (species): `animal` | `plant` | `fungus` | `bacterium` | `archaeon` | `alga` | `protist`
`zone.kind`: `scarcity` | `abundance` | `excess` | `adaptation`

## Ref object (shared by every file)
```json
{ "id": "ods-vitc", "title": "Vitamin C — Health Professional Fact Sheet", "publisher": "NIH Office of Dietary Supplements", "year": 2021, "url": "https://ods.od.nih.gov/factsheets/VitaminC-HealthProfessional/", "type": "fact-sheet" }
```
`type`: `fact-sheet` | `guideline` | `review` | `meta-analysis` | `rct` | `cohort` | `case-report` | `survey` | `mechanism` | `database` | `book` | `news` | `encyclopedia`

**Credibility (added 2026-09-24, owner request).** Relish's promise is expert-sourced advice, from
both nutrition science and the psychology of eating. Every ref should also carry, where you can
read it from the source:
- `authors`: "Surname AB, Surname CD, et al." or the issuing body ("WHO", "ICMR-NIN").
- `expertise`: one short line on why this source is credible, e.g. "NIH Office of Dietary
  Supplements expert fact sheet, reviewed 2024", "Cochrane systematic review of 27 RCTs",
  "Registered dietitian, Academy of Nutrition and Dietetics position paper".
The UI turns `type` into a visible credibility tier (authoritative body, systematic evidence,
primary study, dataset, background) and shows `authors` and `expertise` beside each link. Prefer
the higher tier whenever two sources say the same thing; use news or encyclopedias only as
pointers.

**Serendipity welcome.** If you meet a genuinely interesting, well-sourced idea that fits the atlas
(a surprising species, a forgotten civilization, a nutrient twist), add it in the right file using
the same schema and the same concision. Log it under "Serendipity" in your LOG.md.

## File 1 — `src/atlas/data/nutrients-<group>.json` (queens N1–N3)
Array of nutrient objects:
```json
{
  "id": "vitamin-c",
  "name": "Vitamin C",
  "aka": ["ascorbic acid", "ascorbate"],
  "class": "vitamin",
  "subclass": "water-soluble vitamin",
  "status": "essential",
  "pubchemCid": 54670067,
  "element": { "symbol": "Fe", "number": 26 },
  "oneLiner": "...",
  "why": "...",
  "reactions": [
    { "name": "Collagen hydroxylation", "enzyme": "Prolyl 4-hydroxylase", "role": "Keeps the enzyme's iron in the ferrous state",
      "tissue": "Fibroblasts; skin, tendon, vessel walls", "compartment": "Endoplasmic reticulum",
      "cellState": "Active in growth and wound repair", "frequency": "Continuous; every new collagen chain carries hundreds of hydroxyprolines",
      "refs": ["lpi-vitc"] }
  ],
  "bodySites": ["skin", "blood", "immune", "adrenals"],
  "requirement": { "adult": "90 mg/day men; 75 mg/day women (US RDA)", "india": "80 mg/day men; 65 mg/day women (ICMR-NIN 2020 RDA)", "ul": "2,000 mg/day (US UL)", "labelDV": "90 mg (US FDA Daily Value, 2016 rule)", "turnover": "Body pool ~1,500 mg; half-life 8–40 days", "refs": ["ods-vitc", "icmr-2020"] },
  "foods": [ { "food": "Guava, raw", "amount": "228 mg per 100 g", "southAsian": true, "refs": ["ifct-2017"] } ],
  "conditional": [ { "state": "Smoking", "effect": "Needs about 35 mg/day more", "evidence": "strong", "refs": ["ods-vitc"] } ],
  "deficiency": { "name": "Scurvy", "signs": "...", "global": "...", "india": "...", "refs": [] },
  "excess": { "text": "...", "refs": [] },
  "evolution": { "text": "...", "refs": [] },
  "concentrators": { "text": "Why these organisms hold so much of it", "species": ["acerola", "guava", "kakadu-plum"], "refs": [] },
  "ancestry": [ { "population": "...", "claim": "...", "verdict": "supported", "practical": "...", "refs": [] } ],
  "deeper": [ { "title": "...", "body": "...", "refs": [] } ],
  "links": [ { "label": "Linus Pauling Institute: Vitamin C", "url": "https://lpi.oregonstate.edu/mic/vitamins/vitamin-C" } ],
  "refs": [ /* ref objects, ids unique within this nutrient */ ]
}
```
Required: `id, name, class, status, oneLiner, why, bodySites, refs`, plus `requirement` for
essentials and at least one `reactions` entry for anything with a known biochemical role.
Everything else optional (omit, never empty). `pubchemCid` must be verified against
`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/<cid>/property/Title/JSON`.
`element` only for minerals/trace elements. `species` ids in `concentrators` must match ids you
also add to `species-<queen>.json` (or leave them out).

## File 2 — `src/atlas/data/species-<queen>.json` (queen S, and N queens for concentrators)
```json
{ "id": "atlantic-salmon", "name": "Atlantic salmon", "latin": "Salmo salar", "kingdom": "animal", "group": "fish",
  "wiki": "Atlantic salmon",
  "habitat": "Cold North Atlantic rivers and sea", "lat": 62.0, "lon": -5.0,
  "nutrients": ["omega-3-dha", "omega-3-epa", "vitamin-d", "selenium"],
  "system": "What molecular machinery it has or lacks (≤60 words)",
  "why": "Why it evolved to hold these nutrients (≤60 words)",
  "refs": [] }
```
`wiki` = exact English Wikipedia page title (a build script fetches the image). `lat/lon` = a
representative point in its native range.

## File 3 — `src/atlas/data/geo-<queen>.json` (queen G)
```json
{
  "zones": [ { "id": "himalayan-iodine-belt", "name": "Himalayan goitre belt", "nutrient": "iodine", "kind": "scarcity",
               "lat": 28.5, "lon": 84.0, "radiusKm": 900, "cause": "Glaciers and monsoon rain leached iodine from young mountain soils...",
               "consequence": "...", "india": true, "wiki": "Goitre", "refs": [] } ],
  "seasons": [ { "id": "vitd-winter", "nutrient": "vitamin-d", "region": "...", "months": [11,12,1,2], "text": "...", "refs": [] } ],
  "civilizations": [ { "id": "aztec-nixtamal", "name": "Mesoamerica and nixtamalization", "lat": 19.4, "lon": -99.1, "period": "c. 1500 BCE onward",
                       "kind": "adapted", "nutrients": ["niacin"], "story": "...", "lesson": "...", "wiki": "Nixtamalization", "refs": [] } ],
  "ancestry": [ { "id": "fads-indian-vegetarians", "population": "...", "nutrient": "omega-3-dha", "gene": "FADS2 rs66698963 insertion",
                  "direction": "needs-more" , "claim": "...", "verdict": "supported", "practical": "...", "lat": 20.6, "lon": 78.9, "refs": [] } ],
  "hiddenHunger": [ { "stat": "...", "value": "...", "population": "...", "year": 2022, "refs": [] } ],
  "indiaStates": { "source": "...", "indicators": [ { "id": "anaemia-women", "label": "...", "unit": "%", "year": "2019–21", "values": { "Kerala": 36.3 } , "refs": [] } ] },
  "refs": [ /* shared ref objects for this file */ ]
}
```
`kind` for civilizations: `isolated` | `abstaining` | `adapted` | `historical-deficiency`.
`direction` for ancestry: `needs-more` | `needs-less` | `absorbs-differently` | `no-difference`.
In geo files, refs live once in the top-level `refs` array; items reference them by id.

## File 4 — `src/atlas/data/body-<queen>.json` (queen B)
```json
{
  "sites": [ { "id": "brain", "name": "Brain", "text": "...", "nutrients": [ { "id": "omega-3-dha", "role": "..." } ], "refs": [] } ],
  "archetypes": [ { "id": "endurance-athlete", "name": "The endurance athlete", "portrait": "...", "wiki": "Marathon",
                    "needs": [ { "nutrient": "iron", "direction": "higher-loss", "why": "...", "evidence": "strong", "refs": [] } ] } ],
  "journey": [ { "step": 1, "place": "Mouth and stomach", "text": "...", "nutrients": ["vitamin-b12"], "refs": [] } ],
  "labels": { "rows": [ { "nutrient": "vitamin-d", "rda": "15 µg", "dv": "20 µg", "note": "...", "refs": [] } ], "accuracy": [ { "finding": "...", "refs": [] } ], "shelfLoss": [ { "food": "Spinach", "nutrient": "vitamin-c", "loss": "...", "conditions": "...", "refs": [] } ] },
  "nextProtein": [ { "nutrient": "ergothioneine", "claim": "...", "evidence": "weak", "whyMaybe": "...", "whyNotYet": "...", "refs": [] } ],
  "thoughtExperiments": [ { "id": "...", "title": "...", "species": "polar-bear", "from": "...", "to": "...", "prediction": "...", "basis": "literature" , "refs": [] } ],
  "refs": []
}
```
`direction` for archetype needs: `higher-need` | `higher-loss` | `lower-absorption` | `lower-need` | `no-change`.
`basis` for thought experiments: `literature` (documented cases) | `mechanism` (reasoned from known biology) | `speculative`.

## Reporting
Final message to the king: 12 lines max, list of files written, count of items, and any claim
you could not verify (so the king can drop it).
