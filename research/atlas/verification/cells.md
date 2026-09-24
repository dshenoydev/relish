# Verification log: `src/atlas/data/cells.json` (second pass)

Verifier: second-pass adversarial check, 2026-09-24. Sources were read directly: PubMed abstracts (NCBI E-utilities),
PMC and Europe PMC full text, the Milo Lab GitHub `Summary.xlsx` (downloaded and parsed), and LPI Micronutrient
Information Center pages (Wayback copies, because live LPI returns a Cloudflare challenge or HTTP 429) plus NIH ODS
fact sheets. All 55 `zoom` Wikipedia titles were checked against `/api/rest_v1/page/summary/`: every one resolves as
`standard` (no redirect, no disambiguation) and has a lead image.

After editing: `JSON.parse` passes; `node scripts/atlas/validate.mjs` → errors 0, warnings 0.

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| rod count | ~92 million rods per retina, range 78–107 million, eight adult retinas (Curcio 1990) | "The average human retina contains 92 million rods (77.9–107.3 million)"; eight retinas from seven people aged 27–44 | kept |
| rod turnover | 80–90 discs a day; whole outer segment every 9–13 days (rhesus; Young 1971) | Same figures, rhesus monkey; author says "the same renewal processes occur in the human retina" by analogy | kept (already says rhesus) |
| RPE count | ~3.6 million per eye, range 2.1–4.7 million; density falls ~0.3%/yr; 53 eyes (Panda-Jonas 1996) | 3,556,290 ± 490,700 (range 2,130,500–4,653,200); density −0.3%/yr; 53 eyes | kept |
| RPE turnover | 2,000–4,000 rod discs daily per cell (rhesus; Young 1971) | "about 2000–4000 rod outer segment discs daily", rhesus | kept |
| erythroblast count | 2 × 10^11 new red cells/day, ~2.4 million/s (Dzierzak 2013) | "daily requirement of ∼2 × 10^11"; "∼2.4 × 10^6 new erythrocytes … each second" | kept |
| erythroblast turnover | 4–5 divisions; reticulocyte matures in ~1 week | "four to five rapid cell divisions"; "∼1 wk for reticulocytes to complete the maturation" | kept |
| RBC count | ~25 trillion, ~84% of human cells (Sender 2016) | 2.5·10^13; "cell count is dominated by red blood cells (84%)". GitHub data: 2.55·10^13 | kept |
| RBC turnover | ~120 days; ~2.4 million/s (Dzierzak 2013) | "average life span of 120 d"; 2.4 × 10^6/s. GitHub data: 119 ± 3 days | kept |
| hepatocyte count | ~230 billion (Sender–Milo data) | Summary.xlsx: 2.3·10^11, uncertainty ×1.47 | corrected (uncertainty added) |
| hepatocyte turnover | average hepatocyte under 3 years old (Heinke 2022) | "continuous and lifelong turnover … (average age <3 years)" | kept |
| enterocyte count | ~120 billion small-intestine epithelial cells | Summary.xlsx: 1.2·10^11 ± 2·10^10 | kept |
| enterocyte turnover | lifespan ~5 days (5.3 ± 1.7); "lining replaced roughly weekly" | Summary.xlsx: 5.3 ± 1.7 days. "Weekly" is not in the source (derived) | softened (derived clause removed) |
| parietal count | part of ~17 billion stomach lining cells | Summary.xlsx stomach epithelia: 1.7·10^10 ± 4·10^9 | kept |
| parietal turnover | parietal lineage ~90–120 days; surface mucous 5–7 days (Engevik 2020) | Engevik cites Karam & Leblond 1993 (×2) and Skog 1971: all **mouse** studies | corrected (now says mouse; human not established) |
| parietal pH | acid at pH below 2 | Engevik: "strongly acidic environment of the gastric lumen (pH <2)" | kept |
| neuron count | ~86 billion, 19% in cortex (Azevedo 2009) | 86.1 ± 8.1 billion; "only 19% of all neurons located in the cerebral cortex" | kept |
| neuron turnover | Sender–Milo put neuron turnover close to zero | Summary.xlsx: lifespan 300,000 ± 200,000 days; ~3·10^5 cells/day out of 7.7·10^10 | kept |
| oligodendrocyte count | part of ~85 billion non-neuronal brain cells; "number in white matter is set in childhood" (Yeung 2014) | Azevedo: 84.6 ± 9.8 billion non-neuronal. Yeung: number "in the corpus callosum is established in childhood" | corrected (white matter → corpus callosum) |
| oligodendrocyte turnover | ~1 in 300 replaced per year; myelin exchanged at a high rate | "annual exchange of 1/300 oligodendrocytes"; "myelin is exchanged at a high rate" | kept |
| muscle fibre count | "Roughly 200 million fibres, a loose estimate" | Summary.xlsx: 2·10^8 **± 3·10^8** (uncertainty bigger than the value) | softened (flagged as very uncertain, uncertainty stated) |
| muscle + fat mass | with fat cells ~75% of cell mass (Sender 2016) | "75% of total cell mass is composed of two cell types, fat cells … and muscle cells" | kept |
| muscle turnover | lifespan decades, ~50 years | Summary.xlsx: 18,000 ± 7,000 days (≈49 ± 19 years) | kept (uncertainty added) |
| cardiomyocyte count | ~3.2 billion | Summary.xlsx: 3.2·10^9 ± 1.4·10^8 | kept |
| cardiomyocyte turnover | ~1%/yr at 25, 0.45% at 75; fewer than half ever replaced (Bergmann 2009) | Published Science abstract: "1% … at the age of 25 to 0.45% at the age of 75. Fewer than 50%". (The PMC author manuscript says 20 / 0.3%; the published version is used.) | kept |
| cardiomyocyte pathways | FA 40–60% of mitochondrial ATP; oxphos ~95%; glycolysis ~5% (Lopaschuk 2021) | "~40–60%, is derived from the oxidation of fatty acids"; "~95% … glycolysis providing the remaining 5%" | kept |
| osteoblast count | ~21 million cortical osteons (Clarke 2008) | "estimated 21 × 10^6 cortical osteons" | kept; "each remodelling cycle leaves a new osteon" softened to "each cortical remodelling cycle" |
| skeleton remodelling | ~10% of adult skeleton per year (van Bosse 2024) | "on average 10% of the adult skeleton is remodeled annually" (Clarke gives cortical 2–3%/yr) | kept |
| osteoblast apoptosis | 50–70% die by apoptosis | "approximately 50 to 70% of osteoblasts undergo apoptosis" | kept |
| bone collagen | collagenous proteins 85–90% of bone protein | "Bone protein is composed of 85 to 90% collagenous proteins" | kept |
| osteoclast resorption | 2–4 weeks per cycle; pit pH ~4.5; cathepsin K | "approximately 2 to 4 wk"; pH "as low as 4.5"; cathepsin K secreted | kept |
| thyrocyte turnover | ~8.5 years; ~5 divisions in adult life (Coclet 1989) | "turnover time of the order of 8.5 years"; "divide about five times during adulthood" (from in-vitro labelling of slices, assumes 10 h S phase) | kept |
| beta-cell count | ~3.2 million islets in one donor pancreas | "approximated to 3,204,588 islets (~3.2 million)", single specimen | kept |
| beta-cell mass | ~50% higher with obesity (Saisho 2013) | "β-Cell mass is increased by ∼50% with obesity"; 167 autopsies | kept |
| beta-cell turnover | "after 30, labelling found almost no dividing beta cells" | "No β-cell nuclei costained in the eight patients more than 30 yr old" | corrected ("none in eight people over 30") |
| adipocyte count | ~34 billion; number set in childhood/adolescence, constant after weight loss | Summary.xlsx: 3.4·10^10 ± 5·10^9. Spalding: "stays constant in adulthood … even after marked weight loss … set during childhood and adolescence" | kept |
| adipocyte turnover | ~10% renewed each year | "Approximately 10% of fat cells are renewed annually at all adult ages and levels of BMI" | kept |
| fibroblast count | ~26 billion dermal fibroblasts, 100× fewer than older estimates (Sender 2016) | "= 2.6·10^10 cells. After this 100-fold decrease". (Sender–Milo 2021 dataset uses 3.8·10^10 ± 1.6·10^10) | kept |
| fibroblast turnover | no human lifespan in Sender–Milo | Summary.xlsx: human lifespan blank; only a rodent value (140 days) | kept |
| keratinocyte count | ~120 billion epidermal cells | Summary.xlsx: 1.2·10^11 ± 3·10^10 | kept |
| keratinocyte turnover | lifespan ~31 days; whole-epidermis turnover ~39 days (Weinstein 1984) | Summary.xlsx 31 ± 4 days; Weinstein: "mean epidermal turnover time of the entire tissue is 39 days" | kept |
| T-cell count | ~710 billion mature T cells | Summary.xlsx: 7.1·10^11 (×2.2) | kept |
| T-cell turnover | ~320 days; "some memory cells last far longer" | Summary.xlsx: 320 days (×1.35). Memory-cell clause not in any cited source | softened (memory clause removed) |
| neutrophil count | ~640 billion across marrow and blood | Summary.xlsx 6.4·10^11 ± 6·10^10; notebook counts marrow mitotic/post-mitotic, circulating and marginal pools | kept |
| neutrophil turnover | ~60 billion/day; lifespan 6–7 days; circulating half-life classically <7 h (Tak 2013) | Summary.xlsx: 6·10^10/day, 6.6 ± 0.5 days. Tak: "widely held view … circulatory half-life of <7 h" | kept |
| nephron count | ~0.9–1 million per kidney, 200,000 to >2.5 million (Bertram 2011) | "approximately 900,000 to 1 million per kidney … ~200,000 to >2.5 million" | kept |
| proximal tubule turnover | no new nephrons after ~36 weeks, "so the nephron count at birth is the lifetime set" | "no new nephrons … after approximately 36 weeks' gestation"; nephrons are **lost** with age | corrected (says nephrons are lost with age; notes cell turnover is not given) |
| proximal tubule sodium | 60–70% of filtered NaCl reabsorbed | Curthoys: "approximately 60%–70% of the water and NaCl" | kept |
| B12 stores | "1–5 mg, enough for years" (erythroblast, parietal, neuron, oligodendrocyte) | ODS B12: "body stores about 1 to 5 mg … symptoms … can take several years to appear". LPI only says ">2,500 μg". Three cells cited only LPI | kept; `ods-b12` ref added to erythroblast, neuron, oligodendrocyte; wording "several years" |
| B12 passive absorption | ~1–2% of large oral dose | LPI: "Only about 1% to 2% … absorbed passively" | kept |
| B12 neuro-only | nerve signs the only symptom in ~a quarter of cases | LPI: "only clinical symptom … in about 25% of cases" | kept |
| zinc T cells | 25 mg/day for 3 months raised helper and cytotoxic T cells in older adults | LPI: RCT in adults >65, 25 mg/day, 3 months, increased helper and cytotoxic T cells | kept |
| EFA deficiency timing (keratinocyte) | "Adipose stores delay this for weeks" | LPI: on fat-free TPN, biochemical signs "in as little as 7 to 10 days"; high insulin blocked release of stored EFA | corrected (7–10 days, insulin mechanism) |

## Non-numeric claims (all 21 cells read)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| rod glycolysis note | Photoreceptors turn most glucose to lactate with oxygen present | Hurley: retinas do this; photoreceptors are the likely site, but it is debated (§3.6) | softened |
| rod zinc effect | night blindness "listed among zinc-deficiency signs" | LPI: low zinc linked to less vitamin A released from the liver, "which may contribute to" night blindness | softened |
| rod zinc compensation | "Correcting zinc often restores… deficiencies frequently travel together" | Not in LPI | removed / replaced with "no rod-level workaround described" |
| rod DHA effect | "Low intake could thin the DHA supply" | Mechanism only; LPI says the retina conserves DHA | softened (labelled mechanism only) |
| RPE DHA role and effect | DHA "handed back to photoreceptors"; "little direct effect at usual intakes" | Not in cited sources | softened (RPE digests DHA-rich discs; no deficiency effect described) |
| RPE zinc compensation | "Adequate zinc lets stores be used; often corrected together" | Not in source | removed / replaced |
| RPE beta-oxidation, mitochondria | fatty acids from digested tips burned; respiration needed for retinal survival in animals | Hurley: lipases release fatty acids, β-oxidised (Adijanto 2014, mouse); RPE mitochondrial loss → photoreceptor degeneration | kept |
| one-carbon compartments | `cytosol` only | Folate one-carbon runs in cytosol, mitochondria and nucleus (king's instruction; `pathways.json` lists cytosol + mitochondria) | corrected in erythroblast, hepatocyte, enterocyte, oligodendrocyte, T cell |
| heme-synthesis compartments | mitochondria + cytosol | Correct | kept |
| proximal tubule gluconeogenesis | mitochondria + cytosol | Final step (glucose-6-phosphatase) is in the ER, as in the hepatocyte entry | corrected (ER added) |
| erythroblast folate compensation | "Stores buffer the shortfall" | LPI: months to show because red cells live ~4 months; stores not mentioned | corrected |
| erythroblast B6 effect | "Heme synthesis slows, producing microcytic anaemia" | LPI: "may impair … and lead to microcytic anemia" | softened |
| RBC vitamin E | haemolysis in children with severe deficiency; other antioxidants share the load | LPI: haemolysis "reported in children with severe vitamin E deficiency"; load-sharing not stated | kept effect; compensation softened |
| RBC riboflavin / selenium compensation | other enzymes "share the load" / "cover part of the gap" | Kuhn lists catalase and Prx2 but does not quantify cover | softened |
| hepatocyte choline, vitamin K, vitamin A, iron | VLDL/fatty liver/muscle damage; K reused many times; retinol normal until stores almost gone; hepcidin | LPI choline, LPI vitamin K, ODS vitamin A, LPI iron: all match | kept |
| enterocyte / keratinocyte zinc compensation | "mostly inherited"; "most deficiency is acquired" | LPI: acquired deficiency mainly from malabsorption and chronic alcohol use; AE is genetic. Neither "mostly" is stated | corrected |
| parietal calcium | "Without acid, calcium carbonate is poorly used" | LPI: carbonate taken with meals; citrate preferred with achlorhydria | softened |
| neuron thiamin | Wernicke triad; can be irreversible; thought underdiagnosed | LPI thiamin: matches | kept |
| neuron B6 | infant formula seizures; severe deficiency uncommon | LPI: matches; alcohol dependence is the main risk | kept |
| oligodendrocyte iron | iron deficiency → hypomyelination; no transferrin receptors in vivo | Todorich abstract: both statements; ferritin uptake is from lab culture work | kept; compensation marked as lab evidence |
| oligodendrocyte copper | "Myelin maintenance falters" | LPI: copper enzyme needed for myelin phospholipids; neurological effects | softened |
| cardiomyocyte thiamin compensation | heart speeds up and enlarges "which buys time" | LPI lists fast heart rate and enlargement as **symptoms** of wet beriberi | corrected |
| cardiomyocyte selenium | Keshan, TPN cardiomyopathy, TPN now includes selenium | LPI selenium: matches | kept |
| cardiomyocyte magnesium effect | written as a role, not an effect | LPI: Mg needed for K/Ca transport and normal heart rhythm | softened (labelled mechanism only) |
| osteoclast magnesium | "lowers blood calcium even though PTH rises" | LPI: as depletion progresses "PTH secretion diminishes"; hypocalcaemia with **low** PTH and PTH resistance | corrected |
| osteoblast copper | "Bone and connective tissue abnormalities" | LPI: osteoporosis and bone abnormalities in copper-deficient infants and young children | corrected (specific) |
| thyrocyte selenium compensation | "supplied first to the deiodinases, at the expense of other selenoenzymes" | Not in LPI; LPI says a healthy thyroid is "usually protected from variations in selenium supply" | corrected |
| thyrocyte iodine / iron | goitre an attempt to trap iodine; severe IDA lowers TPO and alters TSH response | ODS iodine and LPI iron: match | kept |
| beta-cell zinc / magnesium | zinc in insulin synthesis and storage; diabetes link unsettled; Mg may improve insulin sensitivity | LPI zinc and magnesium: match | kept |
| beta-cell thiamin | "evidence is limited" for supplements | LPI: low plasma thiamin in diabetes; correction "may reduce" vascular complications | corrected |
| adipocyte vitamin D | "blood vitamin D lower for the same dose; lower levels in supplement trials" | LPI: sequestered in body fat, "less bioavailable to people with higher body fat mass"; trial claim not found | softened |
| T-cell vitamin A role | RA steers naive T cells "toward effector types" | LPI: RA from APCs required for naive CD4 T cells to become **regulatory** T cells | corrected |
| T-cell / neutrophil vitamin C | "supports" lymphocyte and neutrophil function; deficiency weakens neutrophils | LPI: shown in vitro; human studies conflicting | softened (lab studies) |
| neutrophil metabolism | glucose → lactate, low mitochondrial glucose oxidation, PPP NADPH for NOX | Curi 2020 abstract: matches | kept |
| folate "stores buffer the shortfall for months" (enterocyte, T cell, neutrophil) | Stores not described in LPI folate | removed / replaced with "no cell-level workaround described" |
| proximal tubule vitamin D / phosphorus compensation | regulated by PTH, Ca, P; "adjusted by hormones" | LPI vit D: regulated by P, Ca, PTH, FGF-23. LPI phosphorus: renal reabsorption rises when intake falls | corrected (wording matches sources) |
| pellagra, follicular hyperkeratosis, scurvy, EFA rash, K+ paralysis/arrhythmia, Mg tetany, vitamin D rickets/osteomalacia/muscle weakness, Mn prolidase/arginase/PEPCK, Cu ferroxidase/LOX/DBH, B6 glycogen phosphorylase, Mg–ATP | as written | LPI pages: all match | kept |

## Refs
- `vanbosse-2024`: authors "van Bosse HJP, et al." → single author "van Bosse HJP" (corrected). Title and journal match.
- All other refs: titles match the pages; URLs resolve; none on `research/00-king/do-not-cite.json`.
- `ods-b12` added to erythroblast, neuron, oligodendrocyte; `ods-vita` added to keratinocyte and T cell (they carry ODS-only claims).
- Note: `adipocyte` has no `bodySite` (there is no adipose site in the validator's list). This was left as it is.

## Summary
Checked 89 rows (52 numeric, 37 non-numeric; several rows group more than one statement): kept 55, corrected 17, softened 14, removed 3. 65 field edits were made to `cells.json`.
