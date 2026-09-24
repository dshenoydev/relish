# N2 worker A log: Ca, P, Mg, Na, K, Cl, S, Fe, Zn, Cu (2026-09-24)

Output: `partial-a.json` (10 nutrient objects), `partial-a-species.json` (7 species:
sesame, finger-millet, curry-tree, moringa, eastern-oyster, cattle, common-bean).
Both files pass `JSON.parse`. A script checked them for banned words, word limits,
empty values, ref ids that don't resolve, and concentrator species with no species entry.
No `pubchemCid` (the queen adds these).

## How sources were fetched
- **NIH ODS fact sheets** (Ca, P, Mg, K, Fe, Zn, Cu): WebFetch got HTTP 403, so I pulled
  them with `curl` (browser user agent), stripped the HTML and read the RDA, UL and food
  tables and the named paragraphs. "Updated" dates on the pages: Ca 2026-06-22,
  P 2023-05-04, Mg 2026-01-06, K 2022-06-02, Fe 2025-09-04, Zn 2026-01-06, Cu 2022-10-18.
- **LPI MIC** pages fetched: calcium, phosphorus, magnesium, sodium (the page is titled
  "Sodium (Chloride)"), potassium, iron, zinc, copper. `/mic/minerals/chloride` returns 404,
  so chloride uses the IOM 2005 DRI chapter instead.
- **ICMR-NIN 2020**: `nin.res.in/RDA_short_Report_2020.html` returns 404.
  `nin.res.in/nutrition2020/RDA_short_report.pdf` is only a stub saying the file has moved.
  `RDA_short_Report_2024.html` is just an ordering page. Scribd is blocked.
  **Used:** `https://www.nin.res.in/rdabook/brief_note.pdf` (PDF text extracted).
  Tables 3 and 4 there give RDA and EAR for **Ca, Mg, Fe, Zn** (plus iodine and vitamins).
- **IFCT 2017** (`nin.res.in/ebooks/IFCT2017.pdf`, 12 MB, converted with pdftotext).
  Table 5 values used: ragi Ca 364, Fe 4.62, Cu 0.67, Mg 146; black gingelly Ca 1,664,
  Mg 390, Zn 8.59; white gingelly Ca 1,283; curry leaves Ca 659, Fe 8.67;
  amaranth leaves Ca 330, Fe 4.64, Mg 194; drumstick leaves Ca 314, Fe 4.56;
  Bengal gram Ca 150, Fe 6.78, Cu 0.85, Mg 160, P 267, K 935, Zn 3.37;
  black gram Fe 5.97, Cu 0.76, Mg 190, P 345, K 1,093, Zn 3.05;
  red rajmah Mg 173, P 409, K 1,324, Zn 2.69; jaggery Fe 4.63 (all mg per 100 g).
  CAVEAT: in the pdftotext layout, blank cells collapse. I only used values where the
  column could be fixed by counting cells: either every cell was filled, or the one missing
  cell had to be a column with an obviously different magnitude (e.g. Hg in µg). A human
  should spot-check against the PDF: sesame Zn and Mg, and the Mg/P/K values for the grams
  and rajma.
- **PubMed abstracts**: pubmed.ncbi.nlm.nih.gov is behind a cookie wall for WebFetch, so I
  read the abstracts through NCBI E-utilities efetch. PMIDs cited: 34049401 (CNNS iron),
  21560147 (oyster Cu/Zn), 22796883 (nutritional immunity), 17098870 (Dupont metallomes),
  37741845 (NNMS salt India), 15759281 (salt phylogeny), 31055680 (athlete iron),
  28332116 (sweat Na), 17172008 (Mg and exercise).
- Other pages fetched: PIB 04-Feb-2022 "Anaemia Mukt Bharat" (the NFHS-5 figures are
  verified: women 57.0%, children 67.1%, pregnant women 52.2%, men 25.0%). Also Lahiri 2020
  (PMC7259137), the IZiNCG CNNS zinc blog, the WHO sodium-reduction fact sheet, IOM 2005 DRI
  chapters 6 (Na/Cl) and 7 (sulfate) on nationalacademies.org, Nimni 2007 (PMC2198910), and
  Ishii and Takiyama 2000 (J-STAGE, sesame calcium).

## Could not verify (omitted or flagged)
- **ICMR-NIN 2020 values for P, Na, K, Cu and Cl were NOT verified from an NIN document.**
  A secondary blog (metabolichealthdigest.com) reports: P in a 1:1 ratio with Ca,
  Na 2,000 mg/day, K 3,510 mg/day, Cu 2 mg/day, and pregnancy/lactation values
  (Fe 27/23, Ca 1,000/1,200, Zn 14.5/14). None of these were used, and `india` is left
  out of `requirement` for P, Na, K, Cl, S and Cu. The queen should pull them from the
  full NIN RDA book if it can be obtained.
- **EFSA 2019 chloride opinion:** PMC gave a reCAPTCHA and Wiley gave 403, so it is not cited.
- **Year for the US DRI:** ODS pages name the FNB but I did not read the report years, so
  "(US RDA)" is written without a year. Years are given only where a fetched page said so:
  NASEM 2019 for Na/K via LPI, and IOM 2005 for Cl/sulfate.
- **FDA Daily Values for sodium (2,300 mg) and chloride:** not on any page I fetched, so
  omitted.
- **Sulfur foods:** no quantitative food table exists. The foods list uses Nimni's
  statement that proteins are 3–6% sulfur amino acids.
- **Sodium foods:** there are only two entries (table salt; processed food). This is
  deliberate, since sodium content is a property of preparation rather than of whole foods,
  and IFCT sodium cells were ambiguous.
- Several claims were dropped because I could not source them this session:
  - Body calcium mass (~1 kg).
  - Symptoms of iron-deficiency anaemia.
  - "No zinc reserve".
  - That ferroportin is the "only" iron exporter.
  - Salt appetite in herbivores.
  - Great Oxidation and copper (Dupont covers Fe, Zn, Mn and Co only, so copper has no
    `evolution` block).
  - Tibetan EPAS1 (not iron; left out as the brief warned).
  - Soil zinc in India, and zinc-deficiency links by state.
- Ancestry: HFE C282Y is used (ODS figures: 1 in 10 White people are carriers, 4.4 per
  1,000 are homozygous). Salt sensitivity is written as a trait, not an ancestry group,
  because LPI gives ~51% of hypertensive people, not a population split. The "thirsty
  genes" idea is marked `mixed`.
- Species `why` fields for ragi, curry tree and moringa openly say the evolutionary reason
  is not explained in the sources read. No mechanism was invented.

## Rejected
- Blog and commercial pages for ragi/sesame calcium (organicmandya, healthifyme, etc.):
  IFCT was used instead.
- metabolichealthdigest.com as a source for NIN numbers (secondary; see above).
