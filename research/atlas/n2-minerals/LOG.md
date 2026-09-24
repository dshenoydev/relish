# Queen N2: minerals and trace elements, log

Date: 2026-09-24. Branch `feat/nutrient-atlas`. Protocol: `research/atlas/PROTOCOL.md`.

## Outputs
- `src/atlas/data/nutrients-minerals.json`: 21 nutrient objects, 104 refs.
- `src/atlas/data/species-n2.json`: 12 concentrator species (sesame, finger-millet, curry-tree,
  moringa, eastern-oyster, cattle, common-bean, tea-plant, brazil-nut, kelp, rice,
  helicobacter-pylori).
- Worker material: `partial-a*.{json,md}` (worker A: Ca, P, Mg, Na, K, Cl, S, Fe, Zn, Cu),
  `partial-b*.{json,md}` (worker B: Mn, I, Se, Mo, Cr, F, Co, B, Si, Ni, V), `WORKER-BRIEF.md`.
  The per-source search trail is in `partial-a-log.md` and `partial-b-log.md`.

## Hierarchy and machine state
- Two workers (the cap). CPU was at 82–97% when they were spawned because other queens were
  running. The workers are network-bound agents, so I went ahead and logged it here.
- The shared scratchpad is used by several queens. My scripts are in `scratchpad/n2q/`. At one
  point I briefly moved queen G's `merge.js` by mistake and restored it within seconds. Its
  contents were not changed.

## Status decisions
- The seven macrominerals are `class: mineral`. The other fourteen are `trace-element`.
- Chromium is `candidate`: EFSA NDA 2014 found no requirement, the US AI is 35/25 µg, and
  ICMR-NIN 2020 suggests 50 µg. All three are stated.
- Fluoride is `beneficial`. Cobalt is `essential` only as vitamin B12, with its requirement
  expressed as B12. Boron, silicon, nickel and vanadium are `candidate`, with US ULs for B, Ni
  and V. Sulfur is `essential`, delivered as methionine and cysteine, and has no RDA.
- Boron has no `reactions` entry because no human biochemical role is established. This is
  allowed under the protocol.

## Queen corrections applied during the merge
- **ICMR-NIN 2020.** `nin.res.in/RDA_short_Report_2020.html` returns 404. I read the official
  brief note (`nin.res.in/rdabook/brief_note.pdf`) and a college-hosted copy of the Short
  Report (`drklbcollege.ac.in/...DOC-20220614-WA0002_-1.pdf`). The brief note's comparison
  tables do not survive pdftotext cleanly. The Short Report text and tables agree with each
  other, so I used them to settle two points:
  - Iodine: 140 µg/day adults. The report computes 133 µg and rounds it to 140; the EAR is
    95 µg. Worker B had also listed 150 µg, which came from my misreading of the brief note's
    scrambled table (I relayed it to B). I removed the 150 µg value.
  - Zinc: women 13.2 mg/day, per the Short Report. The brief note prints 13.0, and both are
    mentioned.
  - I added India values that worker A had left out: phosphorus 1,000 mg, sodium 2,000 mg
    (5 g salt, Na:K molar ratio 1:1), potassium 3,500 mg and copper 1.7 mg. All come from the
    Short Report's "trace elements in adults" table.
  - ICMR gives no values for chloride, sulfur, fluoride or molybdenum, so those have no `india`
    key.
- **FDA Daily Value** for sodium and chloride is 2,300 mg each. I fetched it from the FDA
  "Daily Value on the Nutrition and Supplement Facts Labels" page.
- **PubChem CIDs** were resolved by name and verified at `/cid/<cid>/property/Title`. Chloride
  (312) and fluoride (28179) are the ions. Iodine uses 807 (I2, titled "Iodine"); iodide ion
  is 30165 if the UI prefers the dietary form.
- **Ref credibility fields** (king update): worker B wrote `authors` and `expertise` itself.
  I added them to worker A's refs: PubMed and PMC author lists come from NCBI E-utilities
  esummary, and issuing bodies (NIH ODS, LPI, ICMR-NIN, IOM, WHO, FDA, IZiNCG) are named for
  guidelines and fact sheets.

## Validation (node)
The merge script checks all of the following: required keys, `element`, `pubchemCid`, a
`requirement` on every essential, controlled `bodySites`, unique ref ids per nutrient, no
dangling ref ids, that every concentrator species exists, no empty strings or arrays, no
placeholders, the banned-word list, word limits (oneLiner 18, why 60, text 90, deeper 150),
and `authors`/`expertise` on every ref. The only result is "boron no reactions", which is
intended.

## Unverified or weak; the king may drop these
- The ICMR Short Report values rest on a college-hosted mirror, not on nin.res.in: P, Na, K,
  Cu, Mn 4 mg, Se 40 µg, Cr 50 µg, iodine 140 µg and TUL 1,100 µg, and zinc for women 13.2.
  The values for Ca, Mg, Fe and Zn also appear in the official brief note.
- IFCT 2017 amounts were taken from pdftotext output, where blank cells can collapse. Spot-check
  sesame Zn (8.6 mg) and Mg (390 mg), and the Mg/P/K values for chana, urad and rajma. The
  magnitudes are close to USDA values.
- Trace-element foods use US ODS/LPI amounts; no IFCT numbers were fetched for them.
- Some reaction `compartment` values (Golgi, cytosol, ER) are standard textbook placements that
  the fetched pages do not state. Worker B's log lists them.
- The chloride EFSA opinion could not be opened, so chloride rests on IOM 2005 alone. The
  NPPCF list of fluorosis states was seen only in a search snippet and is left out. Copper has
  no `evolution` key, and iodine has no `evolution` or `ancestry` key.

## Serendipity
- **Kelp iodide as an atmospheric antioxidant.** Küpper et al. 2008 (PNAS): kelp stores iodide
  and releases it against ozone, and the iodine particles that form help seed coastal clouds.
  This is in `iodine.concentrators` and on `kelp`. It is a candidate for the map layer.
- **H. pylori's nickel chain.** The bacterium needs nickel for urease to survive stomach acid,
  and it runs import, storage and chaperone steps to keep free nickel from poisoning it. This is
  in `nickel.concentrators`. It fits the body map "gut" story.
- **Tea hoards fluoride and manganese** on acid soils, so one everyday Indian drink carries both
  elements. This is in `tea-plant`.
