# Queen MODELS — log (2026-09-27)

Output: `src/atlas/data/models.json` (PROTOCOL-4 File 6). 1 intro, 7 sections, 13 cases,
10 experiments, 45 refs. `node scripts/atlas/validate.mjs` passes with 0 errors and 0 warnings.

## The argument, in one line
Human bodies share the machinery (enzymes, vitamins, deficiency diseases that look the same in
1747 and 2023). They differ in the tuning (glucose curves, caffeine clearance, lactase, appetite).
So use the average as a map, and test the tuning on yourself with one change, a baseline week, a
change week, and nightly ratings of how you feel. Never weight.

## How it was verified
- Every PubMed paper was resolved through NCBI E-utilities (esummary for metadata and efetch for
  abstracts). Every number in the file comes from an abstract, a PMC full text, or a fetched page.
- Web pages fetched: CDC MMWR 2003 (B12 infants), WHO hypertension fact sheet (dated
  25 Sep 2025), ODS B12 fact sheet and ODS DRI definitions (curl with a browser UA, because WebFetch
  returns 403), MedlinePlus Genetics lactose page, CDC cholesterol page, PMC texts for Sugiyama 2013
  (Takaki), Morabia 2008 (Goldberger), Senn 2016, ACG 2022 (the "2–3 h before bedtime"
  recommendation, rated conditional and low evidence), and the James Lind Library (Tröhler 2003).
- Weinstein 1980 JPSP is not in PubMed. I checked the metadata on Crossref (doi
  10.1037/0022-3514.39.5.806) and took the abstract text (258 students, 42 events) from Semantic
  Scholar and ResearchGate search snippets. The APA PsycNet page would not render.
- Wikipedia titles for `wiki` were checked with the MediaWiki API. "Look AHEAD" has no page, so that
  case has no `wiki` key.

## Corrections I made to my own draft before writing
- Lind: I had listed six remedies from memory (cider, seawater, spicy paste). Only vinegar, elixir
  of vitriol and citrus were confirmed in fetched sources, so the text names only those. Tröhler
  2003 confirms that Lind did not single out citrus as the cure, and that the navy issued lemon juice
  generously only in 1795.
- Takaki: I had written "more meat, milk, barley". Sugiyama 2013 only says the menu raised the
  nitrogen-to-carbon ratio (more protein), so the text now says that.
- PREDICT: I dropped my own line "even identical twins responded differently; sleep and meal timing
  matter", because the abstract does not say it. The file now uses the abstract's figure that genetic
  variants explained 9.5% of the glucose response.
- Look AHEAD: I dropped an unsourced claim about mobility and mood benefits.
- Barbieri: I dropped the start and end weights (456 lb to 180 lb, from memory) and "Dundee",
  because the PMC copy is a scanned PDF and the abstract has neither. The paper's own reference list
  includes deaths during therapeutic fasting (Cubberley 1965, Garnett 1969), which backs the "Do not
  try this" caveat.
- Ref `expertise` lines: I removed institution names I could not see in the fetched metadata.

## Rejected or not cited
- **AHRQ "Design and Implementation of N-of-1 Trials: A User's Guide" (Kravitz & Duan, eds, 2014,
  AHRQ Pub. No. 13(14)-EHC122-EF).** The pages and the PDF returned empty or 0 bytes, including via
  the Wayback Machine. Under fetch-before-cite I left it out. In its place I cite Guyatt 1986 (the
  founding N-of-1 paper) and Kravitz 2018 (an RCT led by one of the guide's editors). Someone with a
  browser can confirm the guide and add it back.
- **Schork 2015 Nature ("Time for one-person trials").** Paywalled with an auth redirect, so the
  well-known "top ten drugs help 1 in 25 to 1 in 4" figure could not be checked. Not cited.
- **Iyengar et al. 2026, Front Nutr: a ten-year remission of type 2 diabetes in a South Asian man on
  a low-carbohydrate diet (N-of-1).** RETRACTED (notice 10.3389/fnut.2026.1985047). Do not cite.
  Consider adding it to `do-not-cite.json`.
- Schork aside, I avoided any "X% of people are non-responders" figures. Senn 2016 shows that such
  FDA-style tables rest on thin evidence.
- Wansink, Tian 2018 and Storhaug 2017 were not used. For lactase I used MedlinePlus, not Storhaug.

## Open questions for the king
- The `cases[].kind` vocabulary has no "historical trial". Lind, Takaki, Goldberger and Minnesota
  are filed as `experiment`.
- The ref `type` vocabulary has no "case-report". Stewart 1973 and Kim 2023 are typed `cohort`, and
  `expertise` says "case report". The CDC MMWR is typed `survey`. The UI's credibility tier may want
  a case-report type.
- The Minnesota details (24 weeks, about half of usual food, preoccupation with food) are backed
  by Kalm & Semba 2005 plus Wikipedia as a pointer. The primary source is Keys et al., *The Biology
  of Human Starvation* (1950). Not fetched.

## Serendipity
- **Same meal, different week (Hengist, Hall et al. 2025).** In 30 inpatients, glucose-monitor
  responses to the identical meal served a week apart agreed poorly with each other (ICC 0.17–0.28).
  The spread was as wide as for different meals. This is the strongest single piece of evidence
  for "judge over several tries", and it now anchors two rules.
- **Senn's "responders" critique (2016).** Much of what looks like individual response is
  within-person noise. This supports the atlas's core message from an unexpected direction: your
  one-off reaction is less "you" than it feels.
- **Kravitz 2018, an honest null.** App-run N-of-1 trials were feasible and liked (88% said they
  could help people like them) but did not beat usual care on pain at 6 months. It is in the file so
  the self-experiment pitch stays humble.
- **Weinstein 1987's mechanism is the "feel fine" problem.** Optimistic bias is largest for hazards
  people believe will not happen because they have not happened yet. That links the uniqueness-bias
  section to the B12 and blood-pressure examples.
- **Takaki was right for the wrong reason.** He blamed protein, and B1 was identified more than 30
  years later. This is a clean example of a diet change working before the mechanism was known. It
  fits the argument that you can test what works before you know why.
- **Hidden scurvy at normal weight.** In Yule 2021, 63% of the autistic children with deficiency
  diseases whose weight was reported were within normal weight. "Looks well-fed" is not a test.
