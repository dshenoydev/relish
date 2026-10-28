---
title: How we know: evidence methods behind the molecular journeys
queen: 17-audiences/j-journeys
worker: J (queen, no workers)
date: 2026-10-28
topic_tags: [evidence-methods, isotope-tracers, ileostomy, breath-test, wireless-motility-capsule, pharmacokinetics, knockout-mice, feeding-trials, DIAAS, NOVA]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 24
---

## Summary
Each journey step rests on one of 14 kinds of evidence, and they are not equal. Human pharmacokinetics and inpatient feeding trials measure people directly but are small and short. Isotope tracing, knockouts and germ-free mice show the mechanism, but in mice. Ileostomy studies watch what leaves the small intestine in people who no longer have a colon. Food tables and labels describe the input, not what the body does with it. The scientist-track articles should carry a "How we know" box that names the method and its main limit. Every "limit" below is either cited, or marked *(reasoning)* when it is our methodological judgement and not a sourced finding. [S#] tags refer to `../README.md`.

## Key findings
| § | method | what it measures | used in journeys | example | main limits |
|---|---|---|---|---|---|
| 1 | **Stable-isotope tracing + mass spec** | where labelled carbons go (gut wall, portal blood, liver) | apple, cola | ¹³C-fructose in mice: ~90% cleared by the intestine at low dose [S21] | Done in mice, and human doses scaled per kg may not map (reasoning). The authors themselves frame the "shield" as a proposal [S21]. |
| 2 | **Ileostomy effluent** | what survives the small intestine | apple | 0–33% of apple-juice polyphenols in bags, n=11 [S28] | Ileostomy fluid itself hydrolyses polyphenol glycosides, so the sample keeps changing after collection [S29]. Subjects have had surgery, so their ileum may differ from an intact gut (reasoning). Small n [S28]. |
| 3 | **Hydrogen breath test** | carbohydrate that reached colonic bacteria | apple | fructose malabsorption testing [S34] | "Yet to be fully validated", with no apparent use under age 1 [S34]. It sees only gas-producing fermentation (reasoning). |
| 4 | **Wireless motility capsule** (pH and pressure pill) | gastric emptying, small-bowel and colon transit | apple, all | 215 healthy volunteers [S33] | Results shift with protocol (capsule before vs after meal), sex and country. Whole-gut and colon times cluster at 24 h steps, so treating them as continuous "is invalid" [S33]. A capsule is not food (reasoning). |
| 5 | **Pharmacokinetic studies** (plasma, saliva, urine time courses) | absorption, peak, half-life, clearance, metabolites | coffee, energy drink, alcohol | caffeine PK meta-analysis of 141 studies [S7]; ADH/CYP2E1 kinetics [S1] | Reporting is heterogeneous and smoking and OC use confound it [S7]. Mostly healthy adult volunteers (reasoning). |
| 6 | **Inpatient controlled-feeding RCT** | intake, weight, hormones, microbiota under control | UPF | Hall 2019, n=20 [S35]; Chassaing 2022, n=16 [S37] | Hall: free food, no choice, no washout or run-in, ward setting hard to generalise, cause not identified [S35]. Chassaing: n=7 on CMC, 11 days, and the protocol changed partway (first 3 participants differed) [S37]. |
| 7 | **Knockout / germ-free / RNAi animals** | whether a gene or the microbiota is necessary | coffee, UPF, cola | A2A deletion in nucleus accumbens shell abolishes caffeine arousal [S10]; germ-free mice immune to emulsifier effects [S36]; gut-KHK knockout [S22] | Species gap. Whole-body knockouts also block other organs (the GLUT5-KO liver problem) [S22]. Double KHK/ALDOB knockouts gave unexpected phenotypes [S22]. Mouse emulsifier dose was 1% in water or chow [S36]. |
| 8 | **Autopsy sampling; in vitro faecal fermentation** | SCFA in each gut region and blood; what bacteria make from a fibre | apple, dal-chawal | Cummings 1987 sudden-death autopsies within 4 h [S31]; pectin batch culture [S30] | Autopsy: post-mortem changes and unknown last meals (reasoning). In vitro: no host absorption, so the authors say human intervention studies are needed [S30]. |
| 9 | **Food composition databases** | what is in the food | apple, cola, dal-chawal | USDA FDC 171688, 174852 [S26][S27] | One sample set, and varieties differ (golden delicious vs generic apple values differ in FDC) [S27]. Per-can figures need a density assumption (derived). |
| 10 | **Genotype / case-control / GWAS** | which variants change metabolism or risk | alcohol, coffee | ALDH2*2 and oesophageal cancer, OR 3.7–18.1 [S2]; CYP1A2 heritability [S7]; ADORA2A loci [S8] | Association, not mechanism. Population-specific (East Asian ALDH2 data don't transfer to South Asians [S64]). Studies of ADH/ALDH2 and liver damage are "not conclusive" [S1]. |
| 11 | **Labels and manufacturer pages** | declared dose and ingredients | energy drink | Celsius 200 mg [S17] | Proprietary blends hide amounts [S17]. Retailer transcriptions may lag the can, and one retailer disclaims verification (search result). The manufacturer page shows the label only as an image [S16]. |
| 12 | **Classification-agreement surveys** | whether experts apply a definition the same way | UPF | NOVA κ 0.32–0.34 [S40] | French specialists only, online survey (reasoning; see the paper's methods [S40]). It tells you nothing about health effects. |
| 13 | **Pig ileal digestibility** (cannulated growing pigs) | true ileal amino-acid digestibility → DIAAS | dal-chawal | mung + millet blends [S42]; FAO's ranking of human > pig > rat [S41] | FAO: human ileal data "insufficient" and more human-pig-rat comparisons "urgently needed" [S41]. Pig diets aren't Indian meals (reasoning). |
| 14 | **Observational cohorts** (with DXA, FFQ) | associations in free-living people | cola | Framingham cola and BMD [S25] | FFQ recall and residual confounding. The authors say "additional research is needed to confirm" [S25]. |

**Cross-cutting rule for copy:** every journey step in an article gets a small method tag ("mouse", "human PK", "feeding trial", "cohort", "label"), drawn as an icon chip in the UI. Readers can then see at a glance which steps are human-measured.

## What Relish should do with this
- Build one shared "How we know" component (method chip + one-line limit) and reuse it across all seven journey articles and future ones.
- Add an atlas "Methods" mini-plate that links §1–§14, so the scientist track has a glossary.
- In the UPF and emulsifier copy, always pair the mouse result with the human n (7) and duration (11 days) [S36][S37].

## Open questions / what we could not verify
- Human fructose spill-over threshold (the mouse figure is ≥1 g/kg) [S21]: **UNRESOLVED**.
- DIAAS for rice + toor, masoor or moong dal as cooked in South Asia: **UNRESOLVED**.
- Sucralose absorption and excretion: not fetched, so **UNRESOLVED**.
- Capsule endoscopy (camera) vs wireless motility capsule: only WMC data were fetched. Camera capsule methods remain **UNRESOLVED** for this file.
- StatPearls chapters (blocked by reCAPTCHA) could replace several reviews once readable.

## Sources
See `../README.md` [S1]–[S64]. The sources cited here are S1, S2, S7, S8, S10, S16, S17, S21, S22, S25–S31, S33–S37, S40–S42 and S64.
