# Queen C1 — vitamin cascades (File A) — LOG

Date: 2026-09-24. Output: `src/atlas/data/cascades-vitamins.json` (15 cascades, 46 refs).
Validator: `node scripts/atlas/validate.mjs` → 0 errors, 0 warnings.

## Method
- Fetched all 14 NIH ODS health-professional fact sheets (curl with a browser user agent) and all 14
  Linus Pauling Institute MIC pages, converted to text, and read the deficiency, storage and
  metabolism sections for each vitamin. Most of the stores, compensation and "who first" text rests
  on these two sources.
- PubMed E-utilities (esearch/efetch) for primary studies with abstracts: Fischer 2007 (choline
  depletion), Kretsch 1991 (B6 EEG), McCann & Ames 2009 (vitamin K triage), Refsum 2001 (Pune B12),
  Qureshi 2021 (Kashmir infantile beriberi), Grumet 2016 (hepatic retinyl ester stores).
- PMC full texts fetched and read: Manzo 2014 (thiamin reserve and 3–4-week depletion, Wernicke
  biochemistry), Golding 2018 (Herbert 1962 folate timeline; 19-month self-experiment),
  Tanumihardjo 2021 (the "4 months of protection" DRI liver-reserve criterion rests on rat studies),
  Souza 2021 (scurvy symptoms after 1–3 months), Ata 2020 (B12 optic neuropathy systematic review).
- WHO 2000 pellagra document (WHO/NHD/00.10), read from the CDC-hosted PDF via WebFetch: 60 mg
  tryptophan ≈ 1 mg niacin; sun-exposed skin lesions.
- Europe PMC abstracts used to re-check three refs reused from `nutrients-vitamins.json`:
  Drouin 2011, Fang 2017, Magnúsdóttir 2015.
- Reused ref ids and metadata from `nutrients-vitamins.json` where the claim fit (ODS, LPI, CNNS,
  Lander 2019, Ravindran 2011). Two CNNS percentages (vitamin D, folate) come from the N1 queen's
  extraction, which I did not re-read in the CNNS PDF.

## Decisions and honesty notes
- **Vitamin K, "clotting then bone":** the brief suggested clotting fails first. The evidence says the
  reverse for the order of biochemical failure: under shortage the liver keeps clotting factors
  carboxylated, and bone and artery Gla proteins go short first (McCann & Ames triage, partly based
  on mouse knockouts). Bleeding is the first *clinical* sign. The takeaway says both.
- **Vitamin A stores:** the widely quoted "liver stores last months to years" could not be pinned to
  a fetched human source. Used the DRI benchmark (20 µg/g ≈ 4 months) and flagged, citing
  Tanumihardjo, that it rests mostly on rat data.
- **Vitamin E:** "nerves fail because membranes oxidise" is the accepted mechanism but is marked as
  "likely" in the text; the human evidence comes from malabsorption and AVED.
- **Timescales without a fetched number** are written qualitatively ("weeks", "months"), e.g.
  riboflavin, niacin and biotin, and riboflavin says outright that human timelines are poorly documented.
- **Pantothenic acid:** there is no natural stage-by-stage course. I used two stages taken from the
  antagonist experiments and the WWII "burning feet" reports, and said that a deficient diet alone
  gave only listlessness.
- **K2:** the N1 file's "MK-7 half-life 68 h" was not found in ODS or LPI text, so it is left out here.
- Stage `compensation` is omitted where no documented mechanism exists (e.g. B6 stage 1, niacin stage 2), per the
  no-empty-fields rule.

## Rejected / not cited (could not fetch)
- Hodges et al. 1969/1971 (AJCN experimental scurvy, "84–97 days", "body pool 300 mg"): PubMed has
  no abstract, and ScienceDirect and AJCN return 403 or a Cloudflare challenge. The 300 mg figure is
  cited from ODS instead, and the 1–3-month timing from Souza 2021.
- Goldsmith 1952 (JCI, experimental pellagra "4–6 weeks"): the PMC and JCI copies are scans with no text
  layer. Niacin timescales are left qualitative.
- Herbert 1962 week-by-week folate timeline (serum folate at 3 wk, hypersegmentation at 7 wk): seen only in
  search snippets. Cited only the four-month anaemia figure, which Golding 2018 states.
- Hume & Krebs 1949 Sheffield vitamin A experiment (>18 months without deficiency in most):
  appears only on NCBI Bookshelf, which is blocked by reCAPTCHA for both curl and WebFetch. Not cited.
- StatPearls chapters (NCBI Bookshelf): all blocked by reCAPTCHA.

## Open questions for the king
- Should cascades carry per-stage `refs`? The schema lists refs per cascade only, so stage claims
  inherit the cascade's ref list.
- Vitamin D and folate CNNS percentages rely on the N1 extraction (not re-read by C1).

## Serendipity
- **Vitamin C loss looks neutral, not dietary** (Drouin 2011): GULO was lost independently in teleost
  fish, anthropoid primates, guinea pigs, some bats and some songbirds. The losses do not track diet,
  and some bat pseudogenes were *reactivated* later in evolution. Worked into `bodyCanMake`.
- **Folate stores depend on what you ate before** (Golding 2018): Herbert became anaemic four months
  into a folate-poor diet in 1962. Fifty years later, a vegetarian eating fortified foods took 19
  months to empty his liver. Golding suggests Herbert's low vitamin C also sped up folate loss. Worked
  into `stores`. Could become a myth card: "deficiency timelines are not fixed".
- **Triage theory** (McCann & Ames 2009; a sister paper, 2011, applies it to selenoproteins):
  when a micronutrient runs short, proteins needed for survival keep their supply first, and
  long-term-health proteins lose out quietly. This could frame the whole cascades layer in one
  sentence. The selenium paper (PMID 21402715, FASEB J) would help the minerals queen.
- **Estrogen as a choline safety valve** (Fischer 2007): 44% of premenopausal women vs 77–80% of men
  and postmenopausal women developed organ dysfunction on a low-choline diet. Six men showed signs even
  at the AI. This could be useful for the body-map archetypes (the postmenopausal woman).
- **Vitamin A "4-month" criterion** rests on two rat studies and no human data (Tanumihardjo 2021),
  a good research-literacy example of how a DRI number is built.
