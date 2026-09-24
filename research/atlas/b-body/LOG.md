# Queen B — body map, archetypes, the path a nutrient takes, labels and shelf losses

Output: `src/atlas/data/body-b.json`. Queen B built it on 2026-09-24 from two worker partials, and Queen B wrote the sites and the path steps. The merge and validation script lives in the session scratchpad (`build-body.js`, `cred.js`), not in the repo.

## What is in the file
- `sites`: all 20 protocol body sites. Each text is 60 words or fewer, with 4 to 7 nutrients per site and one line on each nutrient's role. Site-level `refs` are the union of the nutrient refs, plus raichle-2002 (brain), wiki-portal (liver) and lpi-potassium (heart).
- `archetypes`: 12 archetypes with 39 needs (worker B2, merged with light edits).
- `journey`: 9 steps. Mouth and stomach, duodenum, jejunum and ileum, colon, portal vein and lymph, liver, blood carriers, target tissues, kidneys.
- `labels`: 21 rows comparing the US RDA, the FDA DV (2016 rule) and ICMR-NIN 2020, plus 10 accuracy findings and 12 shelf-loss items (worker B1).
- `refs`: 79 refs, only those actually used. Each one now carries `authors` and `expertise` (king update, 2026-09-24).
- Not written, because other queens own them: `nextProtein` and `thoughtExperiments`.

## How sources were read
- NIH ODS fact sheets return 403 to WebFetch. I downloaded them with curl using a browser user agent, stripped the HTML, and grepped the text. Every site role was matched to a sentence on the page. Update years come from the "Updated:" line on each page.
- For LPI Micronutrient Information Center pages (curl, same method), the year is the latest "Reviewed in" date, or "Last updated" where the page shows one.
- NCBI Bookshelf (StatPearls) sits behind a reCAPTCHA and statpearls.com returned 403. So the portal-vein and lacteal routes rest on Wikipedia (`Hepatic portal system`, `Lacteal`). These are qualitative anatomy only, with no numbers taken from them. They are typed `encyclopedia` so the UI shows them as pointers.
- Iron uptake in the duodenum (Dcytb reduces Fe3+ using ascorbate, then DMT1 carries it in) comes from Ganasen et al. 2018, Communications Biology (open access), read via curl.
- Leucine and mTORC1 come from Drummond et al. 2009, J Appl Physiol, confirmed through the Europe PMC API (abstract). The journal site returned 403.
- Author lists and affiliations for the worker refs were checked against PubMed efetch XML and Crossref. Several guessed co-authors and affiliations in my first draft were wrong: Nisar's third author is Ganie MA, and Sonkar's fourth is Venkatesh Murthy K. I also removed unverified affiliations for LeBlanc, Jumpertz and Baker, and removed a wrong n for Refsum.
- Do-not-cite list checked: no Wansink, Tian 2018 or Storhaug 2017 material. Worker B2 rejected Jongkees 2017 (Cortex) because it is retracted.

## Removed or softened in my own drafts (no fetched source)
- Heart "about 100,000 beats a day", gut "six metres", red cells "25 trillion, living four months", skin "two square metres", muscle "largest tissue", enamel "never rebuilt", kidneys "filter the whole blood volume many times a day". I rewrote each as imagery with no number.
- Portal-vein share of liver blood flow (~75%): the only source I had was Wikipedia, so I left the number out.
- B12 storage in the liver: neither ODS nor LPI text gave a figure I could quote, so the liver site uses A, D, iron, folate, choline and copper instead.

## Edits to worker output
- Merged the ref ids `ods-vitb12` (labels) and `ods-b12` (archetypes) into `ods-b12`. `lpi-sodium` is retyped as `review` to match the other LPI refs.
- Office and shift worker: the `fiber` need is kept as `no-change` / `weak`, with its text rewritten to say plainly that no study shows a higher fibre need. The point of the entry is behavioural: skipped meals, night snacking, fewer core foods and +264 kJ/day (Clark 2023, Souza 2019). It is the behavioural-science source the king asked for. Fibre stands in for "the quality of the plate". Drop the entry if the UI reads it as a fibre claim.

## Open questions and disagreements for the king
- Atrophic gastritis prevalence: the ODS B12 sheet (2025) gives 8–9% of adults 65+. The LPI B12 page (reviewed 2023) says 10–30% of people over 60. The journey step 1 text uses LPI and the older-adult archetype uses ODS. Both are sourced, but they measure different things. Pick one to show, or show the range with both refs.
- ICMR-NIN figures for pregnancy, lactation and adolescence were not found in the NIN brief note, so those archetypes use US DRIs only. The ICMR sedentary B-vitamin RDAs are also unverified, so the `india` key is omitted on those label rows.
- Li 2017 (fresh vs frozen) was read as an abstract only and is used qualitatively.
- The year of FAO "Rice in human nutrition" is unverified and omitted.
- Thinker archetype: caffeine and sleep are the best-evidenced levers, but caffeine is not a nutrient id. Worker B2 fetched Drake 2013 (J Clin Sleep Med, PMID 24235903): 400 mg caffeine 6 h before bed disrupted sleep. The psychology-of-eating queen may want it.

## Serendipity
- Thyroid site: iron-deficiency anaemia lowers thyroid peroxidase activity, and LPI reports that goitre and iron-deficiency anaemia coexist in up to 25% of school-age children in west and north Africa. In an RCT of iron-deficient goitrous children, iodised salt plus 60 mg of iron 4 times a week shrank thyroids more than iodised salt plus placebo (LPI Iodine, reviewed 2024). My first draft said "up to 50%", which was wrong; I corrected it after re-reading the page. This is added as the iron role on the thyroid site. It fits India, where anaemia and goitre belts overlap. Queen G may want it for the map.
- Gastric beriberi in Kashmir (Nisar 2022): all 27 patients ate polished rice washed two or three times before cooking. It sits in shelfLoss next to the FAO rice-washing losses and is a strong India story for the civilizations layer.
- Vitamin D pills: LeBlanc 2013 found over-the-counter pills contained 52–135% of the stated dose, not the "9–146%" quoted in the press. This is a small lesson in reading primary sources, and is logged by worker B1.

## Worker logs (condensed)
Worker B2 (archetypes) and worker B1 (labels) each left a `log` array in their partial JSON (`partial-archetypes.json`, `partial-labels.json`), and those remain the detailed audit trail. Key points:
- The ODS Iron sheet (2025) no longer has an athletes section. Athlete iron losses come from the ODS Exercise sheet and Sim 2019.
- The 1.5 phytate factor for zinc is no longer in the ODS zinc sheet (2026), so it was dropped.
- The FDA 2011 PPI–magnesium communication URL returns 404. The facts are cited via the ODS magnesium sheet.
- The FDA DV page (2024) still lists potassium at 4,700 mg. The row compares it with the 2019 AIs.
- 21 CFR 101.9(g) was read on Cornell LII, because eCFR has a bot wall. FSSAI 2020 compendium PDF read.
- Rickman 2007 parts 1 and 2 were read from author-hosted PDFs. Table 6 figures are Favell 1998 data cited in the review, on a dry-weight basis.
