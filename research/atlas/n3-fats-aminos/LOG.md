# Queen N3: fatty acids and amino acids (LOG)

Date: 2026-09-24. Branch `feat/nutrient-atlas`. No workers spawned (agent pool near cap); all work done by the queen.

## Outputs
- `src/atlas/data/nutrients-fats-aminos.json`: 21 entries.
  - Fatty acids (class `fatty-acid`): linoleic-acid, omega-3-ala (status `essential`); omega-3-epa, omega-3-dha, arachidonic-acid (`conditionally-essential`).
  - Essential amino acids (class `amino-acid`, status `essential`): histidine, isoleucine, leucine, lysine, methionine, phenylalanine, threonine, tryptophan, valine.
  - Conditional (class `conditional`, status `conditionally-essential`): arginine, cysteine, glutamine, glycine, proline, tyrosine, taurine.
- `src/atlas/data/species-n3.json`: 14 species. New: flax, walnut, garden-cress, indian-mackerel, ribbonfish, pigeon-pea, wheat, sorghum. Re-declared core ids (so concentrator links resolve inside this file): indian-oil-sardine, hilsa, maize, rice, dairy-cow, domestic-cat. Each re-declared record is shorter than its `species-core.json` twin, so the loader keeps the core text and only merges nutrient ids and refs.
- Build scripts (not committed, in the session scratchpad): a ref library, three content modules and an assembler that validates word limits, banned words, empty fields, bodySites vocabulary, ref resolution and concentrator species ids. `npm run build` passes with the new files.

## How sources were fetched
- PubChem PUG REST: all 21 CIDs checked via `/compound/cid/<cid>/property/Title/JSON`. Results: LA 5280450, ALA 5280934 ("Linolenic Acid"), EPA 5282847, DHA 445580 ("Doconexent"), ARA 444899, His 6274, Ile 6306, Leu 6106, Lys 5962, Met 6137, Phe 6140, Thr 6288, Trp 6305, Val 6287, Arg 6322, Cys 5862 ("L-(+)-Cysteine"), Gln 5961, Gly 750, Pro 145742, Tyr 6057, taurine 1123.
- WHO TRS 935 (2007) PDF downloaded from the IRIS bitstream API and text-extracted. Table 23 (adult indispensable amino acid requirements, mg/kg/day and mg/g protein) is the backbone of every amino acid `requirement.adult`. Also used: the conditionally indispensable list (cysteine, tyrosine, taurine, glycine, arginine, glutamine, proline), the 24% safe-intake margin, and the note that the new lysine value makes cereal diets look limiting.
- ICMR-NIN 2020 brief note PDF: protein EAR 0.66 / RDA 0.83 g/kg/day, 1 g/kg/day for low-quality cereal diets, cereal-legume-milk 3:1:2.5, adoption of the WHO 2007 amino acid approach, n-6 6.6 g and n-3 2.2 g/day, visible fat 20-50 g/day (27 g at 2,000 kcal).
- IFCT 2017 PDF (12 MB, encrypted; extracted with `pdftotext -raw` page by page):
  - Table 12 (edible oils, % of fatty acids): mustard oil LA 15.55, ALA 11.64, erucic 51.30; safflower LA 76.58; sunflower LA 62.65; soyabean LA 54.78 / ALA 5.20; gingelly LA 41.96; ghee LA 2.00.
  - Table 7 (mg/100 g): linseed ALA 12,956 / LA 3,191; walnut LA 36,205 / ALA 8,710; garden cress ALA 7,484 / LA 2,839; niger seed (black) LA 21,871. Row sums were checked against the TPUFA column to confirm column alignment.
  - Table 8 (g per 100 g protein): first block (His, Ile, Leu, Lys, Met, Cys, Phe, Thr, Trp, Val) read for cereals, pulses, milk, paneer, linseed, groundnut, sardine.
- NIH ODS omega-3 fact sheet (updated 22 Aug 2025) fetched with curl (WebFetch returned 403). LPI pages (essential fatty acids, niacin, L-carnitine) fetched with curl.
- PubMed: E-utilities esearch/esummary/efetch; every cited PMID's abstract was read. Mohanty 2016 (39 Indian fishes) full text read on PMC for the DHA/EPA mg/100 g table. Richard 2009 and Ripps 2012 full texts read on PMC for the serotonin/kynurenine percentages and taurine synthesis route.
- UniProt REST: 25 reviewed human entries for enzyme location and tissue (FADS1, FADS2, ELOVL2, ELOVL5, PTGS1, ALOX5, SESN2, BCAT2, TPH1, TDO2, AANAT, PAH, TH, TPO, MAT1A, LOX, HDC, GCLC, CTH, CDO1, CSAD, BAAT, NOS3, ARG1, GLUL). Where UniProt gave no location or tissue, that field was left out instead of guessed.

## Key findings (with the numbers that went into the JSON)
- ALA conversion: 13C tracer work gave about 8% ALA to EPA and 0-4% to DHA in young men, 21% EPA and 9% DHA in young women (Burdge 2002 x2, via LPI). Plourde & Cunnane put it near 5% EPA and under 0.5% DHA. Brenna 2009 (ISSFAL): ALA supplements raise EPA and DPA but barely DHA.
- Pregnancy: Cochrane 2018 (70 RCTs, 19,927 women): preterm birth RR 0.89, early preterm RR 0.58, high-quality evidence; little effect on child cognition. EFSA: +100-200 mg DHA/day on top of 250 mg EPA+DHA (from the ODS and LPI summaries).
- Indian fish (ICAR, Mohanty 2016): oil sardine EPA 938 / DHA 535 mg/100 g (highest EPA+DHA, 1.47 g); hilsa DHA 935 / EPA 305; ribbonfish DHA 568; pearlspot DHA 187; skipjack tuna only 105 mg EPA.
- FADS2 rs66698963 insertion: I/I in 68% of a mostly vegetarian Pune sample versus 18% in the US; 70% in South Asians in 1000 Genomes; about 8% higher plasma ARA (Kothapalli 2016). Inuit FADS selection (Fumagalli 2015). Opposite FADS selection in European hunter-gatherers and farmers (Ye 2017).
- Lysine: WHO 30 mg/kg/day confirmed in healthy Indian men (Kurpad 2002). Intestinal parasites raise the need by about 50% in undernourished Indian men (Kurpad 2003). Indian diets draw about 60% of protein from cereals, and about a third of sedentary rural adults may miss protein requirements (Swaminathan 2012).
- Dal-roti arithmetic (IFCT vs WHO pattern): atta lysine 2.42 vs 4.5 needed; toor dal lysine 6.16 but Met+Cys 1.54 vs 2.2; atta Met+Cys 4.01.
- Leucine: Sestrin2 binds leucine with Kd about 20 micromolar, equal to the half-maximal mTORC1 activation (Wolfson 2016). PROT-AGE: 1.0-1.2 g/kg/day for over-65s. ISSN: 700-3,000 mg leucine per dose.
- Glutamine: REDOXS (1,223 ICU patients) found higher mortality with glutamine, 32.4% vs 27.2% at 28 days (P=0.05); in-hospital and 6-month mortality significantly higher.
- Threonine: the human TDH gene is an expressed pseudogene (Edgar 2002).
- Taurine: vegans had plasma 45 vs 58 micromol/L (Laidlaw 1988); no taurine found in 48 plant foods (Laidlaw 1990); cat cardiomyopathy reversible with taurine (Pion 1987).

## Rejected or downgraded
- Hilsa and sardine rows in IFCT Table 7: blank cells shift the columns in the raw text, so EPA/DHA could not be assigned with confidence. I used Mohanty 2016 instead.
- IFCT Table 8 second block (Ala, Arg, Asp, Glu, Gly, Pro, Ser, Tyr): the block for milk products had 10 value rows for 11 foods, so row assignment was ambiguous. No arginine, glycine, proline or tyrosine food amounts were entered, and those four entries have no `foods` key.
- EFSA DRV opinions (fats 2010, protein 2012): EFSA and Wiley both returned 403. EFSA fat values (LA 4% E, ALA 0.5% E, EPA+DHA 250 mg, +100-200 mg DHA in pregnancy) are cited through LPI and ODS, which quote them. No EFSA protein or amino acid values were entered.
- StatPearls pages on NCBI Bookshelf were blocked by reCAPTCHA. Thyroid hormone synthesis is cited to Citterio 2019 (Nat Rev Endocrinol) and UniProt TPO instead; bile conjugation to UniProt BAAT and Ripps 2012.
- Claims removed during self-review because no fetched source stated them: "glycine at every third collagen position"; histamine roles in stomach acid and wakefulness; carnosine made with beta-alanine; BCAAs "burned outside the liver"; oil sardine "cheapest fish"; walnut and linseed "traditional in Kashmir/North India"; the shear-stress trigger for NOS3; alcohol as a pellagra cause.
- The Hadley 2016 review on arachidonic acid is written mostly by DSM employees (a formula-oil maker). It is cited with that conflict noted in `expertise`, and formula ARA is marked `evidence: weak`, following the ODS/Cochrane view.
- Singh 2023 (taurine and ageing): cited only in `deeper`, framed as mouse and monkey data with human correlation only, and noting the authors' patent interest.
- Nothing cited appears in `research/00-king/do-not-cite.json`. No Wansink, Tian or Storhaug.

## Serendipity
- Garden cress seeds (halim/aliv) carry 7.48 g ALA per 100 g in IFCT, close to walnut (8.71 g). This cheap Indian seed is rarely mentioned in omega-3 advice. Added as species `garden-cress`.
- Jowar protein is very lopsided: leucine 12.03 and lysine 2.31 g per 100 g protein. An NIN-era paper (Belavady 1979) asked whether jowar's leucine causes pellagra; only its title was readable, so the idea is flagged as unproven.
- Humans carry a broken threonine dehydrogenase gene: it is transcribed but truncated by a stop codon.
- Reeds 2000: by metabolic logic only lysine, threonine and tryptophan are strictly indispensable, because the others can be rebuilt from their keto acids.
- Kabeya 2018: many invertebrates (cnidarians, rotifers, molluscs, annelids, arthropods) carry omega-3 desaturases, partly acquired by horizontal gene transfer. This revises the idea that "only algae make omega-3".
- Kurpad 2003: deworming lowered the lysine requirement of undernourished Indian men. This links sanitation directly to protein quality.

## Open questions and items for the king
- The Belavady 1979 jowar-leucine-pellagra paper was read by title only (no abstract indexed). Its use is limited to "was investigated"; drop it if title-only is not acceptable.
- Walnut, flax, garden-cress, pigeon-pea, wheat and sorghum `habitat` and `lat/lon` strings are descriptive placements (Kashmir, central India, Deccan, Punjab) and carry no ref. Queen S may want to replace them with native-range points.
- No Indian intake survey data (NNMB/NFHS) for omega-3 or EPA/DHA was found in the time available. The `india` requirement lines rely on ICMR-NIN 2020.
- ICMR-NIN 2020's 6.6 g n-6 and 2.2 g n-3 are given in the brief note without the energy level they assume. They are quoted as written.
