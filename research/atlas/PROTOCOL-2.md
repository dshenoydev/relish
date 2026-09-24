# Nutrient Atlas — protocol, part 2 (practical answers, cascades, cells, chemistry, disease)

Everything in `PROTOCOL.md` still binds: fetch before you cite, credibility fields (`authors`,
`expertise`) on every ref, no empty fields (omit the key instead), the voice rules, word limits,
banned words, do-not-cite list. Refs live in a top-level `refs` array in each file below; items
reference them by id. India lens wherever it exists.

## The owner's goal for this layer
A reader should finish with "oh, *this* is why I need this vitamin": a skim-level takeaway
("skip vitamin A and night vision fails first, because rhodopsin cannot be rebuilt") with drop-downs
that go all the way down to the cell, the organelle and the reaction. Practical questions come
first; biochemistry is there for whoever keeps opening.

## Shared id lists (use exactly these ids so files link to each other)
**Nutrient ids**: the 78 already in `src/atlas/data/nutrients-*.json` (read them).
**Cell ids**: `rod-photoreceptor`, `retinal-pigment-epithelium`, `erythroblast`, `red-blood-cell`,
`hepatocyte`, `enterocyte`, `parietal-cell`, `neuron`, `oligodendrocyte`, `skeletal-muscle-fiber`,
`cardiomyocyte`, `osteoblast`, `osteoclast`, `thyrocyte`, `beta-cell`, `adipocyte`, `fibroblast`,
`keratinocyte`, `t-cell`, `neutrophil`, `proximal-tubule-cell`
**Pathway ids**: `glycolysis`, `pentose-phosphate`, `pyruvate-dehydrogenase`, `tca-cycle`,
`oxidative-phosphorylation`, `beta-oxidation`, `gluconeogenesis`, `glycogen`, `ketogenesis`,
`one-carbon-methionine`, `transsulfuration-glutathione`, `urea-cycle`, `heme-synthesis`,
`collagen-synthesis`, `visual-cycle`, `thyroid-hormone`, `vitamin-k-cycle`, `bone-mineralization`,
`monoamine-synthesis`, `nad-synthesis`, `eicosanoid-synthesis`, `antioxidant-network`,
`creatine-phosphocreatine`, `iron-handling`, `nucleotide-synthesis`
**Compartments** (for the cell diagram): `membrane`, `cytosol`, `mitochondria`, `nucleus`, `er`,
`golgi`, `lysosome`, `peroxisome`, `extracellular`
**Cell shapes** (for the drawn cell): `generic`, `rod`, `rbc`, `neuron`, `muscle`, `epithelial`, `bone`, `fat`

## File A — `src/atlas/data/cascades-<queen>.json` (one entry per nutrient)
```json
{ "cascades": [ {
  "nutrient": "vitamin-a",
  "takeaway": "Skip it and night vision fails first: rods cannot rebuild rhodopsin without retinal. (≤30 words, the skim line)",
  "firstToFail": "Night vision (rod photoreceptors)",
  "stores": "Liver holds months to years of retinyl esters in stellate cells; ... (≤50 words)",
  "stages": [
    { "stage": "Stores drawn down", "timescale": "weeks to months", "whatHappens": "...", "compensation": "Liver releases retinol bound to RBP; gut absorbs more efficiently ...", "cells": ["hepatocyte"] },
    { "stage": "Function falters", "timescale": "...", "whatHappens": "Rhodopsin regeneration slows; dark adaptation takes longer", "compensation": "...", "cells": ["rod-photoreceptor", "retinal-pigment-epithelium"] },
    { "stage": "Clinical disease", "timescale": "...", "whatHappens": "Night blindness, xerophthalmia, Bitot's spots, raised infection risk", "compensation": "Compensation exhausted", "cells": ["..."] }
  ],
  "pathways": ["visual-cycle"],
  "whoFirst": "Who runs short first and why (≤40 words)",
  "bodyCanMake": "Whether/how the body can make or recycle it (≤40 words)",
  "refs": ["..."] } ],
  "refs": [ ... ] }
```
3 stages is typical (stores → function → clinical); use what the evidence supports. For nutrients
with no deficiency syndrome in humans (e.g. candidate bioactives) write a single honest entry:
`takeaway` says what, if anything, is lost, and omit `stages`.

## File B — `src/atlas/data/pathways.json`
```json
{ "pathways": [ {
  "id": "glycolysis", "name": "Glycolysis", "category": "energy | biosynthesis | defence | signalling | structure | sensing",
  "oneLiner": "≤20 words", "what": "≤70 words: what the body is doing and why",
  "shape": "linear | cycle",
  "compartments": ["cytosol"],
  "cells": ["red-blood-cell", "neuron", "skeletal-muscle-fiber"],
  "flux": "How often/how much, with a number and source (e.g. adults turn over roughly their body weight in ATP daily)",
  "steps": [ { "n": 1, "reaction": "Glucose → glucose-6-phosphate", "enzyme": "Hexokinase", "cofactors": ["magnesium"], "note": "≤25 words" } ],
  "nutrients": ["magnesium", "niacin", "thiamin"],
  "whenBlocked": "What happens when a cofactor is missing (≤60 words)",
  "links": [ { "label": "Reactome: Glycolysis", "url": "..." } ],
  "refs": [] } ], "refs": [] }
```
Steps: 5–12 key steps (not every intermediate). Every nutrient cofactor must be a nutrient id.
Good sources: Reactome, KEGG, UniProt, NCBI Bookshelf (Biochemistry, StatPearls), LPI.

## File C — `src/atlas/data/cells.json`
```json
{ "cells": [ {
  "id": "rod-photoreceptor", "name": "Rod photoreceptor", "shape": "rod",
  "bodySite": "eyes", "tissue": "Retina, outer nuclear layer",
  "zoom": { "organWiki": "Human eye", "tissueWiki": "Retina", "cellWiki": "Rod cell" },
  "skim": "≤35 words: what this cell is and what it is doing all day",
  "count": "About 92 million rods per retina (source)", "turnover": "Each rod sheds and rebuilds ~10% of its outer segment daily (source)",
  "pathways": [ { "id": "visual-cycle", "compartments": ["membrane"], "note": "≤25 words" } ],
  "nutrients": [ { "id": "vitamin-a", "role": "≤20 words" } ],
  "whenLacking": [ { "nutrient": "vitamin-a", "effect": "≤35 words", "compensation": "≤30 words" } ],
  "refs": [] } ], "refs": [] }
```
`zoom` titles must be real English Wikipedia page titles (a script fetches the images) running
organ → tissue → cell.

## File D — `src/atlas/data/questions.json`
```json
{ "questions": [ {
  "id": "takeout-per-week", "group": "everyday | gametime",
  "question": "How many times a week can I get takeout before I'm in trouble?",
  "short": "≤40 words, the honest bottom line",
  "answer": "≤130 words",
  "numbers": [ { "label": "...", "value": "...", "refs": ["..."] } ],
  "doThis": "≤40 words, a concrete rule of thumb",
  "evidence": "strong | moderate | weak | none",
  "caveats": "≤40 words",
  "nutrients": ["sodium", "fiber"],
  "refs": [] } ],
  "rotation": { "intro": "...", "weeks": [ { "week": 1, "theme": "...", "meals": [ { "dish": "...", "cuisine": "...", "keyNutrients": ["..."], "why": "≤20 words", "refs": [] } ] } ], "coverage": "≤60 words on how the rotation covers requirements and what it cannot guarantee", "refs": [] },
  "refs": [] }
```

## File E — `src/atlas/data/cases.json`
```json
{ "cases": [ {
  "id": "celiac-disease", "name": "Coeliac disease", "kind": "infection | genetic | autoimmune | chronic | treatment",
  "wiki": "Coeliac disease", "prevalence": "≤30 words, include India where known",
  "skim": "≤35 words: the one thing that changes",
  "changes": [ { "nutrient": "iron", "direction": "needs-more | needs-less | absorbs-less | loses-more | toxic-risk | no-change | depends", "mechanism": "≤35 words" } ],
  "practical": "≤50 words", "clinician": "≤30 words on what only a clinician should decide",
  "refs": [] } ], "refs": [] }
```
