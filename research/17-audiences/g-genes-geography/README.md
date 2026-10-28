# 17-audiences / g-genes-geography — diet genes, world regions, and how strong the evidence is

```
queen: 17-audiences/g-genes-geography
round: 4 (SCIENTIST track)
date: 2026-10-28
raw files: 5
sources: 37 distinct, all fetched and read this session or atlas-verified
confidence: high for frequencies and Mendelian hazards; low for anything "personalised"
```

## Summary

Diet-related genetic variation between world regions is real, well mapped, and almost never
actionable at the plate. Four findings carry a genuine instruction: G6PD deficiency and fava
beans, HFE C282Y homozygosity and iron, lactase status and a glass of milk, and (for South
Asian pregnancy) B12 alongside folic acid. Everything else in this file explains *why* a
population looks the way it does without telling any individual what to eat. The two best
randomised trials in the field say so directly: Food4Me found that adding genotype to
personalised dietary advice added nothing, and DIETFITS found no diet × genotype-pattern
interaction (p = 0.20) for weight loss over 12 months [F4M][DF].

The selection stories are also less clean than the textbooks. Lactase persistence evolved at
least twice — the Eurasian −13910*T and three African/Arabian variants on separate haplotypes
[TISH] — but a 2022 analysis of ~7,000 pottery fat residues found milk-use intensity no better
than uniform selection at explaining the allele's rise, and in UK Biobank the persistence
genotype was only weakly associated with milk drinking and showed no consistent health benefit
[EVER]. The famous AMY1-and-obesity result failed a replication that had 99% power for its own
lower bound [USH]. Ancient DNA says the FADS1 derived allele arrived in Europe with Neolithic
farmers but was not strongly selected until perhaps the Bronze Age, and that AMY1 copy-number
expansion *precedes* agriculture [MATH].

For a South Asian-first site the useful reframing is this: the subcontinent's most quoted
"genetic" stories are gradients and ancestry, not essences. Lactase non-persistence runs
northwest-to-southeast [GAL][BABU]; the FADS2 insertion is common and raises omega-6 synthesis,
not DHA [KOT]; MTHFR 677TT is *rarer* in India (1–2.5%) than globally, so the B12 gap on Indian
plates is dietary [ACMG][atlas]; and the ALDH2 "Asian flush" is an East Asian variant that
Relish must not extrapolate to South Asians. The one genuinely new South Asian result is
clinical rather than culinary: partitioned polygenic scores for insulin deficiency and
unfavourable fat distribution predict diagnosis 8.2 years earlier at 3 kg/m² lower BMI [GH].

## Already in the atlas

Greped `src/atlas/data/` (`geo-g.json`, `pathways.json`, `cases.json`, `species-core.json`,
`models.json`) — the atlas already covers more of this than expected. **Do not duplicate; extend.**

| Atlas id (`geo-g.json#ancestry`) | Gene / topic | Status |
| --- | --- | --- |
| `fads2-indel-south-asia` | FADS2 rs66698963, Kothapalli 2016 | present, correct caveat (omega-6 ≠ DHA) |
| `fads-greenland-inuit` | FADS1/2, Fumagalli 2015 | present |
| `lactase-india` | LCT −13910*T, NW→SE gradient | present; could add the AJCN breath-test numbers |
| `lactase-east-africa` | −14010*C etc., Tishkoff 2007 | present, incl. the "test built for Europeans" point |
| `hfe-c282y` | HFE penetrance, Allen 2008 | present with 28% vs ~1% figures |
| `tmprss6-iron`, `bco1-beta-carotene` | iron, vitamin A conversion | present |
| `mthfr-india`, `mthfr-c677t-mexico` | MTHFR C677T geography | present; **missing the ACMG "don't test" guideline** |
| `south-asian-b12`, `thin-fat-indian-b12-folate` | Refsum 2001, Yajnik 2003/2008 | present |
| `skin-vitamin-d`, `skin-folate`, `south-asian-vitamin-d-uk` | pigmentation, UV, UK data | present |
| `salt-sensitivity-black` | salt sensitivity | present, honest "mixed" verdict |
| `cases.json`, `pathways.json` | G6PD, MTHFR, HFE, lactase as clinical cases/pathways | present |

**Gaps this queen fills:** AMY1 (entirely absent), ALDH2/ADH1B (absent from the atlas; covered
in `research/09-innovation-frontier/raw/south-asian-pharmacogenomics-of-food.md`), CYP1A2 and
TAS2R38 (absent from atlas data), APOE (absent), SLC24A5 pigmentation genetics, the
nutrigenetic-trial evidence (Food4Me / DIETFITS / AND position), the 2022 revision of the
lactase selection story, and ancient-DNA timing.

## Evidence map

Evidence level key: **MEND** = Mendelian/clinical; **MECH** = mechanistic/functional;
**POPGEN** = population genetics / selection statistics; **ASSOC** = observational association
or GWAS; **MR** = Mendelian randomisation; **RCT** = randomised trial.
"Enriched where" describes *samples from populations*, never individuals (see Limits).

| Gene | Variant | Enriched where (verified figure) | Effect on digestion/metabolism | Evidence level | Practical meaning | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| LCT / MCM6 | −13910 C>T (rs4988235) | Europe; across 2,284 South Asian samples it explains nearly all enhancer variation, declining NW→SE; non-persistence genotype 86.8% south vs 67.5% north India (n=153) | lactase stays expressed in adulthood; without it, undigested lactose ferments in the colon | MECH + ASSOC + POPGEN | **Moderate.** Milk itself is the test. Curd, hard cheese, lactose-free milk, calcium from ragi/sesame/greens | [GAL][BABU][SEG] |
| LCT / MCM6 | −14010*C, −13915*G, −13907*G | East African herders (n=470 Tanzania/Kenya/Sudan); haplotype homozygosity >2.0 Mb, sweep ~7,000 y | same phenotype, independent mutations | MECH + ASSOC + POPGEN | **High for test validity.** A rs4988235-only test mis-calls African-ancestry adults | [TISH][SEG] |
| LCT (selection) | — | Europe, ancient DNA + 7,000 pottery residues, >550 sites | — | POPGEN + archaeology | Textbook story revised: milk-use intensity fits no better than uniform selection; LP genotype only weakly tied to milk intake in UK Biobank | [EVER] |
| AMY1 | copy number (CNV) | higher mean copies in traditionally high-starch populations vs rainforest/circum-arctic hunter-gatherers and some pastoralists (exact means UNRESOLVED) | copy number tracks salivary amylase protein level | POPGEN + MECH | **None.** Obesity claim (OR 1.19/copy) failed replication with 99% power; locus is hard to genotype | [PER][FAL][USH] |
| FADS2 | rs66698963 22-bp insertion | I/I 68% in 234 mostly-vegetarian Pune adults vs 18% of 311 US; 1000G I/I 70% South Asian, 53% African, 29% East Asian, 17% European | raises apparent endogenous synthesis of arachidonic acid (omega-6); plasma ARA 8% higher I/I vs D/D | ASSOC + MECH + POPGEN | **Low.** Does not show better DHA/EPA; keep ALA foods, consider algal/fish DHA in pregnancy | [KOT] |
| FADS1/FADS2 | desaturase cluster | strongest genome-wide selection signal in Greenlandic Inuit | changes membrane fatty-acid composition; linked to height/weight | POPGEN | **None directly.** Warns against transporting fish-oil dose–response across populations | [FUM] |
| FADS1 / LCT / SLC22A4 / AMY1 | timing | Europe, ancient DNA | — | POPGEN | FADS1 derived allele arrived ~8,500 y ago with farmers but was not strongly selected until much later; AMY1 expansion predates agriculture | [MATH] |
| ALDH2 | rs671 Glu504Lys (*2) | high frequency in East Asians; rare elsewhere (rare/absent in South Asian samples) | acetaldehyde accumulates → flushing, tachycardia, nausea | MECH + ASSOC | **High for drinkers.** Oesophageal cancer OR 2.75 (2.34–3.23) in Korean male heterozygotes; "do you flush?" beats a test | [ALD][BRO][KOR][ESO] |
| ADH1B | rs1229984 (His48) | East Asian and some other populations; studied here in 261,991 Europeans | faster ethanol→acetaldehyde; carriers drink less | **MR** | **High, and universal.** Carriers drank 17.2% less, CHD OR 0.90 (0.84–0.96), benefit across all drinking levels → less alcohol is better for everyone | [HOL][ESO] |
| CYP1A2 | −163C>A (rs762551) | common worldwide; 54–55% slow-allele carriers in a Costa Rican sample | caffeine clearance rate | ASSOC (+ fragile RCT meta) | **Low.** MI OR 1.64 (1.14–2.34) at ≥4 cups in slow carriers in one case–control; exercise-performance genotype effect vanished after excluding conflict-of-interest studies | [COR][MSSE][JSHS] |
| TAS2R38 | rs713598 / rs1726866 / rs10246939 | Indian cohort (n=393): PAV/PAV 9.9%, AVI/AVI 43.8%; PROP non-tasters 42.0% | bitter (PTC/PROP) perception | MECH + ASSOC | **Very low for food choice** (no BMI or preference association in India); some value as a *who-responds-to-counselling* marker (diplotype × time p=0.046) | [TAS][G3][KOR2] |
| G6PD | >200 mutations (e.g. Mediterranean 563C>T, Coimbra, Orissa) | ~500 million carriers; highest prevalence sub-Saharan Africa (280 estimates, 88 countries); Delhi newborn screening 1:125 | red cells vulnerable to oxidative damage → acute haemolysis | **MEND + clinical** | **Highest in this table.** Avoid fava/broad beans; check drugs (primaquine, rasburicase); distribution tracks malaria endemicity | [G6PD][NKH][NBS][UP] |
| HFE | C282Y (rs1800562) | northern European descent; 31,192 Melbourne adults | unchecked intestinal iron absorption | **MEND + cohort** | **High for homozygotes:** 28% of men vs ~1% of women developed iron-overload disease; skip iron supplements, check ferritin, treatment is venesection | [atlas: Allen 2008] |
| APOE | ε2/ε3/ε4 | *E4 averages higher in Oceania (0.221±0.149) and Africa (0.209±0.090); Indian/Asian samples highest *E3; *E4 absent in one tribal group | lipid transport | ASSOC (frequencies POPGEN) | **None for diet.** No adequate human diet × APOE trial found — UNRESOLVED. Relish writes nothing here | [APOE] |
| MTHFR | C677T (rs1801133) | 677T 11% / TT 1% in 1,000 north Indians; TT 2.5% Pune; TT 25% Mexican Mestizo, 57% Amerindian | reduced enzyme activity → mildly higher homocysteine | ASSOC (**refuted downstream**) | **None.** ACMG: meta-analyses disproved homocysteine–CHD and MTHFR–VTE links; testing has minimal clinical utility. In India, B12 is the gap | [ACMG][atlas] |
| SLC24A5 | A111T (rs1426654) | ancestral allele predominates in African and East Asian samples; variant nearly fixed in Europeans | melanosome function → pigmentation | MECH + POPGEN | **Indirect.** Explains pigmentation, not a nutrient requirement by itself | [LAM] |
| Pigmentation × vitamin D | (phenotype, not one gene) | UK South Asian children had the lowest 25(OH)D; >half of UK South Asian adults deficient year-round (atlas) | less cutaneous vitamin D synthesis per unit UVB | ASSOC | **Moderate:** supplement in low-UV countries, year-round. But a 394-study meta-regression found **no overall latitude trend** (decline in Caucasians only, p=0.02 vs p=0.14) — justify by measured status, not by latitude | [HAG][atlas] |
| T2D (polygenic) | partitioned PS: beta cell 2, lipodystrophy 1 | British Pakistani/Bangladeshi (n=50,556); greater burden than white Europeans in UK Biobank | insulin deficiency + unfavourable fat distribution | ASSOC (large cohort) | **Clinical, not culinary:** high in both → diagnosed 8.2 y earlier at BMI 3 kg/m² lower; argues for earlier screening | [GH] |
| (whole category) | nutrigenetic advice | — | — | **RCT** | **Negative.** Food4Me: genotype added nothing to personalised advice. DIETFITS: no diet × genotype interaction (p=0.20). AND: not ready for routine practice | [F4M][DF][AND] |

## Hypotheses (labelled)

All six are **HYPOTHESES** — Relish states them as questions, never as findings.

1. **HYPOTHESIS H1 (where-you-grew-up × dairy).** Among adults with identical *LCT* genotype,
   childhood dairy exposure predicts tolerated dose better than genotype does, via microbiome
   adaptation and habituation. *Test:* randomised graded-dose lactose challenge in genotyped
   adults stratified by childhood dairy history (India north vs south vs diaspora), outcome
   symptom score + breath hydrogen. Supportive hint: in [BABU] half of southern malabsorbers
   had no symptoms; in [EVER] genotype only weakly tracked milk intake.
2. **HYPOTHESIS H2 (FADS2 × seed oils).** The *FADS2* insertion is advantageous on a
   traditional plant diet low in linoleic acid but *disadvantageous* on a modern diet high in
   it, because efficient converters make more arachidonic acid. *Test:* rs66698963-stratified
   controlled feeding trial varying LA intake, outcomes plasma ARA, ARA/EPA ratio, inflammatory
   markers. Grounds: [KOT] measured exactly this pathway and only on habitual diets.
3. **HYPOTHESIS H3 (vegetarian DHA).** In long-vegetarian South Asian populations, DHA status
   is limited by ALA intake and conversion ceiling regardless of *FADS2* genotype, so algal DHA
   raises status equally in I/I and D/D. *Test:* 2×2 algal-DHA RCT by genotype. If true, it
   closes the "we convert better" folk claim for good.
4. **HYPOTHESIS H4 (migration × vitamin D).** For people with darker skin in low-UV countries,
   measured 25(OH)D is driven by clothing, indoor work and fortification policy more than by
   latitude. *Test:* multi-city cohort with UV dosimetry, skin reflectance, time-outdoors
   diaries and dietary/supplement records. Grounds: [HAG] found no latitude trend after
   adjustment; the atlas's UK data show deficiency in summer too.
5. **HYPOTHESIS H5 (bitterness is a cooking problem).** For *TAS2R38* bitter tasters, a
   technique intervention (roasting, fat, acid, salt, tempering) raises vegetable intake more
   than information alone, closing the gap seen in [G3]. *Test:* 3-arm RCT (recipe-technique vs
   standard counselling vs control) stratified by diplotype. This is the one hypothesis in the
   list Relish could actually inform with its own content.
6. **HYPOTHESIS H6 (earlier-onset decomposition).** The South Asian early-onset T2D gap can be
   decomposed into inherited (partitioned PS), developmental (maternal B12/birth phenotype) and
   environmental (activity, food environment) components, and the environmental share is the
   largest. *Test:* a cohort with all three measured — Genes & Health plus early-life data, or
   the Pune cohort genotyped. No study we found attempts the decomposition [GH].

## Limits and ethics

- **Ancestry is not ethnicity.** Every frequency here describes a sample from a population.
  Self-identified ethnicity is a social category; genetic ancestry is continuous, admixed, and
  within South Asia varies steeply by region and community. The *LCT* cline is the proof: two
  neighbouring Indian populations can differ sharply [GAL].
- **Distribution ≠ individual.** A 70% genotype frequency means 30% of that population does not
  carry it. No Relish sentence may assign a genotype to a reader on the basis of where they or
  their grandparents are from.
- **No race-based diets, ever.** Ancestry-specific content is allowed only where a specific,
  mechanism-level, clinically recognised action exists: G6PD/fava, HFE-homozygote iron, lactase
  status/milk test, B12 in South Asian pregnancy. Everything else is written for everyone.
- **Consumer tests and nutrigenetic diets lack RCT support.** [F4M] (genotype added nothing),
  [DF] (p=0.20), [HORSR] (26 studies, risk of bias "fair", behaviour-change theory "poor"),
  [AND] ("not ready for routine dietetics practice", DTC testing not closely regulated in the
  US). Two small trials show genetic feedback can shift one nutrient [NIEL][NOW] — that is a
  motivation finding, not a biology one.
- **Polygenic scores are inequitable today.** Several times more accurate in European-ancestry
  people; clinical use now would systematically favour them [MART]. Relish does not sell,
  recommend or interpret DTC nutrigenetic or polygenic tests. **Propose adding this to CLAUDE.md
  hard rules.**
- **Genetic fatalism is a health-safety risk.** "Your body is different" invites giving up.
  Every gene article must land on an action available this week and carry the lapse ≠ relapse
  framing where weight or diabetes risk is discussed.
- **Do-not-cite compliance.** Storhaug 2017 (retracted lactose map), Tian 2018, any Wansink,
  Gawash 2023 — none used. The lactose gradient comes from [GAL] and [BABU].
- **One preprint is flagged** (South Asian lactase genomes, bioRxiv 2025): label as preprint or
  wait for publication.
- **UNRESOLVED and recorded as such:** Perry 2007's per-population AMY1 means; human diet ×
  APOE trials; exact rs671 frequency in South Asians; representative Indian G6PD prevalence;
  per-state Indian −13910*T frequencies.

## Proposed articles

Seven pieces for the curious/scientist reader. Each: 3 sections × 4–5 steps, every step a claim
plus its source key (keys resolve in ## Sources). Titles are ≤7 words.

### 1. `milk-and-the-gradient` — "Milk, India, and a Gradient"
- **S1 Two origins.** (a) LP is the most strongly selected monogenic trait of the last 10,000 years [EVER]. (b) Europe's −13910*T is one mutation [GAL]. (c) East Africa has three others, on separate haplotypes, in 470 people [TISH]. (d) Five variants are known; Eurasia monogenic, Africa mostly polygenic [SEG]. (e) So milk tolerance is not a European trait [TISH].
- **S2 India is a slope.** (a) 2,284 samples: −13910*T explains nearly all enhancer variation [GAL]. (b) It declines northwest to southeast [GAL]. (c) Breath tests agree: non-persistence genotype 86.8% south vs 67.5% north [BABU]. (d) But half of southern malabsorbers had no symptoms on the test dose [BABU]. (e) Pastoralist groups are the exception [PREP, preprint].
- **S3 What to do.** (a) A glass of milk is the test; a genotype is not [BABU]. (b) Curd and hard cheese carry less lactose [atlas]. (c) Calcium also comes from ragi, sesame, greens [atlas]. (d) A European-variant-only test mis-calls African-ancestry adults [TISH]. (e) The famous global lactose map was retracted — do not trust the infographic [do-not-cite list].

### 2. `the-amylase-mirage` — "The Amylase Mirage"
- **S1 A good adaptation story.** (a) AMY1 copy number tracks salivary amylase protein [PER]. (b) High-starch populations average more copies [PER]. (c) Differentiation at the locus is unusual [PER]. (d) The authors said "probably improve" digestion — hedged [PER]. (e) Ancient DNA: the expansion predates agriculture [MATH].
- **S2 The headline.** (a) 2014: lower copy number, higher BMI, −0.15 kg/m² per copy [FAL]. (b) Obesity OR 1.19 per copy, replicated in 6,200 [FAL]. (c) Framed as eightfold risk between deciles [FAL]. (d) Obesity GWAS had found the locus unremarkable [USH].
- **S3 The null.** (a) 2015: eight structural haplotypes; copy number usually even [USH]. (b) ~4,500 people, 99% power for the claimed lower bound [USH]. (c) No association with BMI [USH]. (d) Lesson: a CNV you cannot count reliably cannot be a diet rule [USH]. (e) A 2026 pilot sees a rice-intake correlation — hypothesis, not advice [PHIL].

### 3. `vegetarian-fat-genes` — "Vegetarian Fat Genes"
- **S1 The insertion.** (a) A 22-bp *FADS2* insertion affects basal *FADS1* expression [KOT]. (b) I/I 68% in 234 Pune adults vs 18% of 311 US [KOT]. (c) 1000 Genomes: 70% South Asian, 17% European [KOT]. (d) Selection signals in South Asian, African and some East Asian populations [KOT].
- **S2 What it actually does.** (a) Plasma arachidonic acid 8% higher in I/I vs D/D [KOT]. (b) ARA-minus-LA difference 31% greater in I/I [KOT]. (c) That is the omega-6 pathway, not DHA [KOT]. (d) In Greenlandic Inuit the same cluster carries the top selection signal — opposite diet [FUM]. (e) The derived FADS1 allele reached Europe ~8,500 years ago and sat there [MATH].
- **S3 On the plate.** (a) Keep ALA foods: flax, walnuts, mustard oil [atlas]. (b) Consider algal or fish DHA in pregnancy [atlas]. (c) Efficient conversion plus heavy seed-oil intake may not be a gift — HYPOTHESIS H2. (d) No genotype test changes this advice [AND].

### 4. `the-flush-is-a-signal` — "When Alcohol Makes You Flush"
- **S1 The enzyme.** (a) ALDH2 Glu504Lys leaves acetaldehyde to accumulate [ALD]. (b) It is frequent in East Asians, rare elsewhere [ALD]. (c) Flushing has been proposed since 2009 as an askable cancer risk marker [BRO]. (d) Drift plus possible HBV/hypoxia selection, not a tidy diet story [ALD].
- **S2 The risk, honestly.** (a) Korean men: OR 2.75 (2.34–3.23) for heterozygotes, 0.08 for homozygotes [KOR]. (b) The association is modified by how much is drunk [KOR]. (c) A 2023 meta-analysis reports rs671 the other way (OR 0.60) and ADH1B at 2.50 [ESO]. (d) Its own MR found no causal alcohol effect on oesophageal cancer [ESO]. (e) So: heterozygotes who keep drinking carry the risk; the numbers flip with how drinking is modelled [KOR][ESO].
- **S3 For everyone.** (a) MR in 261,991 people: ADH1B carriers drank 17.2% less [HOL]. (b) Lower CHD odds 0.90 (0.84–0.96) [HOL]. (c) Benefit held at every drinking level [HOL]. (d) Less alcohol is better without any test [HOL]. (e) South Asians who flush should look at dose, histamine or rosacea — ALDH2*2 is rare there [relish-09].

### 5. `one-bean-one-gene` — "One Bean, One Gene"
- **S1 The hazard.** (a) G6PD deficiency is X-linked, with over 200 known mutations [G6PD]. (b) ~500 million carriers, mostly symptom-free for life [G6PD]. (c) Fava beans, primaquine, rasburicase or infection can trigger severe haemolysis [G6PD]. (d) Acute haemolysis is manageable if diagnosed promptly [G6PD].
- **S2 The map.** (a) 280 prevalence estimates across 88 countries; highest in sub-Saharan Africa [NKH]. (b) Distribution tracks past and present malaria endemicity [G6PD]. (c) Heterozygote protection from malaria mortality balances the polymorphism [G6PD]. (d) Delhi newborn screening: 1:125 birth prevalence [NBS]. (e) In one UP referral series, Mediterranean 563C>T was commonest — a referral sample, not a population rate [UP].
- **S3 What it means at home.** (a) If G6PD deficiency runs in the family, fava/broad beans are out [G6PD]. (b) Tell prescribers before antimalarials [G6PD]. (c) Newborn jaundice deserves the test where prevalence is high [NBS]. (d) This is a medical card, not a diet plan [G6PD].

### 6. `the-mthfr-industry` — "The MTHFR Testing Industry"
- **S1 The hypothesis.** (a) Reduced MTHFR activity → mild hyperhomocysteinaemia → clot and heart risk [ACMG]. (b) Testing became a routine thrombophilia add-on [ACMG]. (c) Geography is real: TT 25% in Mexican Mestizos, 57% in Amerindian participants [atlas].
- **S2 The collapse.** (a) Meta-analyses disproved homocysteine–CHD [ACMG]. (b) And MTHFR–venous thromboembolism [ACMG]. (c) ACMG: minimal clinical utility; do not order routinely [ACMG]. (d) The guideline was re-affirmed with a 2020 addendum [ACMG].
- **S3 India's real gap.** (a) 677T is only 11% in 1,000 north Indians, TT 1% [atlas]. (b) TT 2.5% in Pune [atlas]. (c) Yet 47% had low B12 and ~75% metabolic signs of deficiency [atlas]. (d) Vegetarians and non-vegetarians alike [atlas]. (e) So plan a B12 source; skip the paid gene test [atlas][AND].

### 7. `your-dna-is-not-a-meal-plan` — "Your DNA Is Not Dinner"
- **S1 The two trials.** (a) Food4Me: personalised beat conventional advice on red meat, salt, saturated fat, folate [F4M]. (b) Adding phenotype or genotype added nothing detectable [F4M]. (c) DIETFITS: 609 adults, 12 months, −5.3 vs −6.0 kg [DF]. (d) No diet × genotype-pattern interaction, p = 0.20 [DF]. (e) Neither factor identified which diet suited whom [DF].
- **S2 The honest counter-evidence.** (a) A 12-month RCT: *ACE* risk carriers cut sodium by ~287 mg/day [NIEL]. (b) A nutrigenomics-guided arm cut total fat 36.0% → 30.2% of kcal [NOW]. (c) Both are small, self-reported, single-nutrient [NIEL][NOW]. (d) A review of 26 studies: risk of bias "fair", behaviour theory "poor" [HORSR]. (e) So genes may motivate; they do not prescribe [HORSR].
- **S3 What to use instead.** (a) AND: nutrigenetic testing not ready for routine practice [AND]. (b) DTC testing is not closely regulated in the US [AND]. (c) Family history, biochemistry and risk factors are the real personalisation tools [AND]. (d) Polygenic scores are several times more accurate in European-ancestry people [MART]. (e) Relish's four genuine exceptions: G6PD, HFE, lactase, pregnancy B12 [this README].

**Optional eighth, needs a safety review:** `earlier-not-different` — "Diagnosed Earlier, Not
Different" on the South Asian phenotype (Genes & Health 8.2 years / 3 kg/m² [GH]; thin–fat Pune
cohort [atlas]; Misra's environment and cut-off review [MIS]; and the explicit three-strand
attribution). High value, highest fatalism risk — route through `article-reviewer.md` and the
health-safety rules first.

## Data table design

For a future interactive "Atlas of digestion genes" map. One row per **gene × variant**;
a second table holds frequencies so one variant can carry many population rows.

**Table A — `digestion_genes` (one row per variant)**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | slug | e.g. `lct-13910t`, `fads2-rs66698963` |
| `gene` | string | HGNC symbol (`LCT`, `MCM6`, `AMY1`) |
| `variant` | string | rsID or HGVS or "copy number" |
| `variant_kind` | enum | snp \| indel \| cnv \| haplotype \| phenotype |
| `nutrient_or_food` | array | links to existing atlas nutrient ids (`calcium`, `omega-3-dha`) and food ids |
| `pathway_step` | string | links to `pathways.json` node where it acts |
| `function_plain` | ≤25 words | what the gene does, sister-voice |
| `effect_direction` | enum | reuse atlas vocabulary: needs-more \| needs-less \| absorbs-differently \| no-difference |
| `effect_size` | string | the verified number with its unit and CI, or `null` |
| `evidence_level` | enum | mendelian \| mechanistic \| popgen \| association \| mendelian-randomisation \| rct |
| `evidence_direction` | enum | supported \| mixed \| refuted \| preprint |
| `actionability` | enum 0–3 | 0 none · 1 context only · 2 ask-a-question · 3 specific instruction |
| `practical` | ≤30 words | what a reader does, or explicitly "nothing changes" |
| `selection_story` | ≤30 words | plus `selection_confidence` enum (established \| contested \| speculative) |
| `first_appearance` | string | ancient-DNA date if known (`~8,500 ya, Neolithic farmers`) |
| `misuse_warning` | ≤25 words | the specific wrong conclusion to pre-empt (e.g. "not a DHA claim") |
| `test_validity_note` | ≤25 words | whether consumer tests genotype the right variants |
| `refs` | array | ids into the existing refs array — no inline URLs |
| `last_reviewed` | date | site-wide convention |

**Table B — `digestion_gene_frequencies` (many rows per variant)**

| Column | Type | Notes |
| --- | --- | --- |
| `variant_id` | fk → Table A | |
| `population_label` | string | **as the source names its sample**, never a race category |
| `population_kind` | enum | superpopulation \| country \| region \| community \| cohort |
| `lat`, `lon` | float | for the map; marks the *sample site*, not a territory claim |
| `n` | int | sample size — required; no n, no row |
| `measure` | enum | allele-freq \| genotype-freq \| diplotype-freq \| phenotype-prevalence \| copy-number-mean |
| `value`, `ci_low`, `ci_high` | float | exactly as published |
| `assay` | string | genotype, breath test, enzyme assay — [NKH] shows assay drives heterogeneity |
| `sample_representative` | bool | false for referral/hospital/convenience samples (flag in the UI) |
| `ref` | id | |

**Map UI rules:** dots sized by `n` and dimmed when `sample_representative` is false; every
tooltip shows `evidence_level` and `actionability` before any number; a permanent banner reads
"frequencies describe samples, not people"; filter defaults to `actionability ≥ 2` so the map
opens on the four useful genes; no "find your ancestry" input of any kind.

## Sources

Every item below was fetched and read in this session (Europe PMC records and abstracts) unless
marked *atlas-verified* (already cited and checked in `src/atlas/data/geo-g.json`).

- [GAL] Gallego Romero I, et al. Herders of Indian and European cattle share their predominant allele for lactase persistence — Mol Biol Evol 2012 — https://pubmed.ncbi.nlm.nih.gov/21836184/ — (population genetics, n=2,284)
- [TISH] Tishkoff SA, et al. Convergent adaptation of human lactase persistence in Africa and Europe — Nat Genet 2007 — https://pubmed.ncbi.nlm.nih.gov/17159977/ — (genotype–phenotype, n=470)
- [SEG] Ségurel L, Bon C. On the Evolution of Lactase Persistence in Humans — Annu Rev Genomics Hum Genet 2017 — https://doi.org/10.1146/annurev-genom-091416-035340 — (review)
- [BABU] Frequency of lactose malabsorption among healthy southern and northern Indian populations … — Am J Clin Nutr 2010 — https://pubmed.ncbi.nlm.nih.gov/19889824/ — (cross-sectional, n=153)
- [EVER] Evershed RP, et al. Dairying, diseases and the evolution of lactase persistence in Europe — Nature 2022 — https://pubmed.ncbi.nlm.nih.gov/35896751/ — (archaeology + UK Biobank)
- [PREP] Revisiting the Evolution of Lactase Persistence: Insights from South Asian Genomes — bioRxiv 2025 — https://doi.org/10.1101/2025.11.05.686799 — (**PREPRINT**)
- [PER] Perry GH, et al. Diet and the evolution of human amylase gene copy number variation — Nat Genet 2007 — https://pubmed.ncbi.nlm.nih.gov/17828263/
- [FAL] Falchi M, et al. Low copy number of the salivary amylase gene predisposes to obesity — Nat Genet 2014 — https://pubmed.ncbi.nlm.nih.gov/24686848/
- [USH] Usher CL, et al. Structural forms of the human amylase locus … and obesity — Nat Genet 2015 — https://pubmed.ncbi.nlm.nih.gov/26098870/
- [PHIL] Body Mass Index and Inter-Individual Variation in Salivary Amylase Gene Copy Number … — Lifestyle Genomics 2026 — https://doi.org/10.1159/000549221 — (pilot)
- [KOT] Kothapalli KSD, et al. Positive Selection on a Regulatory Insertion-Deletion Polymorphism in FADS2 … — Mol Biol Evol 2016 — https://pubmed.ncbi.nlm.nih.gov/27188529/
- [FUM] Fumagalli M, et al. Greenlandic Inuit show genetic signatures of diet and climate adaptation — Science 2015 — https://pubmed.ncbi.nlm.nih.gov/26383953/
- [MATH] Mathieson S, Mathieson I. FADS1 and the Timing of Human Adaptation to Agriculture — Mol Biol Evol 2018 — https://pubmed.ncbi.nlm.nih.gov/30272210/
- [ALD] Origin and Spread of the ALDH2 Glu504Lys Allele — Phenomics 2021 — https://pubmed.ncbi.nlm.nih.gov/36939783/ — (review)
- [BRO] Brooks PJ, et al. The alcohol flushing response: an unrecognized risk factor for esophageal cancer … — PLoS Med 2009 — https://pubmed.ncbi.nlm.nih.gov/19320537/
- [KOR] Association between ALDH2 polymorphism and esophageal cancer risk in South Koreans — BMC Cancer 2021 — https://pubmed.ncbi.nlm.nih.gov/33750341/ — (783/8,732)
- [ESO] Relationship between esophageal squamous cell carcinoma risk and alcohol-related ALDH2 and ADH1B polymorphisms — Cancer Med 2023 — https://pubmed.ncbi.nlm.nih.gov/37795758/ — (meta-analysis + MR)
- [HOL] Holmes MV, et al. Association between alcohol and cardiovascular disease: Mendelian randomisation … — BMJ 2014 — https://pubmed.ncbi.nlm.nih.gov/25011450/ — (n=261,991)
- [COR] Cornelis MC, et al. Coffee, CYP1A2 genotype, and risk of myocardial infarction — JAMA 2006 — https://pubmed.ncbi.nlm.nih.gov/16522833/
- [MSSE] Caffeine, CYP1A2 Genotype, and Exercise Performance: A Systematic Review and Meta-analysis — Med Sci Sports Exerc 2024 — https://pubmed.ncbi.nlm.nih.gov/37844569/
- [JSHS] Does ergogenic effect of caffeine supplementation depend on CYP1A2 genotypes? — J Sport Health Sci 2024 — https://pubmed.ncbi.nlm.nih.gov/38158179/
- [TAS] Genetic variation in bitter taste receptor gene TAS2R38, PROP taster status … in Indian population — Gene 2017 — https://pubmed.ncbi.nlm.nih.gov/28652185/ — (n=393)
- [G3] TAS2R38 Predisposition to Bitter Taste Associated with Differential Changes in Vegetable Intake … — G3 2018 — https://pubmed.ncbi.nlm.nih.gov/29686110/ — (n=497)
- [KOR2] Bitter Taste Receptor TAS2R38 Genetic Variation (rs10246939) … in Koreans — Clin Nutr Res 2023 — https://pubmed.ncbi.nlm.nih.gov/36793779/ — (n=3,502)
- [G6PD] Luzzatto L, et al. Glucose-6-phosphate dehydrogenase deficiency — Blood 2020 — https://pubmed.ncbi.nlm.nih.gov/32702756/ — (review)
- [NKH] Nkhoma ET, et al. The global prevalence of glucose-6-phosphate dehydrogenase deficiency … — Blood Cells Mol Dis 2009 — https://pubmed.ncbi.nlm.nih.gov/19233695/
- [NBS] Newborn Screening for Congenital Hypothyroidism, CAH, and G6PD Deficiency … India — J Pediatr Intensive Care 2020 — https://pubmed.ncbi.nlm.nih.gov/31984156/ — (n=13,376)
- [UP] Prevalence and Genetic Characterization of G6PD Deficiency in Anemic Subjects from Uttar Pradesh, India — J Pediatr Genet 2019 — https://pubmed.ncbi.nlm.nih.gov/31061745/ — (referral series)
- [APOE] Singh PP, Singh M, Mastana SS. APOE distribution in world populations with new data from India and the UK — Ann Hum Biol 2006 — https://pubmed.ncbi.nlm.nih.gov/17092867/
- [ACMG] Hickey SE, et al. ACMG Practice Guideline: lack of evidence for MTHFR polymorphism testing — Genet Med 2013 — https://pubmed.ncbi.nlm.nih.gov/23288205/ — (addendum 2020: https://pubmed.ncbi.nlm.nih.gov/32533132/)
- [LAM] Lamason RL, et al. SLC24A5, a putative cation exchanger, affects pigmentation in zebrafish and humans — Science 2005 — https://pubmed.ncbi.nlm.nih.gov/16357253/
- [HAG] Hagenau T, et al. Global vitamin D levels in relation to age, gender, skin pigmentation and latitude — Osteoporos Int 2009 — https://pubmed.ncbi.nlm.nih.gov/18458986/ — (394 studies)
- [GH] Genetic basis of early onset and progression of type 2 diabetes in South Asians — Nat Med 2025 — https://pubmed.ncbi.nlm.nih.gov/39592779/ — (n=50,556)
- [MIS] Misra A, Khurana L. Obesity and the metabolic syndrome in developing countries: focus on South Asians — Nestle Nutr Inst Workshop Ser 2014 — https://pubmed.ncbi.nlm.nih.gov/24504214/ — (review; also J Clin Endocrinol Metab 2008 — https://pubmed.ncbi.nlm.nih.gov/18987276/)
- [F4M] Celis-Morales C, et al. Effect of personalized nutrition on health-related behaviour change: Food4Me RCT — Int J Epidemiol 2017 — https://pubmed.ncbi.nlm.nih.gov/27524815/
- [DF] Gardner CD, et al. DIETFITS Randomized Clinical Trial — JAMA 2018 — https://pubmed.ncbi.nlm.nih.gov/29466592/ — (n=609)
- [NIEL] Nielsen DE, El-Sohemy A. Disclosure of genetic information and change in dietary intake: an RCT — PLoS One 2014 — https://pubmed.ncbi.nlm.nih.gov/25398084/
- [NOW] Horne J, et al. … nutrigenomics-guided lifestyle intervention … NOW randomised controlled trial — BMJ Nutr Prev Health 2020 — https://pubmed.ncbi.nlm.nih.gov/33235971/
- [HORSR] Horne J, et al. A Systematic Review of Genetic Testing and Lifestyle Behaviour Change — Lifestyle Genomics 2018 — https://pubmed.ncbi.nlm.nih.gov/29635250/
- [AND] Position of the Academy of Nutrition and Dietetics: nutritional genomics — J Acad Nutr Diet 2014 — https://pubmed.ncbi.nlm.nih.gov/24439821/
- [MART] Martin AR, et al. Clinical use of current polygenic risk scores may exacerbate health disparities — Nat Genet 2019 — https://pubmed.ncbi.nlm.nih.gov/30926966/
- [atlas] *atlas-verified*: `src/atlas/data/geo-g.json` — `hfe-c282y` (Allen 2008 NEJM), `mthfr-india` (Yadav 2017), `mthfr-c677t-mexico` (Binia 2014), `south-asian-b12` (Refsum 2001), `thin-fat-indian-b12-folate` (Yajnik 2003/2008, Behere 2021), `skin-vitamin-d`/`skin-folate` (Jablonski 2000/2010), `south-asian-vitamin-d-uk` (Donin, Boucher), `fads2-indel-south-asia`, `lactase-india`, `lactase-east-africa`
- [relish-09] *internal*: `research/09-innovation-frontier/raw/south-asian-pharmacogenomics-of-food.md` — round-2 finding that ALDH2*2 is rare/absent in South Asian samples; its own sources need re-verification before publication

## Raw files

- `raw/lactase-persistence-and-dairy.md`
- `raw/starch-and-fat-amy1-fads.md`
- `raw/alcohol-caffeine-and-taste.md`
- `raw/hazards-g6pd-hfe-apoe-mthfr-vitamin-d.md`
- `raw/south-asian-phenotype-genes-development-environment.md`
