# Queen CELL — cell atlas log (File C, `src/atlas/data/cells.json`)

Date: 2026-09-24. Binding contract: `research/atlas/PROTOCOL.md` + `PROTOCOL-2.md` (File C).
Output: 21 cells (all shared cell ids), 60 refs, top-level `refs` array; `node scripts/atlas/validate.mjs`
→ 0 errors, 0 warnings.

## What each cell carries
`shape` (shared list), `bodySite`, `tissue`, `zoom` (organ → tissue → cell Wikipedia titles), `skim`,
sourced `count` and `turnover`, 3–7 `pathways` with compartments and a note, 4–7 `nutrients` with roles,
3–5 `whenLacking` entries (effect + how the cell or body copes), per-cell `refs` ids.

Shapes: rod (rod photoreceptor), rbc (red blood cell; pathways limited to membrane/cytosol so the
diagram shows no organelles), neuron (neuron, oligodendrocyte), muscle (skeletal fibre, cardiomyocyte),
epithelial (RPE, enterocyte, parietal, thyrocyte, keratinocyte, proximal tubule), bone (osteoblast,
osteoclast), fat (adipocyte), generic (erythroblast, hepatocyte, beta cell, fibroblast, T cell, neutrophil).

## How sources were found and checked
- **Wikipedia zoom titles**: every title checked against `https://en.wikipedia.org/api/rest_v1/page/summary/<Title>`
  (status 200, `type: standard`, thumbnail present). Redirects replaced with canonical titles:
  "Liver lobule" → `Lobules of liver`, "Myocyte"/"Cardiomyocyte" → `Muscle cell` / `Cardiac muscle`,
  "Erythroblast" → `Nucleated red blood cell`, "Trabecular bone" → `Trabecula` (not used),
  "Islet of Langerhans" → `Pancreatic islets`. `Skeletal muscle fiber` does not exist (404).
  The REST API rate-limits (429) bursts; a 2.5 s delay fixed it.
- **Counts and lifespans**: Sender, Fuchs & Milo 2016 (PLoS Biol, full text read) for red-cell and
  dermal-fibroblast numbers; Sender & Milo 2021 (Nature Medicine, abstract read, paywalled) plus its
  public data file `Summary.xlsx` in github.com/milo-lab/cellular_turnover (downloaded and parsed) for
  hepatocyte, enterocyte, epidermal, T-cell, neutrophil, adipocyte, myocyte and cardiomyocyte numbers and
  lifespans. Cell-specific primary papers (abstracts via NCBI E-utilities, or PMC full text) for the rest:
  Curcio 1990 (92 million rods), Young 1971 (80–90 discs/day; 2,000–4,000 discs eaten per RPE cell daily,
  rhesus), Panda-Jonas 1996 (3.56 million RPE cells), Dzierzak 2013 (2.4 million red cells per second,
  120-day lifespan, 4–5 divisions pro-erythroblast → reticulocyte), Heinke 2022 (hepatocytes average
  <3 years old), Engevik 2020 (parietal lineage lives 90–120 days), Azevedo 2009 (86 billion neurons),
  Yeung 2014 (1/300 oligodendrocytes renewed per year), Bergmann 2009 (cardiomyocytes 1%/yr at 25,
  0.45% at 75), Clarke 2008 and van Bosse 2024 (10% of adult skeleton remodelled per year; resorption
  2–4 weeks; 50–70% of osteoblasts die after formation), Coclet 1989 (thyroid cell turnover ~8.5 years,
  ~5 divisions in adult life), Perl 2010 (beta-cell renewal limited to first ~30 years),
  Ionescu-Tirgoviste 2015 (3.2 million islets, one donor), Spalding 2008 (10% of fat cells renewed
  yearly, number fixed in adulthood), Weinstein 1984 (epidermal turnover 39 days), Tak 2013 (neutrophil
  half-life), Bertram 2011 (0.9–1 million nephrons per kidney, none formed after 36 weeks' gestation).
- **Mechanisms**: Hurley 2021 (retinal aerobic glycolysis; RPE fatty-acid oxidation of digested outer
  segments), Kuhn 2017 (red cells lack mitochondria; pentose phosphate pathway is their NADPH source),
  Lopaschuk 2021 (oxidative phosphorylation ~95% of cardiac ATP; fatty acids 40–60% of mitochondrial ATP),
  Curthoys & Moe 2014 (proximal tubule reabsorbs 60–70% of NaCl; gluconeogenesis; 1,25-D synthesis),
  Curi 2020 (neutrophils run on glycolysis + PPP for NADPH oxidase), Pearce 2013 (activated T cells switch
  to aerobic glycolysis), Rorsman & Ashcroft 2018 (glucose metabolism → electrical activity → Ca2+ →
  insulin exocytosis), Todorich 2011 (oligodendrocytes take iron from H-ferritin; iron deficiency causes
  hypomyelination).
- **Nutrient roles and deficiency effects**: Linus Pauling Institute MIC pages (25 fetched with a browser
  UA) and NIH ODS fact sheets (B12, iron, iodine, vitamin A). Each `whenLacking` sentence was checked by
  grepping the fetched page text for the specific claim before it was kept.

## What was rejected or rewritten
- NCBI Bookshelf / StatPearls and statpearls.com are blocked from this machine (reCAPTCHA / 403 for both
  curl and WebFetch). StatPearls chapters were only used where the PubMed abstract said enough; in practice
  none of them made it into the file. PMC reviews replaced them.
- Several compensation lines drafted from memory could not be found in a fetched source and were rewritten
  to what the source does say: "thiamin stores are small, symptoms within weeks", "vitamin C stores last
  weeks to months", "correcting iron improves response to iodine", "copper deficiency reverses with
  repletion", "B12 nerve damage may not reverse", "folate deficiency kills megaloblasts in the marrow",
  "riboflavin EGRAC is the standard test", "ferritin empties first", "the heme pathway's first step needs
  B6" (LPI says only that PLP is a heme-synthesis coenzyme), "potassium channels couple ATP to insulin
  release" (replaced by the Rorsman calcium-exocytosis statement).
- The owner's "~2 million red cells per second" became 2.4 million per second (Dzierzak 2013); the
  Sender–Milo data give 2.14 × 10^11/day ≈ 2.5 million per second, consistent.
- Enterocyte oxidative-phosphorylation note (sodium pumps) dropped: no fetched source.

## Honest gaps (flag to the king)
- **Thyrocyte count**: no human census found; the field says so.
- **Parietal-cell count**: no parietal-only census; given as part of ~17 billion stomach-lining cells.
  The 90–120-day lifespan in Engevik 2020 draws mainly on rodent lineage-tracing.
- **Osteoblast/osteoclast counts**: no census; fields describe osteon numbers and remodelling rate instead.
- **Fibroblast lifespan**: not measured in humans; field says so.
- **Rod and RPE renewal rates** are from rhesus monkeys (Young 1971), stated in the field.
- **Skeletal-muscle fibre number** (~200 million) is a loose estimate with wide uncertainty in the
  Sender–Milo data; wording says "loose estimate".
- **Adipocyte** has no `bodySite`: the controlled list has no adipose/fat site, so the key is omitted.
- **T-cell folate entry** is mechanism-level reasoning (folate is required for DNA synthesis; activated T
  cells divide fast), not a measured human outcome.
- Pathway notes that restate textbook biochemistry (glucose as the brain's main fuel, NADPH for fatty
  acid synthesis in adipocytes) lean on the shared `pathways.json` rather than a cell-specific source.

## Serendipity
- **Red blood cells are 84% of all human cells by number** but each lives only ~120 days, so the marrow
  turns out about 2.4 million a second. Fat and muscle cells, a fraction of a percent of cell count, make
  up ~75% of cell mass (Sender 2016). Used in the red-cell and muscle entries.
- **The retina runs a Warburg effect.** Photoreceptors turn glucose into lactate even with oxygen present,
  the same trick tumours use (Hurley 2021); the RPE then burns the fat from the disc tips it eats.
- **Fat-cell number is fixed in adulthood, even after marked weight loss**, yet about 10% of fat cells are
  replaced every year (Spalding 2008), a useful counter to "you can burn fat cells away".
- **Thyroid cells divide only about five times across adult life** (Coclet 1989), and **nephron number is
  fixed before birth** (Bertram 2011); both belong in any "cells you keep" story.
- **Oligodendrocytes lack transferrin receptors in the body** and feed on H-ferritin instead (Todorich 2011).
- **Neutrophils hoard vitamin C** to protect themselves from their own oxidant burst (LPI Vitamin C).

## Tools used
Node 24 (fetch), curl with a browser user agent, NCBI E-utilities (esearch/esummary/efetch), the
Wikipedia REST summary API, openpyxl to read the Milo-lab data file. Builder script kept in the
session scratchpad (not in the repo); the JSON is the deliverable.
