# Queen N1 — vitamins + choline: research log

Date: 2026-09-24. Branch `feat/nutrient-atlas`. Protocol: `research/atlas/PROTOCOL.md` (including the
2026-09-24 credibility amendment: every ref carries `authors` and `expertise`).

## Outputs
- `src/atlas/data/nutrients-vitamins.json`: 15 nutrient objects (vitamin-a, vitamin-d, vitamin-e,
  vitamin-k1, vitamin-k2, vitamin-c, thiamin, riboflavin, niacin, pantothenic-acid, vitamin-b6, biotin,
  folate, vitamin-b12, choline). 3–5 reactions, 6 foods, 3–9 conditional needs and 2–3 `deeper`
  sections each; 96 distinct refs across the file.
- `src/atlas/data/species-n1.json`: 17 species referenced in `concentrators`.
- Builder and validator: scratchpad `n1/build.py`, `refs.py`, `content_fat.py`, `content_b.py`. They are
  not in the repo; the validator checks word limits, banned words, empty fields, vocabularies, species ids
  and that every ref id resolves. Final run: OK. Both files parse with `node -e JSON.parse(...)`.

## How the work was done
- **Workers were not spawned.** Machine CPU read 77–100% (other agents: Zed, Devin, claude), which breaks
  Amit's rule of keeping 10% headroom, so the queen did all 15 entries herself, one after another.
- **US values** come from the 14 NIH ODS health-professional fact sheets, downloaded in full (the update
  date of each is in its ref). **Mechanisms** come from the Linus Pauling Institute MIC pages (year last
  reviewed is in each ref) plus UniProtKB entries for enzyme subcellular location and tissue expression
  (32 accessions, fetched through the UniProt REST API).
- **India RDA/EAR/TUL**: ICMR-NIN 2020 short report (full text, including the TUL table and the text on
  vitamins E and K, B5 and biotin) and the official NIN brief note (a table comparing 2010, 2020 and IOM
  values). The short report PDF was read from an Indian college's mirror because
  `nin.res.in/RDA_short_Report_2020.html` returned 404; the brief note is on nin.res.in.
  - Sedentary adult values are used where the report gives them (thiamin 1.4, riboflavin 2.0/1.9,
    niacin 14/11, B6 1.9). The brief-note table gives moderate-activity values (thiamin 1.8/1.7, B6 2.4/1.9);
    these are shown as the moderately active figures.
- **Indian food values**: IFCT 2017 (official PDF, 12.4 MB, downloaded). The PDF's text layer misaligns
  rows, so values were read from the machine-readable `@ifct2017/compositions` npm dataset (a transcription
  of IFCT 2017, stored in g/100 g) and spot-checked against the PDF: moringa beta-carotene 17,542 µg and
  K1 479 µg, the liver retinol ranking, and hilsa's water-soluble row.
- **India deficiency data**: CNNS 2016–18 national report (full PDF, sections 7.1, 7.2 and 7.4 read),
  plus the CNNS secondary analyses by Shalini 2023 (B12/folate state ranges) and Sahota 2025 (retinol by
  month).
- Every PubMed paper was checked with esummary (title, authors, year) and its abstract was read with
  efetch. Full texts were read via PMC for Drouin 2011, Smirnoff 2018, Jablonski 2010, Watanabe 2018,
  Fang 2017, Liao 2021, Jäpelt 2013, Cardwell 2018, Raichle 2002 and the three CNNS papers.
- Every PubChem CID was verified at `/rest/pug/compound/cid/<cid>/property/Title/JSON`: 445354 Retinol,
  5280795 Vitamin D3, 14985 alpha-Tocopherol, 5284607 Phylloquinone, 5287554 Menaquinone 7,
  54670067 L-Ascorbic Acid, 1130 Thiamine, 493570 Riboflavin, 938 Nicotinic Acid, 6613 Pantothenic Acid,
  1054 Pyridoxine, 171548 Biotin, 135398658 Folic Acid, 166596686 Cyanocobalamin, 305 Choline.
  (CID 5311498, often quoted for cyanocobalamin, now resolves to a DTXSID record, so it was rejected.)
- The do-not-cite list was checked. No Wansink, Tian or Storhaug work is cited.

## Judgement calls
- **Vitamin D** has `status: "conditionally-essential"`: skin makes it, and the US RDA assumes minimal
  sun. The subclass is "fat-soluble vitamin (prohormone)".
- **Vitamin K2** is `essential` because it counts toward the vitamin K requirement, but the entry says
  plainly that there is no separate K2 requirement. Its requirement strings say "counted within vitamin K".
- **Choline** is `class: "other-essential"`, not "vitamin". No ICMR-NIN 2020 choline value was found, so
  `requirement.india` is left out (not left empty).
- **Mental work**: thiamin, niacin, B12 and choline each have a condition with `evidence: "none"`, backed
  by Raichle & Gusnard 2002 (the brain uses about 20% of resting energy, and task-evoked changes are 5% or
  less). No study shows thinking raises vitamin needs. The absence is stated honestly and not cited as a
  finding.
- **High altitude**: no fetched source supported an altitude-specific vitamin need, so it is left out.
  Vitamin D uses **latitude** (above about 46°, from Jablonski) instead.
- **Supplement advice**: Relish is supplement-free, so `practical` lines point to foods, testing and
  doctors. The exceptions are standard public-health guidance, stated as such (CDC folic acid before
  pregnancy, vitamin K at birth, vitamin D drops for breastfed infants).
- **southAsian flag**: `true` for foods from IFCT or dishes common in South Asia (milk, curd and egg are
  included even when the number comes from ODS). `false` for natto, clams, collards, pork, beef liver and
  similar.

## Rejected or not used
- IFCT npm dataset **B6 and biotin values for fish** (e.g. rohu B6 240 mg/100 g, hilsa biotin 2,875 µg):
  clearly unit-garbled, and the PDF row for hilsa shows 0.14 mg B6. Not used.
- IFCT **paneer biotin 21 µg/100 g** and **goat liver biotin 178 µg/100 g**: implausible compared with
  ODS, and alignment could not be confirmed. Not used; ODS beef liver used instead.
- **Rodahl & Moore 1943** (polar bear liver vitamin A): the PMC scan has no text layer, so its numbers
  could not be read. Replaced by Senoo 2012 (Arctic top predators store 10–20× more liver vitamin A).
- **Shiitake B12 (5.6 µg/100 g, Watanabe)**: dried product and variable, so it is not listed as a food.
- **Wikipedia** is used only for species native range, habitat and image titles (type `encyclopedia`),
  never for a numeric nutrient claim. Summaries for Cattle, Maize, Pyropia and Atlantic cod could not be
  fetched (rate limited), so those species have no `habitat` key and no wiki ref. Their `wiki` titles are
  the standard page names.
- **Species lat/lon** for sunflower (38, −98), almond (35, 55), maize (18.9, −99.2), cattle (37, 39),
  cod (64, −20), nori (35, 135) and natto bacterium (36, 140) are representative points from general
  knowledge. No fetched ref backs them.

## Open questions / flags for the king
1. **IFCT egg menaquinone values** (duck egg 117 µg/100 g, country-hen egg 60 µg/100 g) are much higher
   than the USDA MK-4 figures in ODS (about 4 µg per egg). They are reported as IFCT gives them, but the
   king may want to drop them if a reviewer disagrees.
2. **Hilsa vitamin D3 4.96 µg/100 g** (IFCT) is low compared with Western fatty-fish values. It is kept
   because it is India's own analysed number.
3. **Species overlap**: 12 of the 17 species ids (amla, guava, moringa, polar-bear, atlantic-cod, shiitake,
   spinach, pseudomonas-denitrificans, nori, rice, maize, chickpea) also appear in `species-core.json`,
   and moringa, cattle and rice in `species-n2.json`. The Latin names match. Merge by id and keep one
   object per species.
4. Vitamin C "global" deficiency figures (UK and North American low-income groups, about 1 in 5 men and
   1 in 9 women) are quoted from the Ravindran 2011 introduction, not from a primary survey.
5. CNNS vitamin D: 68% of Sikh adolescents deficient. The survey gives no cause, and the atlas speculates
   none.

## Serendipity
- **Mango season and vitamin A** (Sahota 2025, CNNS): deficiency in Indian adolescents was 28% in May and
  3% in August, tracking the mango season. Used in vitamin A `deeper`; it would suit a geo `seasons` entry
  (queen G).
- **Parboiled rice keeps thiamin**: IFCT 2017 gives 0.17 mg/100 g for parboiled milled rice against
  0.05 mg for raw milled rice. Used in thiamin `deeper`.
- **The jowar–leucine–B6 pellagra chain** (Belavady & Gopalan 1965; Krishnaswamy 1976; Sashidhar 1991):
  an Indian research story across three decades. Used in niacin `ancestry`/`deeper` and B6 `deeper`; it
  would suit a geo `civilizations` entry (Deccan).
- **Arctic top predators store 10–20× more liver vitamin A** in hepatic stellate cells, with no toxicity
  (Senoo 2012). Used in vitamin A concentrators and the polar-bear species entry.
- **Biotin can fake lab results**: a single 10 mg dose interferes with thyroid and troponin assays, and the
  FDA reported a death. Used in biotin excess/deeper; it would suit the "labels vs needs" side study (queen B).
- **Sun-dried mushrooms as a vitamin D source**: 15–120 min of midday sun usually gives >10 µg D2/100 g
  (Cardwell 2018).
- **Vitamin B6 UL gap**: the US UL for B6 is 100 mg and EFSA's 2023 UL is 12 mg, an eightfold difference.
  Used in B6 `deeper`.
