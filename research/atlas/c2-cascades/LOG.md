# Queen C2 — mineral cascades (File A) — log

Date: 2026-09-24. Output: `src/atlas/data/cascades-minerals.json` (21 cascades, one per id in
`nutrients-minerals.json`; 51 refs in the top-level `refs` array). `node scripts/atlas/validate.mjs`:
0 errors, 0 warnings. My own checks also passed: cell and pathway ids come from the shared
lists, word limits hold, and no banned phrases appear.

## Method
- I reused 40 refs from `nutrients-minerals.json`, with their `authors`/`expertise` unchanged, and re-read the
  sources I leaned on. I fetched the LPI pages for 15 minerals plus vitamin B12, and 14 NIH ODS fact sheets (curl with a browser UA; all 200).
  I also fetched IOM 2001 DRI chapters (nap 10026, chapters 8–15) and IOM 2005 electrolytes chapters (nap 10925, chapters 7–9).
- PubMed / Europe PMC for the mechanisms the fact sheets skip: 2,3-DPG in anaemia, T3 preference
  in iodine deficiency, the selenoprotein hierarchy, copper myelopathy, zinc pools, and fatigue in non-anaemic iron deficiency.
  NCBI Bookshelf (StatPearls) and PMC HTML returned reCAPTCHA pages, so I read full texts through the Europe PMC
  REST `fullTextXML` endpoint instead.
- New refs (11): `iom-2001-iron`, `iom-2001-zinc`, `nasem-k`, `vaucher-2012` (RCT), `jaafar-2025`,
  `king-2011`, `moreno-reyes-2025`, `kumar-2006`, `jaiser-2010`, `schweizer-2026`, `li-2025`.
  None of them is on the do-not-cite list.

## Decisions
- **Five single honest entries, with no `stages`:** chromium, boron, silicon, nickel and vanadium, as briefed. I also
  wrote sulfur and fluoride as single entries. Sulfur has no deficiency separate from protein deficiency (IOM 2005). Fluoride has
  no deficiency disease, only more caries. Both keep `stores`/`whoFirst`/`bodyCanMake`.
- **Two-stage cascades** for chloride, manganese and molybdenum, because the evidence stops there. Chloride rests on the 1979–80
  formula infants. Manganese rests on experimental depletion only. Molybdenum rests on one TPN patient.
- **Cobalt** is written as the B12 cascade in brief. The vitamins queen's B12 cascade should be
  treated as the canonical one; the UI may want to link them.
- **Cells deliberately omitted for some stages.** The shared cell list has no thick-ascending-limb,
  distal-nephron, adrenal or parathyroid cell. So I omitted `cells` where the real actor is one of those rather than
  mislabel it as `proximal-tubule-cell`: the magnesium renal stage, the sodium renin–aldosterone and sweat stages, the potassium renal stage, the
  chloride clinical stage and the molybdenum enzyme stage. I kept `proximal-tubule-cell` only where it is right: calcitriol synthesis
  (calcium) and phosphate reabsorption (phosphorus).
  **Suggestion for the king:** add `parathyroid-chief-cell`, `adrenal-cortical-cell` and `distal-tubule-cell`.
- **Pathways** are listed only where a fetched source ties the mineral to a named enzyme.
  Examples: Cu → cytochrome c oxidase, lysyl oxidase, dopamine β-hydroxylase and SOD. Mn → MnSOD, pyruvate carboxylase and arginase.
  Mg → MgATP and ATP synthase. I omitted `nucleotide-synthesis` for zinc because I found no fetched line
  that supports it.

## Derived or inferred statements (flag for the auditor)
- Iodine `stores`, "several months' supply", is my arithmetic from LPI figures, not a quoted number:
  70–80% of 15–20 mg in the thyroid, used at about 80 µg/day, gives about 130–200 days.
- Iron stage-1 timescale, "months to years; faster with heavy periods, pregnancy or growth", is a
  qualitative synthesis. No source gives a single number.
- Iron stage 3: calling 2,3-DPG "a partial offset only" rests on Jaafar 2025 (the inverse 2,3-DPG–Hb
  relation in iron-deficiency anaemia, and the right shift that eases oxygen delivery) and on a 1992 Russian abstract (Karpova). That abstract says the shift
  does not make up for missing Hb, but it is not cited because it is in Russian.
- Copper stage 2 compensation, "the block is in moving iron out of stores", paraphrases LPI:
  "impaired iron release from stores in the liver ... iron-restricted erythropoiesis".
- Phosphorus stage 2: the ODS text gives the catabolic-to-anabolic shift and the 2–5 day window. The
  "cells take up phosphate for building work" wording is my plain-language gloss of that shift.
- Selenium "brain ranks highest" comes from the Li 2025 abstract. The GPX1 "low in the hierarchy" position
  comes from LPI (deiodinases are supplied first, "at the expense of other selenoenzymes") and Schweizer 2026 (GPX1 is
  "highly responsive to selenium availability"). I read the hierarchy wording itself in Tauber 2021 but did not cite it.

## Rejected
- Bookshelf StatPearls chapters on IDA and 2,3-DPG: reCAPTCHA-blocked, so not cited.
- The EFSA chromium opinion (doi 10.2903/j.efsa.2014.3845) returned 403 to curl. I cite its conclusion through LPI
  (`lpi-cr`), which quotes it, and not the EFSA ref directly.
- Rat erythropoietin/2,3-DPG paper (Jansson 1985): an animal study, and superseded by the 2025 review.

## Open questions
- Is there a human time-course for magnesium or zinc depletion that gives stage timescales in weeks? The ones I used
  are qualitative.
- India-specific data are missing for magnesium, copper and potassium deficiency prevalence.

## Serendipity
- **"Human swayback."** Kumar (Mayo Clin Proc 2006) titled his copper myelopathy series after
  swayback, the ataxic copper-deficiency disease of lambs on copper-poor pasture. The spinal-cord damage looks
  just like B12 deficiency. The blood counts recover completely with copper, but the nerves often do not. One of the known
  causes is zinc supplements, or denture cream high in zinc (a known case series). That last point is not in the JSON because I
  did not fetch a denture-cream paper; it is a lead only.
- **Zinc as a "type 2" nutrient** (King 2011). Iron, iodine, folate and copper each have a signature
  lesion. Zinc, protein and magnesium do not: short of them, growth simply stops. This explains why zinc deficiency is
  so hard to see and to measure. It is used in the zinc cascade and could anchor a body-map note.
- **Why iodine deficiency favours T3.** T3 carries three iodine atoms, T4 four. Moreno-Reyes 2025 reports that low
  iodine favours T3 secretion, so the thyroid makes more of the active hormone per atom of iodine. Used in the iodine cascade.
