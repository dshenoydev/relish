# N2 worker B log: manganese, iodine, selenium, molybdenum, chromium, fluoride, cobalt, boron, silicon, nickel, vanadium

Date: 2026-09-24. Output: `partial-b.json` (11 nutrient objects), `partial-b-species.json` (5 species).

## Sources actually opened (all cited refs come from this list)
- NIH ODS health-professional fact sheets (downloaded with curl because WebFetch got HTTP 403): Manganese (2021), Iodine (2024), Selenium (2025), Chromium (2022), Molybdenum (2021), Fluoride (2025), Boron (2022).
- LPI Micronutrient Information Center: manganese, iodine, selenium (WebFetch); chromium, molybdenum, fluoride, vitamin B12 (curl). LPI has **no** pages for boron, silicon, nickel or vanadium; the URLs return 404. The LPI minerals index lists only 14 minerals.
- IOM 2001 DRI report, chapter 13 (arsenic, boron, nickel, silicon, vanadium), read on NAP (`nap.nationalacademies.org/read/10026/chapter/15`). The NCBI Bookshelf copy (NBK222322) gave a reCAPTCHA page, so it was not used.
- ICMR-NIN 2020 Short Report (RDA/EAR tables, TUL table, trace-element summary table), read from a college-hosted PDF: `drklbcollege.ac.in/.../DOC-20220614-WA0002_-1.pdf`. `nin.res.in/RDA_short_Report_2020.html` returns 404. The official `nin.res.in/rdabook/brief_note.pdf` was also read.
- EFSA 2014 chromium opinion: the Wiley page returned 403. I read the full abstract through the Crossref API record for DOI 10.2903/j.efsa.2014.3845 and cite the DOI URL.
- NHM NPPCF page (fluorosis programme, 163 districts in 19 states/UTs, desirable limit 1.0 mg/L).
- PubMed abstracts via NCBI E-utilities efetch (cited by pubmed.ncbi.nlm.nih.gov URL): 31862262 (Chawla 2020, Punjab selenium), 28923728 (Silva Junior 2017, Brazil nuts), 18458346 (Küpper 2008, kelp iodide), 30666977 (Yadav & Pandav 2018, NIDDCP), 16572174 (Ma 2006, rice Lsi1), 32623727 (Peng 2021, tea fluoride), 39369648 (Zhao 2024, tea Mn-CDF), 26478953 (Karak 2017, tea micronutrients), 24363511 (Ge 2013, H. pylori nickel), 33096143 (Osman 2021, cobalt in B12), 11935176 (Martens 2002, microbial B12).
- UniProt REST entries (accession, name, cofactor checked): P04179, P05089, P11498, P07203, P49895, P07202, Q92911, P51687, P47989, Q06278, Q5VT66, P22033, Q99707, P07328, P69996. I confirmed the Mo-molybdopterin cofactor for SUOX, XDH, AOX1 and mARC1, the FeMo cluster for NifD, and the selenocysteine in GPX1.

## Searches run
WebSearch: ICMR-NIN 2020 RDA trace elements; IOM 2001 chapter 13 on NCBI; NPPCF fluorosis states; Punjab seleniferous soils. PubMed esearch: Punjab selenium biomarkers; rice Lsi1; tea fluoride; tea manganese; H. pylori urease nickel; India iodine programme; kelp iodide; cobalamin prokaryotes.

## Status decisions
- Chromium = `candidate`. EFSA NDA 2014 says it is not essential, found no benefit in healthy people, and set no AR, PRI or AI. The US AI (2001) is 35/25 µg (ages 19-50) and 30/20 µg (over 50). ICMR-NIN 2020 still suggests 50 µg/day. All three are stated.
- Fluoride = `beneficial` (US AI 4/3 mg, UL 10 mg). There is no ICMR-NIN 2020 value for fluoride or molybdenum in the Short Report, so the `india` key is omitted for both.
- Cobalt = `essential` only as vitamin B12, and the text says so plainly. The requirement is given as B12 (US 2.4 µg, ICMR 2.2 µg). There is no free-cobalt requirement.
- Boron, silicon, nickel, vanadium = `candidate`. IOM 2001 found beneficial roles in some species and set no EAR or AI. US ULs exist for B (20 mg), Ni (1.0 mg soluble salts) and V (1.8 mg). Silicon has no UL.

## Indian numbers: discrepancies and gaps
- **Iodine:** the Short Report RDA table and its text give 140 µg/day adults (EAR 95 µg; "133 rounded to 140"), 220 µg in pregnancy and 280 µg in lactation. The ICMR-NIN brief note (nin.res.in) comparison table lists an RDA of 150 µg with EAR 95 µg. The queen also relayed 150 µg. Both are now in `requirement.india`, and both refs are included (`icmr-2020`, `nin-brief`). **The queen should choose one.**
- ICMR-NIN 2020 values used: Mn 4 mg, Se 40 µg (called "adequate intake"), Cr 50 µg, B12 2.2 µg, iodine TUL 1,100 µg. The Short Report says copper is 1.7 mg; a secondary blog says 2 mg. Copper is not in my set.
- The ICMR PDF is a college-hosted copy of the official Short Report. The same values appear on multiple mirrors, but I could not open an nin.res.in copy of the Short Report itself. **Unverified at the official URL.**
- No IFCT 2017 numbers were fetched. Food amounts are US (ODS/LPI). South Asian flags are set only where the food itself is Indian-staple (chana, palak, brown rice, black tea, lobia, rice, iodized salt, peanuts). The amounts are still US values.
- India deficiency data: iodine (92% of Indians use iodized salt; 13.5 IQ points) from Yadav & Pandav 2018. Fluorosis: NPPCF covers 163 districts in 19 states/UTs. The state list appeared only in a search snippet and not on the fetched NHM page, so I **omitted it**. Selenium excess in Punjab is from Chawla 2020. I did not fetch or use CNNS iodine or urinary-iodine data.

## Claims considered and dropped
- "Why iodine became thyroid hormone (ancient marine iodotyrosines)": no source fetched, so `evolution` is omitted for iodine. Kelp iodide went under `concentrators`.
- I found no fetched source for any ancestry/genetic claims for these 11 elements, so `ancestry` is omitted everywhere.
- Horsetail as a silicon concentrator: not sourced. I used rice (Ma 2006) instead.
- Chromium tissue sites (muscle, liver): not sourced. The body sites are limited to blood and kidneys.
- The Brazil nut "per nut" figure (68-91 µg) is from ODS. Silva Junior's regional medians (2.07-68.15 mg/kg) are also cited.
- Iodine deficiency counts: LPI says 1.9 billion people with insufficient intake; ODS says 25 countries with about 683 million people. Both are shown as differing estimates.
- The ODS fluoride sheet gives no Daily Value for fluoride, so `labelDV` is omitted. Cobalt/B12 DV was not read, so it is also omitted.
- The LPI manganese page's last dated update is March 2010 ("Updated in March 2010"). WebFetch's summary claimed 2021, but the page HTML shows 2010, so the ref year is 2010.
- Several reaction `compartment`/`tissue` fields are general textbook placements not stated in the fetched pages: Golgi for glycosyltransferases, cytosol for XO/AOX, ER for prolyl hydroxylase, and the TrxR cytosol/mitochondria split. The queen may want to trim them.

## Serendipity
- **Kelp seeds clouds with its antioxidant.** Küpper et al. 2008 (PNAS) show kelps store iodide as an inorganic antioxidant, the first described in a living system. Under stress, the iodide reacts with ozone at the frond surface, releasing iodine that forms particles, which are precursors to cloud condensation nuclei. This is in `iodine.concentrators` and the `kelp` species entry. It suits the atlas map layer on "where nutrients concentrate and why".
- **H. pylori's nickel tightrope.** The bacterium needs nickel for urease to survive stomach acid, but free nickel is toxic. It runs a whole import, storage and chaperone chain (NixA, Hpn, UreEFGH). This is in `nickel.concentrators` and the species entry. It makes a good body-map "gut" story.
- **Tea hoards both fluoride and manganese** on acid soils (Peng 2021; Zhao 2024; Karak 2017). One Indian beverage links two elements.

## Validation
Both JSON files parse with `node JSON.parse`. A Python check found no empty strings or arrays, no banned words, no over-limit text fields, and every ref id resolves within its nutrient. All body sites are from the controlled list, and every concentrator species id is in the species file.
