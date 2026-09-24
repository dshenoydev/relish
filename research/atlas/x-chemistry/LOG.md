# Queen X (chemistry plate): LOG

Output: `src/atlas/data/pathways.json` (File B, PROTOCOL-2). 25 pathways (every shared pathway id),
171 refs in a top-level `refs` array, 5 to 10 steps each, 1 or 2 links each.
Built from `build-pathways.mjs` (session scratchpad), so the JSON is generated, not typed by hand.
`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings. A custom check also passed: every
cofactor and `nutrients` entry is one of the 78 nutrient ids, every step cofactor also appears in
the pathway's `nutrients`, cells and compartments come from the shared lists, the word limits hold
(oneLiner 20, what 70, note 25, whenBlocked 60), and no banned phrasing is present.
Shapes: `cycle` for tca-cycle, urea-cycle, visual-cycle, one-carbon-methionine and vitamin-k-cycle,
`linear` for the rest. The 163 non-LPI URLs all returned HTTP 2xx on 2026-09-24. The LPI pages
returned 200 when I fetched them earlier in the session, then hit rate limits (429).

## Method and sources (all fetched this session)
- **Reactome ContentService API** (`/data/query/R-HSA-…`): I read the pathway summaries for all 31
  Reactome pathways cited. These gave the step order, compartments and several numbers: 85% of heme
  is made in erythroid cells; 2.5 ATP per NADH and 1.5 per FADH2; about 30 tyrosines on each
  thyroglobulin monomer; about 50% of prolines 4-hydroxylated in fibrillar collagen; eicosanoid
  half-lives of seconds to minutes; lead inhibiting ALAD and ferrochelatase; NSAIDs.
- **UniProt REST** (reviewed human entries): I checked every metal or vitamin cofactor named on
  a step against the UniProt COFACTOR field or the protein's name/function. Examples: TPP and Mg at
  PDHA1, OGDH and TKT; biotin and Mn at PC; methylcobalamin and Zn at MTR; FAD at MTHFR, GSR, DLD,
  SDHA, ACADM, KMO and PPOX; FMN at DHODH and IYD; PLP at ALAS2, CBS, CTH, KYNU, DDC, PYGL and GOT2;
  Cu at DBH, LOX, MT-CO2, HEPH and CP; Fe at P4HA1, RPE65, TH, TPH2, PAH, HAAO and RRM2; heme at
  TPO, COX-1/2, catalase and the CYPs; selenocysteine at GPX1, DIO1 and DIO2; Mn at ARG1, SOD2 and
  PCK1; Zn at ALAD, SOD1, BHMT and ALPL. I also checked that warfarin inhibits VKORC1 and that NSAIDs
  and aspirin inhibit PTGS1/2.
- **PubMed E-utilities and PMC full text** for the flux numbers:
  - Adults turn over roughly their own body weight in ATP each day (Törnroth-Horsefield & Neutze
    2008, PNAS).
  - About 200 billion red cells are made each day, with 20 mL of blood, 6 g of hemoglobin and
    20 mg of iron. Absorption is 1–2 mg of iron a day against 20–25 mg recycled by macrophages
    (Muckenthaler 2017, Cell).
  - About 330 billion cells turn over each day, about 90% of them blood cells (Sender & Milo 2021).
  - Skin collagen has a half-life of about 15 years and cartilage collagen about 117 years
    (Verzijl 2000). The core of the Achilles tendon is not renewed after youth (Heinemeier 2013).
  - Human rods reduce all-trans-retinal with a rate constant of 0.24–0.55 per minute (Chen 2024).
    Dark adaptation takes tens of minutes and is limited by delivery of 11-cis-retinal
    (Lamb & Pugh 2004).
  - Gluconeogenesis supplies about 50% of glucose after an overnight fast and about 93% at
    42 hours (Landau 1996), or 64%, then 82%, then 96% (Rothman 1991).
  - Ketones become the brain's main fuel in prolonged starvation (Owen 1967).
  - The heart gets most of its energy from β-oxidation (Lopaschuk 2010).
  - Creatine: about 2 g of creatinine is lost each day, synthesis takes about 40% of labile SAM
    methyl groups, and vegetarians make virtually all of their own creatine (Brosnan 2011).
    PEMT is another major user of methyl groups (Stead 2006).
  - Glutathione is present at 1–10 mM (Lu 2013).
  - Ammonia is about 10% of renal nitrogen excretion (Weiner 2015).
  - Urea-cycle disorders occur in about 1 in 8,000 births and are treated with arginine and
    nitrogen scavengers (Häberle 2012).
  - Adult cortical bone turns over at 2–3% a year; resorption takes 2–4 weeks and formation
    4–6 months (Clarke 2008).
  - The thyroid supplies only about 20% of daily T3 (Salvatore 2022).
  - More than 90% of serotonin is made in the gut (Yano 2015).
  - G6PD deficiency affects more than 400 million people (Cappellini 2008). Fava beans and
    primaquine are triggers (Mak & Shah, StatPearls).
  - McArdle disease brings fatigue and cramps (Adeva-Andany 2016).
- **National Academies DRI reports (IOM 1997/1998/2001)** for what happens when a cofactor is
  missing:
  - Niacin: 60 mg tryptophan counts as 1 mg niacin; pellagra where maize was the staple.
  - B6: microcytic anaemia; convulsions from failing decarboxylases.
  - Folate and B12: megaloblastic change from lack of 5,10-methylene-THF; the anaemias are
    indistinguishable.
  - Biotin: raw egg white lowers carboxylase activity by day 14.
  - Vitamin K: prothrombin time lengthens.
  - Copper: anaemia from defective iron use; connective-tissue defects; ceruloplasmin as a
    ferroxidase.
  - Iodine: 65% of T4 by weight; the iodine deficiency disorders.
  - Vitamin D: UVB of 290–315 nm acts on 7-DHC; 1-hydroxylation in the kidney is regulated by PTH.
  - Magnesium: deficiency makes people resistant to vitamin D.
- **Linus Pauling Institute MIC**, fetched before the rate limit:
  - Thiamin: pyruvate and lactate build up; transketolase is the red-cell thiamin test.
  - Riboflavin: FAD at MTHFR and glutathione reductase.
  - B6: much of the body's PLP sits in muscle on glycogen phosphorylase; kynureninase is the
    most sensitive step.
  - Vitamin K: the body keeps small stores and recycles them.
  - Vitamin C: the enzymes that need it.
  - Vitamin A: night blindness is the earliest symptom.
  - Vitamin E: vitamin C regenerates it.
  - Selenium: the selenoproteins.
  - Iodine: iron deficiency lowers TPO; selenium is needed for T4-to-T3 conversion.
  - Copper: cytochrome c oxidase, LOX, DBH, SOD.
  - Magnesium: MgATP; required by ATP synthase.
  - Manganese: PC, PEPCK, MnSOD.
  - Calcium: 99% in bone.
  - Phosphorus: hydroxyapatite.

## Rejected or softened
- NCBI Bookshelf / StatPearls full text was blocked (reCAPTCHA to curl and WebFetch). I used the
  StatPearls PubMed abstracts only (G6PD, fatty acid oxidation). Where I had not read a claim, I
  cut it rather than cite the chapter.
- ODS fact sheets (Niacin, Iodine) returned 403 from Cloudflare. I used the IOM DRI reports and LPI
  instead.
- I used no urea-grams-per-day figure. The "25–30 g/day" in search snippets came only from
  education sites; I could not find it in a primary or authoritative source I could open. The flux
  line uses Weiner (ammonia is about 10% of renal nitrogen excretion) and the UCD incidence
  instead.
- Salvatore 2022's "10 nmol/kg T4" daily figure (as WebFetch paraphrased it) looked inconsistent,
  so I did not use it. Only the "20% of T3 is thyroidal" figure is kept.
- I did not use Reactome's "palmitate yields 129 ATP". It uses older accounting (3 and 2 ATP) that
  conflicts with the 2.5 and 1.5 per NADH and FADH2 given elsewhere in Reactome.
- I removed these claims because I had not verified them:
  - "rate-limiting" labels on ALAS, TH and TPH;
  - "ferroportin is the only exporter";
  - "the body makes its own CoQ";
  - methotrexate at DHFR;
  - "the liver makes ketones but cannot use them";
  - which step of creatine synthesis happens in which organ;
  - the "apical membrane" location of DUOX2;
  - "vitamin C supplies electrons" at DBH (softened to "a required cofactor").
- Category calls: I put `iron-handling` under `sensing` (the hepcidin loop), and `vitamin-k-cycle`
  and `urea-cycle` under `defence` (clotting; ammonia detoxification). The king may re-bin them.
- `bone-mineralization` has only one link (PMC Clarke 2008). Reactome has no single human
  mineralisation pathway, and I did not verify a KEGG equivalent.

## Open questions and not verified
- The `cells` assignments are standard textbook placements. Some I did not source one by one:
  neutrophil for eicosanoids, keratinocyte for vitamin D, t-cell and enterocyte for nucleotide
  synthesis, and erythroblast for glycolysis.
- A few step-level details are standard biochemistry that I did not fetch as separate sentences:
  - hexokinase needs MgATP (the LPI sentence is general);
  - complex I contains FMN (Reactome says "flavins");
  - complex III is heme plus a Rieske Fe-S centre (Reactome says "cytochromes, iron-sulphur
    centres");
  - AANAT uses acetyl-CoA and PNMT uses SAM (UniProt names only).
- No sourced whole-body flux figure exists for the pentose phosphate pathway, the vitamin K cycle
  or eicosanoids. Their `flux` lines say so honestly and give the nearest sourced number or
  qualitative rate instead.
- India lens: the creatine text says vegetarians make virtually all of their creatine (Brosnan
  2011) and describes Indians as "a large share" of vegetarians, without a number. The king could
  add an NFHS-5 vegetarian percentage if another queen has one. I found no Indian pathway-level
  data (for example G6PD prevalence by state) in time to verify.

## Serendipity
- **Tendons are time capsules.** Carbon-14 from 1950s–60s bomb tests shows that the core of the
  Achilles tendon is laid down before about age 17 and essentially never renewed (Heinemeier 2013).
  It is in the collagen `flux` line.
- **The gut, not the brain, is the serotonin factory.** More than 90% of our serotonin is made in
  the gut (Yano 2015). It is in the monoamine `flux` line.
- **Vegetarians are creatine chemists.** Creatine synthesis consumes about 40% of the body's
  SAM methyl groups, and vegetarians must make virtually all of their creatine, which ties the
  folate/B12 status common in India to methyl supply (Brosnan 2011). It is in creatine `flux` and
  `whenBlocked`.
- **Human rods are fast.** Human photoreceptors do the first steps of the visual cycle several
  times faster than other vertebrates studied (Chen 2024). It is in the visual-cycle `flux` line.
- **G6PD deficiency follows the malaria map.** Its global distribution closely matches malaria's,
  which supports the idea that it protects against malaria (Cappellini 2008; Reactome notes that
  G6PD is more extensively mutated than any other human enzyme). I noted it here but did not add it
  as a separate item. Queen G may want it as a geo `ancestry` or `zones` entry.
