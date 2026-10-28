# Queen J: journeys at molecular resolution (audiences round 4, scientist track, 2026-10-28)

**Queen:** 17-audiences/j-journeys · **Workers:** none (queen worked alone, no agents spawned) · **Raw files:** 2

- `raw/article-outlines.md`: the seven proposed articles. Each has 3 sections of 4–5 steps, every step with its claim and source, plus a "How we know" box.
- `raw/how-we-know-methods.md`: the evidence methods (isotope tracers, ileostomy effluent, breath tests, wireless motility capsule, knockouts, feeding trials, pharmacokinetics, autopsy sampling, pig ileal assays, expert-agreement surveys). For each: what it measures, which journey uses it, and its limits.

**Audience:** "people who want every nitty-gritty step" (scientists, students, the curious). The voice stays Relish's: plain sentences, every claim cited, and no supplements recommended.

**Access note (method):** NCBI Bookshelf/StatPearls and www.ncbi.nlm.nih.gov pages returned a reCAPTCHA wall in this session, so StatPearls could not be read. We used PMC full text through NCBI E-utilities `efetch` and PubMed abstracts through `efetch rettype=abstract`, plus UniProt REST, USDA FoodData Central API, FDA, EFSA, CDC and NIAAA pages, and the FAO 2013 PDF. EFSA's Wiley journal pages returned 403, so EFSA numbers come from EFSA's own caffeine topic page. Each source's tag in Sources says whether we read the full text or only the abstract. About 40 fetches.

## Summary
Every journey runs through the same few gates: brush-border enzymes and transporters in the small intestine, first-pass handling by gut and liver, a signalling target, then fermentation of what escapes, and the kidney.

- **Sugar.** Sucrase-isomaltase (SI) splits sucrose. SGLT1 brings glucose and galactose into the enterocyte (fructose: "no interaction"). GLUT5 carries fructose, and GLUT2 releases the sugars into blood [S44][S45][S23].
- **Fructose.** Isotope tracing in mice shows the small intestine clears about 90% of low-dose fructose via ketohexokinase (KHK). Only doses of 1 g/kg or more spill over to the liver and the colon microbes [S21]. In the liver, KHK and aldolase B (ALDOB) feed fructose into fat-making pathways more readily than glucose does [S22][S48][S49].
- **Caffeine.** It is absorbed almost completely within about 45 min [S9]. CYP1A2 does 80–90% of its demethylation, to paraxanthine [S7]. It keeps you awake by blocking adenosine A2A receptors: the effect is lost in A2A knockout mice and when the receptor is deleted in the nucleus accumbens shell [S9][S10]. Adult half-life is about 2.5–4.5 h (one review) or about 5 h (another), rising to about 18 h by late pregnancy [S9][S14].
- **Alcohol.** ADH makes acetaldehyde and ALDH2 turns it into acetate, both reducing NAD+ to NADH. CYP2E1 (the MEOS) handles about 10% at low concentrations and more at high ones, and it is induced by chronic drinking [S1]. The redox shift inhibits fatty-acid oxidation [S1]. Under 10% leaves unchanged in breath, sweat and urine [S1]. The ALDH2*2 flush is East Asian, about 540 million people, and rare in South Asians [S2][S64].
- **What reaches the colon.** Apple polyphenols are mostly absorbed or changed in the small intestine: 0–33% reached ileostomy bags [S28]. Pectin and other escaped carbohydrate are fermented to acetate, propionate and butyrate. Autopsy sampling found SCFA 131 mmol/kg in the caecum and 375 µmol/L in portal blood [S31]. The SCFAs act on FFAR2 and FFAR3 [S58][S59].
- **Ultra-processed food.** The best mechanistic human trial (Hall 2019, n=20 inpatients) found +508 kcal/day and faster eating on an ultra-processed diet matched for presented nutrients [S35]. The emulsifier story is strong in mice: 1% CMC or P80 caused microbiota encroachment, and the effect needed microbes [S36]. In humans it is thinner: 7 people on 15 g/day CMC, with 2 showing encroachment [S37]. Experts agree poorly on which foods are ultra-processed (Fleiss κ about 0.32–0.34) [S40].
- **Dal-chawal.** Pepsin, trypsin, PepT1 (SLC15A1) and B0AT1 (SLC6A19) turn dal and rice protein into absorbed amino acids [S61][S62][S53][S54]. Lysine usually limits cereals, and pulses can make up for it [S42]. DIAAS needs true ileal digestibility, measured in humans or else in pigs [S41]. A measured DIAAS for rice + toor or masoor dal: **UNRESOLVED**. Cooling cooked rice for 24 h at 4 °C, then reheating, raised resistant starch from 0.64 to 1.65 g/100 g and lowered glycaemic response in 15 adults [S43].

**Proposals.** We propose seven "trace the journey" articles, each with a "How we know" box. The headline lesson of the evidence ladder: mouse mechanism plus a small human signal is not the same thing as proof.

## Already in the atlas (what to link)
Grepped ids only; we did not read whole files.

| Journey | Atlas `pathways.json` | Atlas `cells.json` | Atlas `body-b.json` | Existing articles / research |
|---|---|---|---|---|
| Apple | `glycolysis`, `gluconeogenesis` (fructose carbons → glucose) | `enterocyte`, `hepatocyte` | `gut` (fiber), `liver` | nutrient `fiber` (`nutrients-bioactives.json`) |
| Coffee / caffeine | none (no xenobiotic pathway exists; a gap) | `hepatocyte` | `brain`, `liver`, `kidneys` | `chai-and-coffee-math` (already cites FDA "Spilling the Beans" and Drake 2013); `research/09-innovation-frontier/raw/south-asian-pharmacogenomics-of-food.md` (CYP1A2*1F frequencies) |
| Cola | `glycolysis`, `glycogen`, `pyruvate-dehydrogenase`, `bone-mineralization` | `enterocyte`, `hepatocyte` | `pancreas`, `liver` | `drinks-first`, `after-dinner-meetha` |
| Alcohol | `tca-cycle` (acetate → acetyl-CoA), `beta-oxidation` (inhibited), `ketogenesis` | `hepatocyte` | `liver`, `stomach`, `brain` | `dry-month-plate`, `fatty-liver`, `after-a-bad-night`; ALDH2/ADH1B notes in `research/09-innovation-frontier/raw/south-asian-pharmacogenomics-of-food.md` |
| Energy drink | none | `hepatocyte` | `heart`, `brain` | `chai-and-coffee-math`, `finals-season` |
| Ultra-processed food | none | `enterocyte` | `gut` | `belly-fat-truth`; myths in `myths.json` (grep "ultra-processed") |
| Dal-chawal | `urea-cycle`, `glycolysis`, `glycogen`, `nucleotide-synthesis` | `enterocyte`, `hepatocyte` | `gut`, `pancreas`, `liver` | planner recipes `recipes-south-asian.json`; `dal-smells-off` (rice-safety rule) |

**Gap to fill in the atlas.** There is no "xenobiotic / phase I–II" pathway card (CYP1A2, CYP2E1, ADH, ALDH2, glucuronidation) and no "colonic fermentation / SCFA" pathway card. Both journeys need them. Sibling queens: `q-side-quests-sleep` and `s-sleep-unknowns-funding` have sleep slugs (`sleep-is-training`, `stress-sleep`) that the caffeine and alcohol journeys should link to, and `m-drugs-and-food` should own the drug interactions with CYP1A2 and CYP2E1.

## Journeys

### 1. An apple (one medium, 182 g)
Per 100 g (USDA FDC 171688): fructose 5.9 g, glucose 2.43 g, sucrose 2.07 g, total fibre 2.4 g [S27]. So one medium apple has about 10.7 g fructose, 4.4 g glucose, 3.8 g sucrose and 4.4 g fibre (our arithmetic).

| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| Chew; saliva hydrolyses some polyphenol glycosides | phloretin and quercetin β-glycosides | mouth | minutes | ex vivo saliva incubation (5 min) | [S29] |
| Stomach breaks procyanidin B2 down to (−)-epicatechin | procyanidin B2 | stomach | hours | simulated gastric juice (4 h) | [S29] |
| Sucrose split into glucose + fructose | SI (sucrase-isomaltase) | small intestine brush border | after gastric emptying | enzyme biochemistry (UniProt) | [S44] |
| Glucose in via SGLT1; fructose in via GLUT5; both out to blood via GLUT2 (GLUT5 also basolateral) | SLC5A1, SLC2A5, SLC2A2 | enterocyte | after gastric emptying | transporter biochemistry; *Glut5* loss-of-function mice | [S23][S22][S45][S47][S46] |
| Low-dose fructose largely converted in the gut wall to glucose, lactate and glycerate; ≥1 g/kg overwhelms it | KHK | small intestine → portal vein | first pass | ¹³C isotope tracing + mass spec, **mice** | [S21][S48] |
| Excess free fructose (more fructose than glucose) can reach the colon; "apple juice diarrhoea" in children | GLUT5 developmentally regulated (animal data) | small intestine → colon | hours | H₂ breath test (not validated under age 1) | [S34] |
| Most polyphenols absorbed or metabolised in small intestine; 0–33% of dose reached the ileostomy bag, peaking at 2 h | phloretin glucuronide in effluent | ileum | 1–8 h | ileostomy effluent, n=11, 1 L cloudy apple juice | [S28] |
| Phase II conjugates in serum and urine (5.3% and 3.5% of intake as parent compounds); 19.5% of intake as phenolic and hippuric acids in urine | glucuronides, hippuric acid | liver → kidney | 8 h serum, 24 h urine | human PK after 1 L juice; rat hepatocytes | [S29] |
| Pectin (soluble) and cellulose and hemicellulose (insoluble) reach the colon; pectin fermented to acetate, propionate and butyrate | pectin; *Bacteroides*, clostridia, bifidobacteria | colon | hours to a day or more | in vitro faecal batch culture | [S30] |
| SCFA highest in caecum (131 mmol/kg) falling to 80 in descending colon; butyrate taken up by colonocytes, propionate by liver | acetate, propionate, butyrate | caecum → portal → liver | continuous | autopsy of sudden-death victims within 4 h | [S31] |
| SCFAs signal via GPCRs, inhibit HDACs, serve as fuel | FFAR2, FFAR3 | gut, immune cells, fat | ongoing | review of mechanism | [S32][S58][S59] |
| Colon transit varies by sex, protocol and country; values cluster at 24 h intervals | none | colon | ~1 day or more; females longer by a median of 104 min | wireless motility capsule, n=215 | [S33] |

### 2. A cup of coffee (caffeine)
| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| Absorbed almost fully; peak blood level 15 min to 2 h | caffeine | stomach and small intestine | ~45 min | human PK | [S9] |
| "Negligible first-pass metabolism"; distributes in total body water, crosses membranes | none | blood, all tissues | minutes | PK review | [S7][S9] |
| Crosses the placenta, so fetal levels are similar to the mother's | none | placenta | as in blood | human PK review | [S14] |
| Blocks adenosine A1 and A2A receptors; wake effect needs A2A in nucleus accumbens shell | ADORA1, ADORA2A | brain | while levels are high | Cre/loxP knockout mice; shRNA in rats; A1-KO vs A2A-KO | [S10][S9][S51][S52] |
| PDE inhibition needs ~20× more caffeine than adenosine block | phosphodiesterases | n/a | n/a | pharmacology | [S9] |
| Demethylated to paraxanthine (80–90%), plus theobromine and theophylline | CYP1A2 | liver | hours | probe-drug PK; CYP1A2 phenotyping | [S7][S50] |
| ~95% of systemic clearance via hepatic CYP1A2; 5–6-fold variation between people; NAT2 also polymorphic | CYP1A2, NAT2 | liver | n/a | twin studies (89% of AUC variance genetic, excluding smokers and OC users); PK meta-analysis | [S7][S8] |
| Smoking speeds clearance; oral contraceptives slow it, at every dose | CYP1A2 induction / inhibition | liver | n/a | stratified PK meta-analysis of 141 studies | [S7] |
| Half-life ~2.5–4.5 h (adult range, one review) or ~5 h (another); ~18 h by week 38 of pregnancy | none | none | hours | PK studies | [S9][S14] |
| 400 mg 6 h before bed still disturbs sleep | none | brain | 0, 3 and 6 h pre-bed all significant | RCT crossover, home sleep monitor | [S11] |
| Metabolites in urine; only a minute fraction unchanged | paraxanthine etc. | kidney | 24 h+ | PK | [S9] |
| GWAS loci and ADORA2A variants affect intake, sleep and anxiety | ADORA2A | brain | n/a | genetic association | [S8] |

### 3. A can of cola (12 fl oz)
Per 100 g (USDA FDC 174852): fructose 5.84 g, glucose 4.1 g, sucrose 0 g, caffeine 9 mg, phosphorus 9 mg [S26]. At about 370 g per can (our density assumption), that is roughly 37 g sugars (about 59% fructose) and about 33 mg caffeine. The zero sucrose and the fructose share fit HFCS-55, the form FDA says is used mainly in soft drinks [S24]. That fit is our inference, not a label claim.

| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| HFCS is free glucose + fructose (55% fructose in HFCS-55); sucrose is 1:1 bonded and needs SI | none; SI for sucrose | gut | n/a | FDA definitions; UniProt | [S24][S44] |
| Glucose in via SGLT1 (Km ~0.5 mM), fructose via GLUT5 (Km ~6 mM); GLUT2 Km for glucose ~17 mM | SLC5A1, SLC2A5, SLC2A2 | small intestine | minutes | transporter kinetics | [S23] |
| Glucose sensed by glucokinase in β-cells and liver (low-affinity, works "only when glucose is abundant") → insulin | GCK, SLC2A2 | pancreas, liver | minutes | enzyme biology | [S60][S46] |
| ~37 g sugars in a can is on the order of 0.5 g/kg for a 70 kg adult (our arithmetic). Whether it crosses the ≥1 g/kg mouse spill-over threshold in humans: **UNRESOLVED** | KHK | gut → liver | first pass | isotope tracing, mice only | [S21] |
| Hepatic fructose → F1P → trioses; fructose drives de novo lipogenesis more than glucose | KHK-C, ALDOB, ChREBP | liver | hours | KO mice and reviews; liver transporter "remains controversial" | [S22][S48][S49] |
| Caffeine follows journey 2 at ~33 mg per can | CYP1A2 | liver, brain | hours | as above | [S26][S7] |
| Phosphoric acid: cola, not other sodas, linked with 3.7% lower femoral-neck BMD in women; total P not higher, Ca:P ratio lower | H₃PO₄ | bone | years | observational (Framingham, n=2,538, DXA + FFQ); confounding possible | [S25] |

### 4. Alcohol (one US standard drink = about 14 g ethanol)
| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| Standard drink: 14 g; 12 oz beer 5%, 5 oz wine 12%, 1.5 oz spirits 40% | ethanol | none | n/a | NIAAA definition | [S4] |
| Some first-pass oxidation in the stomach (ADH). Lower in fasting and in women, but its overall significance "is controversial" | gastric ADH | stomach | before absorption | human PK; fed vs fasted | [S1] |
| Ethanol → acetaldehyde, NAD+ → NADH | ADH1B, ADH1C (class I ADH) | liver | ~7 g/h on average | enzyme kinetics; human elimination | [S1] |
| Acetaldehyde → acetate, NAD+ → NADH. ALDH2*2 (Glu→Lys) heterozygotes keep under 1/100 of the activity; homozygotes are "virtual abstainers" | ALDH2 | liver mitochondria | n/a | genotype studies; case-control (ESCC OR 3.7–18.1 in heterozygote drinkers) | [S1][S2] |
| MEOS: CYP2E1 (Km 10 mM vs ADH ~1 mM) is ~10% of capacity at low BAC, more at high BAC; induced by chronic drinking; makes ROS | CYP2E1 | liver (perivenous zone) | n/a | microsomal biochemistry; induction studies | [S1] |
| Catalase oxidises some ethanol, notably in the brain | catalase | brain peroxisomes | n/a | catalase-inhibitor studies | [S1] |
| Lower NAD+/NADH inhibits glycolysis, the TCA cycle, PDH, fatty-acid oxidation and gluconeogenesis, and favours ketogenesis | NADH | liver | while ethanol is present | redox-ratio measurements (lactate/pyruvate, βOHB/AcAc) | [S1] |
| Acetate leaves the liver and is activated to acetyl-CoA in peripheral tissues | acetyl-CoA | muscle, heart, brain | hours | metabolic studies | [S1] |
| Under 10% leaves unchanged in breath, sweat and urine; blood:breath ratio ~2100:1 | ethanol | lung, kidney | n/a | breathalyser physiology | [S1] |
| Vasopressin suppressed → more urine | AVP | brain → kidney | while drinking | physiology | [S6] |
| Sleep: falls asleep faster, more slow-wave sleep in the first half; second half disrupted; first REM delayed; total REM lower at moderate to high doses | none | brain | night | review of PSG studies in healthy volunteers | [S3][S6] |
| Flushing variant ALDH2*2: ~36% of East Asians flush; ≥540 M ALDH2-deficient people worldwide | ALDH2 rs671 | none | n/a | population genetics | [S2] |
| South Asians: ALDH2*2 rare; East Asian ADH1B*47His negligible; ADH1C*349Ile is the common functional variant | ADH1C | none | n/a | Indian ADH genotyping (sources verified in round-3 file) | [S64] |

### 5. An energy drink (Celsius Sparkling Orange, 12 fl oz, as labelled)
Retailer label transcription: caffeine 200 mg, 10 kcal, 0 g sugar. Ingredients include taurine, guarana seed extract, caffeine, green tea extract, glucuronolactone (as seen on the search result listing), ginger root extract, sucralose and B vitamins. Warnings: "Do not exceed (2) servings per day", and not recommended for under-18s or for pregnant or nursing women [S17]. The manufacturer FAQ confirms the blend (green tea EGCG, caffeine, guarana, taurine, ginger) and the warnings, but gives no mg figure [S16]. The manufacturer's product page labels the drink a "Clinically Proven Dietary Supplement" and shows the label only as an image [S16 note]. Facts only, no brand judgement.

| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| Caffeine dose = 200 mg, the EFSA single-dose level with no safety concern for healthy adults, and half the 400 mg/day FDA/EFSA adult figure | caffeine | none | per can | label + agency guidance | [S17][S13][S12] |
| Guarana seeds contain up to 6% caffeine, so guarana adds caffeine. Whether the "200 mg" total includes guarana caffeine: **UNRESOLVED** (Giant Food states "total caffeine", but we did not read the can) | caffeine | none | n/a | phytochemistry review | [S20][S19] |
| Green tea extract (label: EGCG) also supplies caffeine and catechins. Its amount is not disclosed (proprietary blend) | EGCG | gut | n/a | label | [S17] |
| Absorption, CYP1A2 clearance and A2A block as in journey 2; at a 2.5–5 h half-life, about half of a 200 mg dose remains several hours later | CYP1A2, ADORA2A | liver, brain | hours | PK | [S9][S7] |
| Taurine and glucuronolactone: EFSA 2009 found "not of safety concern" at the levels used then; it did not evaluate the drinks themselves | taurine | none | n/a | EFSA ANS opinion (via trade press; primary opinion not fetched) | [S18] |
| EFSA: other energy-drink constituents at usual levels would not change the safety of single caffeine doses up to 200 mg; alcohol up to ~0.65 g/kg also would not | none | none | n/a | EFSA 2015 | [S13] |
| Sucralose: sweet taste without sugar. Its metabolic fate: **UNRESOLVED** in this pass (not fetched; do not state) | sucralose | none | n/a | none | none |
| Teens: AAP says caffeine and other stimulants "have no place in the diet of children and adolescents"; EFSA's level is 3 mg/kg/day. For a 50 kg teen that is 150 mg, under one can (our arithmetic) | caffeine | none | n/a | clinical report; risk assessment | [S15][S13] |

### 6. Ultra-processed food, molecularly
| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| Definition: NOVA group 4 = industrial formulations made by fractioning and modifying foods and adding "cosmetic" additives (flavours, emulsifiers, sweeteners, thickeners) or substances rarely used in kitchens (HFCS, hydrolysed protein) | none | none | n/a | definition paper | [S38] |
| The definition is contested: low expert agreement (Fleiss κ 0.32 marketed foods, 0.34 generic foods; n≈160–177 specialists); critics say it is too broad for guidelines | none | none | n/a | online classification survey; commentary | [S40][S39] |
| Food matrix and texture: faster eating (17 kcal/min more) on the UPF diet; eating-rate differences correlated with intake differences | none | mouth → gut | per meal | inpatient RCT crossover, 20 adults, 14 days per diet | [S35] |
| +508 ± 106 kcal/day ad libitum; +0.9 kg on UPF vs −0.9 kg on unprocessed; PYY higher and ghrelin lower on unprocessed | PYY, ghrelin | gut → brain | days | same RCT; doubly labelled water; hormones | [S35] |
| Emulsifiers (mouse): 1% CMC or P80 thinned the mucus barrier distance, caused microbiota encroachment, low-grade inflammation and metabolic syndrome; none in germ-free mice; transferable by faecal transplant | CMC, P80; Lcn-2; TLR5, IL10 KO mice | colon | weeks | mouse feeding, germ-free, FMT | [S36] |
| Emulsifiers (human): 15 g/day CMC for 11 days (n=7 vs 9), double-blind controlled feeding. Modestly more abdominal discomfort, lower microbiota diversity, lower faecal SCFA and free amino acids; encroachment in 2 of 7 | CMC | colon | 11 days | inpatient controlled feeding + biopsies | [S37] |
| HFCS and hydrogenated oils are NOVA markers. The fructose journey (journey 3) applies to HFCS | KHK | gut, liver | as journey 3 | as journey 3 | [S38][S21] |

### 7. A bowl of dal-chawal
| step | molecule / gene | organ | timing | how we know | source |
|---|---|---|---|---|---|
| Salivary amylase starts starch digestion → maltose, isomaltose, dextrins | AMY1A | mouth | seconds to minutes | enzyme biochemistry | [S55] |
| Pepsin cleaves dal and rice proteins (broad specificity; Phe and Leu preferred) | PGA3 | stomach | ~hours (gastric emptying) | enzyme biochemistry | [S61] |
| Pancreatic amylase continues starch; trypsin and other proteases cut peptides | AMY2A, PRSS1 | duodenum | after gastric emptying | enzyme biochemistry | [S56][S62] |
| Brush border: maltase-glucoamylase and sucrase-isomaltase finish starch to glucose | MGAM, SI | jejunum | minutes | enzyme biochemistry | [S57][S44] |
| Glucose via SGLT1 → GLUT2 → portal blood → glucokinase / insulin | SLC5A1, SLC2A2, GCK | enterocyte, liver, β-cell | 15–120 min | transporter biology | [S45][S46][S60] |
| Di- and tripeptides via PepT1 (H⁺-coupled); neutral amino acids via B0AT1 (Na⁺-coupled, needs ACE2 in intestine) | SLC15A1, SLC6A19 | enterocyte | after gastric emptying | transporter biology | [S53][S54] |
| Protein quality: DIAAS uses true ileal digestibility of each indispensable amino acid, measured in humans, else growing pigs, else rats; "reactive lysine" for heat-damaged foods; cut-offs e.g. ≥100 excellent, 75–99 good | lysine (cereals), sulfur amino acids (some pulses) | ileum | n/a | FAO expert consultation | [S41] |
| Complementarity: lysine first-limiting in cereals and most pulses tested; mung + millet blend; mung and adzuki "good" (>75) for older children and adults | lysine | ileum | n/a | ileal-cannulated growing pigs | [S42] |
| DIAAS of rice + toor, masoor or moong dal as eaten in South Asia | none | none | n/a | **UNRESOLVED** (no measured study fetched) | none |
| Leftover rice: cooling 24 h at 4 °C, then reheating, raised resistant starch 0.64 → 1.65 g/100 g; glycaemic AUC 152 → 125 mmol·min/L (p=0.047, n=15) | retrograded amylose | small intestine → colon | next day | lab assay + randomised crossover | [S43] |
| Resistant starch escapes to the colon → SCFA as in journey 1 | acetate, propionate, butyrate | colon | hours | autopsy SCFA; reviews | [S31][S32] |
| Nitrogen from amino acids not used for protein goes to urea | urea cycle | liver → kidney | hours | link atlas `urea-cycle` | atlas |

## Proposed articles
| slug | title (≤7 words) | audience | key claims |
|---|---|---|---|
| `journey-of-an-apple` | One apple, mouth to colon | people who want every nitty-gritty step | SI/SGLT1/GLUT5/GLUT2 handoffs [S23]; gut clears ~90% of low-dose fructose (mice) [S21]; 0–33% of polyphenols reach the ileum [S28]; pectin → SCFA; caecum SCFA 131 mmol/kg [S30][S31]; transit varies, clusters at 24 h [S33] |
| `journey-of-caffeine` | Where your coffee goes, hour by hour | same | ~45 min absorption, peak 15 min–2 h [S9]; CYP1A2 makes 80–90% paraxanthine [S7]; A2A knockouts lose the wake effect [S10]; half-life 2.5–5 h, ~18 h late pregnancy [S9][S14]; 6 h pre-bed still disturbs sleep [S11] |
| `journey-of-a-cola` | A can of cola, molecule by molecule | same | HFCS-55 vs sucrose [S24]; ~37 g sugars, ~33 mg caffeine per can (derived) [S26]; glucokinase → insulin [S60]; KHK-ALDOB lipogenesis [S22]; cola-BMD association, observational [S25] |
| `journey-of-alcohol` | Alcohol's two-step trip through your liver | same; adults only (21+ framing) | ADH → ALDH2 → acetate, NADH [S1]; CYP2E1 ~10% low BAC, induced [S1]; ~7 g/h [S1]; flush is East Asian [S2][S64]; sleep second-half disruption [S3]; no "safe start" message [S5] |
| `journey-of-an-energy-drink` | What's inside an energy drink can | same; 18+ | 200 mg caffeine per label [S17]; EFSA 200 mg single / 400 mg day [S13]; guarana is caffeine [S20]; taurine EFSA 2009 [S18]; AAP: no place for teens [S15] |
| `journey-of-ultra-processed-food` | Ultra-processed food, from matrix to microbes | same | NOVA definition [S38] + κ 0.32 disagreement [S40]; Hall +508 kcal/day, faster eating [S35]; emulsifiers: mouse strong, human n=7 [S36][S37] |
| `journey-of-dal-chawal` | Dal-chawal, from pressure cooker to amino acids | same | pepsin/trypsin/PepT1/B0AT1 [S61][S62][S53][S54]; DIAAS = ileal, pig fallback [S41]; lysine complementarity [S42]; cooled rice RS 0.64 → 1.65 g [S43]; rice DIAAS for desi dals UNRESOLVED |

Full outlines (3 sections × 4–5 steps + "How we know") are in `raw/article-outlines.md`.

## Safety notes
- **Alcohol.** CDC: if you don't drink, "don't start for any reason". No alcohol for anyone under 21, anyone pregnant or who might be, people with certain liver disease or on interacting medicines, or people in recovery [S5]. Moderation is ≤2 drinks a day for men and ≤1 for women, and even that "may carry health risks" [S5]. A US drink is 14 g [S4]. On average the liver clears about 7 g/h [S1], so one standard drink takes about 2 h. Cederbaum equates 7 g/h with "about one drink per hr", using a smaller drink unit, so use 14 g [S4] in copy. Acetaldehyde is a mutagen and animal carcinogen [S2]. The alcohol article must carry the referral line and the lapse ≠ relapse framing used in `dry-month-plate`. Never present alcohol as a sleep aid: the second half of the night fragments [S3][S6]. CYP2E1 induction changes drug metabolism [S1], so link `m-drugs-and-food`.
- **Caffeine and teens.** AAP: stimulants in energy drinks "have no place in the diet of children and adolescents" [S15]. FDA: "medical experts advise against energy drinks for children and teens", and no caffeine under age 2 [S12]. EFSA: 3 mg/kg/day for children and adolescents [S13]. One 200 mg can is over that for anyone under about 67 kg (our arithmetic), and the label itself says not for under-18s [S17]. Powdered or concentrated caffeine can be lethal; seizures have been reported around 1,200 mg taken rapidly [S12]. The finder should route teen energy-drink queries to the safety copy first.
- **Caffeine and pregnancy.** EFSA: up to 200 mg/day raises no safety concerns for the fetus [S13]. FDA: talk to your provider [S12]. Caffeine crosses the placenta, and its half-life climbs to about 18 h by week 38 [S14]. James 2021 (BMJ EBM) argues for avoidance, a minority position to present as debate, not rule [S14]. ACOG's page returned HTTP 402, so ACOG's 200 mg figure is **UNRESOLVED** here; do not cite it without fetching.
- **Energy drinks with alcohol.** EFSA judged that alcohol up to ~0.65 g/kg doesn't change the safety of single caffeine doses up to 200 mg and that caffeine is "unlikely to mask" intoxication at those levels [S13]. Do not turn this into an endorsement. The alcohol rules above still apply.
- **Leftover rice.** Sonia 2015's "test rice I" sat 10 h at room temperature [S43]. That breaks Relish's own 2-hour rule and the *B. cereus* guidance (`research/14-off-the-rails/k-kitchen`, `dal-smells-off`). The article may only describe the fridge-cooled arm (cool fast, refrigerate within 2 h, reheat once until steaming).
- **Fructose malabsorption.** H₂ breath testing has "no apparent diagnostic utility" under age 1 [S34]. Symptoms after apple juice in toddlers mean a paediatrician, not self-testing.
- **No supplements.** Celsius's own page calls the product a dietary supplement [S16]. The article describes the label and does not recommend it or any "metabolism" product. No calorie counting in the UPF article; show the Hall data as a mechanism, not a target.

## Sources
Tags: **full** = PMC full text read via E-utilities; **abstract** = PubMed abstract read; **page** = web page fetched; **API** = database record fetched.

- [S1] Cederbaum AI. Alcohol metabolism. Clin Liver Dis 2012;16(4):667-685. https://doi.org/10.1016/j.cld.2012.08.002 (review; full, PMC3484320)
- [S2] Brooks PJ, Enoch MA, Goldman D, Li TK, Yokoyama A. The alcohol flushing response: an unrecognized risk factor for esophageal cancer from alcohol consumption. PLoS Med 2009;6(3):e1000050. https://doi.org/10.1371/journal.pmed.1000050 (essay/review; full, PMC2659709)
- [S3] Ebrahim IO, Shapiro CM, Williams AJ, Fenwick PB. Alcohol and sleep I: effects on normal sleep. Alcohol Clin Exp Res 2013;37(4):539-549. https://doi.org/10.1111/acer.12006 (qualitative review; abstract)
- [S4] NIAAA. What is a standard drink? https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink (page)
- [S5] CDC. Moderate alcohol use. https://www.cdc.gov/alcohol/about-alcohol-use/moderate-alcohol-use.html (page)
- [S6] NIAAA. Hangovers fact sheet. https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/hangovers (page)
- [S7] Grzegorzewski J, et al. Pharmacokinetics of caffeine: a systematic analysis of reported data for application in metabolic phenotyping and liver function testing. Front Pharmacol 2021;12:752826. https://doi.org/10.3389/fphar.2021.752826 (systematic PK analysis; full, PMC8914174)
- [S8] Nehlig A. Interindividual differences in caffeine metabolism and factors driving caffeine consumption. Pharmacol Rev 2018;70(2):384-411. https://doi.org/10.1124/pr.117.014407 (review; abstract)
- [S9] Malviya AK, Saranlal AM, Mulchandani M, Gupta A. Caffeine – essentials for anaesthesiologists: a narrative review. J Anaesthesiol Clin Pharmacol 2023;39(4):528-538. https://doi.org/10.4103/joacp.joacp_285_22 (narrative review; full, PMC10805209)
- [S10] Lazarus M, et al. Arousal effect of caffeine depends on adenosine A2A receptors in the shell of the nucleus accumbens. J Neurosci 2011;31(27):10067-10075. https://doi.org/10.1523/JNEUROSCI.6730-10.2011 (knockout + RNAi, rodents; abstract)
- [S11] Drake C, Roehrs T, Shambroom J, Roth T. Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. J Clin Sleep Med 2013;9(11):1195-1200. https://doi.org/10.5664/jcsm.3170 (RCT crossover; abstract)
- [S12] FDA. Spilling the beans: how much caffeine is too much? https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much (page)
- [S13] EFSA. Caffeine (topic page summarising the 2015 Scientific Opinion). https://www.efsa.europa.eu/en/topics/topic/caffeine (page; the full opinion at doi 10.2903/j.efsa.2015.4102 returned 403)
- [S14] James JE. Maternal caffeine consumption and pregnancy outcomes: a narrative review with implications for advice to mothers and mothers-to-be. BMJ Evid Based Med 2021;26(3):114-115. https://doi.org/10.1136/bmjebm-2020-111432 (narrative review, advocacy position; full, PMC8165152)
- [S15] AAP Committee on Nutrition and Council on Sports Medicine and Fitness. Sports drinks and energy drinks for children and adolescents: are they appropriate? Pediatrics 2011;127(6):1182-1189. https://doi.org/10.1542/peds.2011-0965 (clinical report; abstract)
- [S16] Celsius. Frequently asked questions; product page. https://www.celsius.com/frequently-asked-questions/ and https://www.celsius.com/products/celsius/ (manufacturer pages; no mg figures given)
- [S17] Giant Food. Celsius Live Fit Sparkling Orange Energy Drink, 12 oz can, product listing with label data. https://giantfoodstores.com/groceries/product/celsius-live-fit-sparkling-orange-energy-drink-12-oz-can/260234 (retailer label transcription; check the can before publishing)
- [S18] NutraIngredients (2009-02-12). EFSA backs energy drink ingredients. https://www.nutraingredients.com/Article/2009/02/12/EFSA-backs-energy-drink-ingredients/ (trade press on EFSA Journal 2009;935; primary opinion not fetched, so cite the conclusion only)
- [S19] Patrick M, Kim HA, Oketch-Rabah H, et al. Safety of guarana seed as a dietary ingredient: a review. J Agric Food Chem 2019;67(41):11281-11287. https://doi.org/10.1021/acs.jafc.9b03781 (review; abstract)
- [S20] Schimpl FC, da Silva JF, Gonçalves JF, Mazzafera P. Guarana: revisiting a highly caffeinated plant from the Amazon. J Ethnopharmacol 2013;150(1):14-31. https://doi.org/10.1016/j.jep.2013.08.023 (review; abstract)
- [S21] Jang C, et al. The small intestine converts dietary fructose into glucose and organic acids. Cell Metab 2018;27(2):351-361.e3. https://doi.org/10.1016/j.cmet.2017.12.016 (isotope tracing, mice; abstract)
- [S22] Zhao M, Lone J, Reghupaty S, Linde-Garelli KY, Svensson KJ. Progress in understanding the regulation of glucose and fructose metabolism. Annu Rev Nutr 2025;45:93-114. https://doi.org/10.1146/annurev-nutr-111824-012939 (review; full, PMC12353360)
- [S23] Koepsell H. Glucose transporters in the small intestine in health and disease. Pflugers Arch 2020;472(9):1207-1248. https://doi.org/10.1007/s00424-020-02439-5 (review; full, PMC7462918)
- [S24] FDA. High fructose corn syrup questions and answers. https://www.fda.gov/food/food-additives-petitions/high-fructose-corn-syrup-questions-and-answers (page)
- [S25] Tucker KL, Morita K, Qiao N, Hannan MT, Cupples LA, Kiel DP. Colas, but not other carbonated beverages, are associated with low bone mineral density in older women: the Framingham Osteoporosis Study. Am J Clin Nutr 2006;84(4):936-942. https://doi.org/10.1093/ajcn/84.4.936 (cohort, cross-sectional; abstract)
- [S26] USDA FoodData Central, SR Legacy 174852: Beverages, carbonated, cola, regular. https://fdc.nal.usda.gov/food-details/174852/nutrients (API)
- [S27] USDA FoodData Central, SR Legacy 171688: Apples, raw, with skin. https://fdc.nal.usda.gov/food-details/171688/nutrients (API)
- [S28] Kahle K, Kraus M, Scheppach W, Richling E. Colonic availability of apple polyphenols: a study in ileostomy subjects. Mol Nutr Food Res 2005;49(12):1143-1150. https://doi.org/10.1002/mnfr.200500132 (ileostomy human study, n=11; abstract)
- [S29] Kahle K, et al. Intestinal transit and systemic metabolism of apple polyphenols. Eur J Nutr 2011;50(7):507-522. https://doi.org/10.1007/s00394-010-0157-0 (ex vivo + human PK; abstract)
- [S30] Koutsos A, et al. Effects of commercial apple varieties on human gut microbiota composition and metabolic output using an in vitro colonic model. Nutrients 2017;9(6):533. https://doi.org/10.3390/nu9060533 (in vitro; full, PMC5490512)
- [S31] Cummings JH, Pomare EW, Branch WJ, Naylor CP, Macfarlane GT. Short chain fatty acids in human large intestine, portal, hepatic and venous blood. Gut 1987;28(10):1221-1227. https://doi.org/10.1136/gut.28.10.1221 (autopsy sampling; abstract)
- [S32] Koh A, De Vadder F, Kovatcheva-Datchary P, Bäckhed F. From dietary fiber to host physiology: short-chain fatty acids as key bacterial metabolites. Cell 2016;165(6):1332-1345. https://doi.org/10.1016/j.cell.2016.05.041 (review; abstract)
- [S33] Wang YT, et al. Regional gastrointestinal transit and pH studied in 215 healthy volunteers using the wireless motility capsule. Aliment Pharmacol Ther 2015;42(6):761-772. https://doi.org/10.1111/apt.13329 (WMC cohort; abstract)
- [S34] Jones HF, Butler RN, Moore DJ, Brooks DA. Developmental changes and fructose absorption in children: effect on malabsorption testing and dietary management. Nutr Rev 2013;71(5):300-309. https://doi.org/10.1111/nure.12020 (review; abstract)
- [S35] Hall KD, et al. Ultra-processed diets cause excess calorie intake and weight gain: an inpatient randomized controlled trial of ad libitum food intake. Cell Metab 2019;30(1):67-77.e3. https://doi.org/10.1016/j.cmet.2019.05.008 (inpatient RCT crossover, n=20; full, PMC7946062)
- [S36] Chassaing B, et al. Dietary emulsifiers impact the mouse gut microbiota promoting colitis and metabolic syndrome. Nature 2015;519(7541):92-96. https://doi.org/10.1038/nature14232 (mouse; full, PMC4910713)
- [S37] Chassaing B, et al. Randomized controlled-feeding study of dietary emulsifier carboxymethylcellulose reveals detrimental impacts on the gut microbiota and metabolome. Gastroenterology 2022;162(3):743-756. https://doi.org/10.1053/j.gastro.2021.11.006 (double-blind controlled feeding, n=16; full, PMC9639366)
- [S38] Monteiro CA, et al. Ultra-processed foods: what they are and how to identify them. Public Health Nutr 2019;22(5):936-941. https://doi.org/10.1017/S1368980018003762 (commentary/definition; abstract, PMC10260459)
- [S39] Gibney MJ, Forde CG, Mullally D, Gibney ER. Ultra-processed foods in human health: a critical appraisal. Am J Clin Nutr 2017;106(3):717-724. https://doi.org/10.3945/ajcn.117.160440 (critical commentary; abstract)
- [S40] Braesco V, et al. Ultra-processed foods: how functional is the NOVA system? Eur J Clin Nutr 2022;76(9):1245-1253. https://doi.org/10.1038/s41430-022-01099-1 (classification-agreement survey; full, PMC9436773)
- [S41] FAO. Dietary protein quality evaluation in human nutrition: report of an FAO Expert Consultation. FAO Food and Nutrition Paper 92, Rome 2013. https://www.fao.org/ag/humannutrition/35978-02317b979a686a57aa4593304ffc17f06.pdf (expert report; PDF read)
- [S42] Han F, Moughan PJ, Li J, Stroebinger N, et al. The complementarity of amino acids in cooked pulse/cereal blends and effects on DIAAS. Plants (Basel) 2021;10(10):1999. https://doi.org/10.3390/plants10101999 (ileal-cannulated pigs; full, PMC8541063)
- [S43] Sonia S, Witjaksono F, Ridwan R. Effect of cooling of cooked white rice on resistant starch content and glycemic response. Asia Pac J Clin Nutr 2015;24(4):620-625. https://doi.org/10.6133/apjcn.2015.24.4.13 (lab assay + crossover, n=15; abstract)
- [S44] UniProt P14410 SI, sucrase-isomaltase. https://www.uniprot.org/uniprotkb/P14410 (API)
- [S45] UniProt P13866 SLC5A1, SGLT1. https://www.uniprot.org/uniprotkb/P13866 (API)
- [S46] UniProt P11168 SLC2A2, GLUT2. https://www.uniprot.org/uniprotkb/P11168 (API)
- [S47] UniProt P22732 SLC2A5, GLUT5. https://www.uniprot.org/uniprotkb/P22732 (API)
- [S48] UniProt P50053 KHK, ketohexokinase. https://www.uniprot.org/uniprotkb/P50053 (API)
- [S49] UniProt P05062 ALDOB, aldolase B. https://www.uniprot.org/uniprotkb/P05062 (API)
- [S50] UniProt P05177 CYP1A2. https://www.uniprot.org/uniprotkb/P05177 (API)
- [S51] UniProt P29274 ADORA2A. https://www.uniprot.org/uniprotkb/P29274 (API)
- [S52] UniProt P30542 ADORA1. https://www.uniprot.org/uniprotkb/P30542 (API)
- [S53] UniProt P46059 SLC15A1, PepT1. https://www.uniprot.org/uniprotkb/P46059 (API)
- [S54] UniProt Q695T7 SLC6A19, B0AT1. https://www.uniprot.org/uniprotkb/Q695T7 (API)
- [S55] UniProt P0DUB6 AMY1A, salivary amylase. https://www.uniprot.org/uniprotkb/P0DUB6 (API)
- [S56] UniProt P04746 AMY2A, pancreatic amylase. https://www.uniprot.org/uniprotkb/P04746 (API; function field empty, used for tissue only)
- [S57] UniProt O43451 MGAM, maltase-glucoamylase. https://www.uniprot.org/uniprotkb/O43451 (API)
- [S58] UniProt O15552 FFAR2. https://www.uniprot.org/uniprotkb/O15552 (API)
- [S59] UniProt O14843 FFAR3. https://www.uniprot.org/uniprotkb/O14843 (API)
- [S60] UniProt P35557 GCK, glucokinase. https://www.uniprot.org/uniprotkb/P35557 (API)
- [S61] UniProt P0DJD8 PGA3, pepsin A-3. https://www.uniprot.org/uniprotkb/P0DJD8 (API)
- [S62] UniProt P07477 PRSS1, trypsin-1. https://www.uniprot.org/uniprotkb/P07477 (API)
- [S63] UniProt P09848 LCT, lactase. https://www.uniprot.org/uniprotkb/P09848 (API; for a future dahi/milk journey)
- [S64] Relish internal: `research/09-innovation-frontier/raw/south-asian-pharmacogenomics-of-food.md` (round-3 file whose sources were verified there; not re-fetched this round. Re-verify before an article cites it.)

Not used, by rule: Wansink, Tian 2018, Storhaug 2017, Gawash 2023 (see `research/00-king/do-not-cite.json`). Not fetched, so not cited: StatPearls (blocked), ACOG (402), the full EFSA 2015 and 2009 opinions (403), and the NAP *Caffeine for the Sustainment of Mental Task Performance* chapter (rendered without text).
