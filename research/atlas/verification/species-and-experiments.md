# Verification log: species-core, species-n2, experiments-s (second pass)

Verifier: second-pass agent, 2026-09-24. Files: `src/atlas/data/species-core.json` (60),
`src/atlas/data/species-n2.json` (12), `src/atlas/data/experiments-s.json` (14 thought experiments;
mirrored to `research/atlas/s-species/thought-experiments.json`, byte-identical after edit).

Method: all 75 PubMed-linked refs fetched in one E-utilities batch and read; 24 PMC full texts
pulled from Europe PMC / PMC; ODS fact sheets (vit D, omega-3, B12, copper, calcium, iodine,
choline, zinc, selenium, iron, vit K, vit A, niacin, phosphorus) and LPI pages (thiamin, niacin,
vit C, carotenoids) fetched and grepped; IFCT 2017 PDF downloaded and Table 5 rows read; Marier
1951 PDF (Rodahl reviews), Ishii 2000 (J-STAGE), Merck Vet Manual, James Lind Library, Mariani
2007 PDF, Leahy 2010 (PLoS), Yan 2022 (Frontiers), UniProt P69996 fetched. Helliwell 2011 and
Sirithanakorn 2021 (OUP) read via WebFetch. Hixson 2016 abstract via PubMed (PMID 27070119).
No ref on `do-not-cite.json`. Both `JSON.parse` and `node scripts/atlas/validate.mjs` pass
(0 errors, 0 warnings).

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| krill system | phospholipid 39 to 81% | Xie 2019: 39.29–80.69% | kept |
| salmon system | farmed ~a quarter of wild vit D | Lu 2007: farmed ~25% of wild | kept |
| salmon why / exp salmon | 2006 2.74 g vs 2015 1.36 g EPA+DHA; double portion | Sprague 2016: same | kept |
| pacific-sardine system | Chilean canned sardines, "hundreds of mg" EPA, DHA each | Romero 1996 pools 4 species: EPA 95–604, DHA 390–1163 mg/100 g; sardine not separated in abstract | softened |
| indian-oil-sardine | Fads2, Elovl genes; ICAR-CMFRI Kochi | Sukumaran 2023: Fads2, Elovl1a/b/2/4a/4b/8a/8b; ICAR-CMFRI | kept |
| indian-oil-sardine | "one of the richest" of 39 fishes | Mohanty 2016: one of 4 species named "rich sources" | softened |
| cod | 34 mcg vit D per tbsp, 170% DV | ODS: 34.0 mcg, 170% | kept |
| cod | liver oil + 1930s milk fortification made rickets rare in US | ODS: same | kept |
| polar-bear | 18,000–26,700 IU/g, NE Greenland | Marier: 18,000 (NE Greenland 1939), 21,900 and 26,700 (Peary Land 1947) | corrected ("Greenland") |
| polar-bear | Inuit ate walrus liver, refused bear | Marier: walrus 1,200 IU/g eaten; bear, bearded seal, fox not | kept |
| harp-seal | >10,000 livers, 3,000–3,400 IU/g | Marier: same | kept |
| harp-seal | milk fat 10–30% long-chain omega-3 | Iverson 1992: seal and sea lion milk lipids 10–30% n-3 PUFA | corrected |
| harp-seal why | bear 5–9× seal per gram | 18,000/3,400 = 5.3; 26,700/3,000 = 8.9 | kept |
| beef-cattle | liver 70.7 mcg B12, 12,400 mcg Cu per 3 oz | ODS B12 and copper tables | kept |
| dairy-cow | calcium ~30% absorbed; nonfat milk 38–160 mcg I per cup; iodophor decline | ODS calcium; ODS iodine | kept |
| chicken | 147 mg choline per large egg | ODS choline: 147 mg | kept |
| chicken | feed D3 vs yolk D3/25(OH)D3 correlations near 1 | Mattila 1999: r = 0.995 and 0.941 | kept |
| pacific-oyster | ZIP1-II block cut zinc ~43% | Kong 2024: antibody block 43%, siRNA 42% | kept |
| pacific-oyster | 28 mg zinc per 3 oz cooked; most per serving of any food | ODS: 28.2 mg; "more zinc per serving than any other food" | kept |
| cat | 1987 taurine DCM reversed | Pion 1987 | kept |
| dog | AMY2B rise by ~7,000 years ago | Ollivier 2016: selection "started 7000 years cal. BP, at the latest" | kept |
| guinea-pig | 2 exons missing, 3 stop codons; 14–20 Mya | Nishikimi 1992 (<20 Mya, exons I and V missing, 3 stops); Lachapelle 2011 (14 Mya) | kept |
| large-flying-fox | <3 My relaxed selection in Pteropus | Cui 2011 PLoS One: same | kept |
| human | GULO inactivated ~61 Mya; ALA conversion <15% | Lachapelle 2011: 61 Mya; ODS omega-3: <15% | kept |
| giant-panda | Tas1r1 broken ~4.2 Mya | Zhao 2010: ~4.2 Ma (95% CI 1.3–10) | kept |
| termite | 32–45% protein, 71–112 mg Fe, 4–16 mg Zn per 100 g; 41–49% fat | Cheseto 2024: 32.2–44.8%, 70.7–111.8, 4.4–16.2, 41.2–49.1% | kept |
| goat | NMD at 17–23 days; Se+E injection day 2 | Sobiech 2020: same | kept |
| hilsa | ~10% fat, 18–21% protein; Hooghly > Padma EPA/DHA | Ganguly 2018: 9.94% / 7.84% fat; 18–21% protein | kept |
| herring | 32 g fat, 53.5 mcg D, 2.0 g EPA, 2.3 g DHA, ~2× fillet, 45 mcg vit A | Kjerstad 2020: 32.3 g, 53.5, 2.0, 2.3, twice fillet, 45.0 | kept (vit A marked "modest") |
| spirulina | 83% pseudo-B12, 17% B12; assay 6–9× high | Watanabe 1999: same | kept |
| nori | 55–78 mcg B12/100 g dry | Takenaka 2001: 54.5–58.6; Watanabe 2014: 77.6 | kept |
| kelp | seaweeds 16–2,984 mcg I per g | ODS iodine: same | kept |
| propionibacterium | >20 enzymatic steps | Fang 2017: "more than twenty steps" | kept |
| pseudomonas | ~30 steps; replaced chemical synthesis | Balabanova 2021: "about 30 enzymatic steps ... completely replaces chemical synthesis" | kept |
| natto | 900–1,000 mcg MK-7/100 g; 850 mcg per 3 oz; ~7× DV; 100× cheese | Walther 2013: 939–998; ODS: 850 mcg, 708% DV; Afzaal 2022: 100× | kept |
| methanobrevibacter | 62% of rumen archaea; M. ruminantium 27% | Leahy 2010: 61.6%, 27.3% | kept |
| lobomonas | 171 of 326 algae need B12 | Croft 2005: same | kept |
| button-mushroom | dark-grown <1 mcg D2/100 g | Cardwell 2018: <1 mcg/100 g FW | kept |
| shiitake | ~2/3 D2 kept after 18 months | Slawinska 2016: 68.4% after 1.5 years | kept |
| shiitake | B12 5.6 mcg/100 g dry, range 1.3–12.7 | Watanabe 2014: 5.61; 1.3–12.7 | kept |
| nutritional-yeast | folate up to 120 mcg/g; 15–40 on rich media | Hjortmo 2008: same | kept |
| brazil-nut | median Se 2 to 68 mg/kg; 11% to 288% | Silva 2017: 2.07–68.15 mg/kg; 11–288% of 70 mcg for an adult man | corrected (reference named) |
| guava | chloroplast ascorbate 10–25 mM | Smirnoff 2018: "approaches 10–25 mM or more in chloroplasts" | kept |
| acerola | 1,500–4,500 mg/100 g; 50–100× orange | Prakash 2018: same | kept |
| kakadu | 173–322 mg vit C per g DW | Konczak 2014: 322.2–173.5 mg/g DW | kept |
| moringa | dried leaf 29 g protein, 2,185 mg Ca, 25.6 mg Fe per 100 g | Islam 2021: 29.4, 2185, 25.6 | kept |
| moringa | India 1.1–1.3 Mt pods/yr | Islam 2021: same | kept |
| moringa | five small human studies | Stohs 2015: five human leaf-powder studies | kept |
| spinach | Ca absorption 5.1% vs 27.6% milk | Heaney 1988: same | kept |
| lentil | ½ cup ~3 mg iron | ODS iron: 3 mg | kept |
| lentil | pulses eaten ≥10,000 years | Mudryj 2014: same | kept |
| pearl-millet | 7.5% both; 1,125 vs 527 mcg absorbed | Cercamondi 2013: same | kept |
| pearl-millet | 246 children, 6 months, ferritin up by 4 mo, RR 1.64 | Finkelstein 2015: same | kept |
| finger-millet (core) | 344 mg Ca, 408 mg K; ~2300 BC | Shobana 2013: same | kept |
| rice | Golden Rice 2 up to 37 mcg/g | Paine 2005: max 37 µg/g | kept |
| rice | ~1 mg extra zinc/day, no plasma zinc change, 9 months | Jongstra 2022: 2.22 vs 1.20 mg/d; no PZC effect | kept |
| sweet-potato | ~13 mg beta-carotene, 1,403 mcg RAE per medium | LPI: 13.1 mg; ODS: 1,403 mcg | kept |
| sweet-potato | Mozambique median 56 to 426 mcg RAE | Low 2007: intervention 426 vs control 56 (between groups, not before/after) | kept, note: comparison is intervention vs control |
| mango | 6,544–11,249 vs 1,019–2,195 mcg/100 g DW; 112 mcg RAE per mango | Vasquez 2005; ODS vit A | kept |
| carrot | ½ cup raw 459 mcg RAE; REC, Or, Y2; Early Middle Ages; Renaissance orange | ODS; Coe 2023 | kept |
| turmeric | curcumin ≤~5%; >120 trials; piperine +2,000% | Nelson 2017; Shoba 1998 | kept |
| sesame (core) | 2,323 vs 83 mg Ca oxalate; 1,210 total Ca, 574 not oxalate-bound | Ishii 2000: same | kept |
| n2 sesame | black gingelly 1,664 mg Ca | IFCT 2017 T5 H009: 1664 | kept |
| n2 finger-millet | 364 mg Ca | IFCT A010: 364 | kept |
| n2 curry-tree | 659 mg Ca, 8.7 mg Fe | IFCT G010: 659, 8.67 | kept |
| n2 moringa | fresh leaf 314 mg Ca, 4.6 mg Fe | IFCT C019: 314, 4.56 | kept |
| n2 eastern-oyster | 1.4% Cu, 2.4% Zn dry wt | Wang 2011 (C. hongkongensis, Fujian): same | kept |
| n2 eastern-oyster | 32 mg Zn per 3 oz | ODS: eastern, farmed, raw 32 mg | corrected (form named) |
| n2 cattle | beef liver 12,400 mcg Cu, 5 mg Fe per 3 oz | ODS copper, iron | kept |
| n2 common-bean | red rajma 1,324 mg K, 409 mg P | IFCT B020: 1324, 409 | kept |
| exp kerala-to-oslo | Boston no previtamin D Nov–Feb; 52°N Oct–Mar | Webb 1988: same | kept |
| exp kerala-to-oslo | Pakistani women median 21 nmol/L, ~65% deficient | Holvik 2005: 21 nmol/L, 64.9% | kept |
| exp inuit | 44 communities; 10–36% energy from TF | Kuhnlein 2004: same | kept |
| exp guinea-pig | 3 stop codons; <20 Mya | Nishikimi 1992 | kept |
| exp cow-without-cobalt | ~3% of cobalt → B12; Australia 1935 | González-Montaña 2020: ~3%; Marston 1935 | kept |
| exp sailors | 10 mg/day prevents scurvy | LPI vit C: same | kept |
| exp sailors | 1747, 12 patients, 6 remedies, HMS Salisbury; 1795, 42 years | Tröhler: same, "lag of 42 years" | kept |
| exp rice-zinc | ~1/3 of people inadequate zinc | Alloway 2009: same | kept |
| exp himalayan | 5-year trial, KI or KIO3 in salt, 1965 | Sooch 1965: same | kept |
| exp alga | 952 profiles; −8% EPA, −28% DHA at +2.5 °C | Hixson 2016: 8.2%, 27.8% (regression projection) | kept, labelled as projection |
| exp maize | endemic ~200 years until niacin found 1937 | Mariani 2007: "for over 200 years"; niacin 1937 | corrected |
| exp b12 | 204 adults; ~75% metabolic signs; 47% low B12 | Refsum 2001: same | kept |
| exp cat | 2020 analysis: every vegan food short | Zafalon 2020: all 4 foods (3 dog, 1 cat) | corrected (scope named) |

## Non-numeric claims sampled (enzyme gains/losses, causal wording, nutrient lists, lat/lon)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| cat system | low CDO + second enzyme; no carotene cleavage; weak Δ6D; high catabolic enzymes (niacin, vit D) | Morris 2002; Li & Wu 2024 | kept |
| dog system | makes taurine, retinol from BC, AA, EPA/DHA, niacin | Li & Wu 2024 | kept |
| guinea-pig / human / bat why | GULO loss neutral, does not track diet | Drouin 2011 | kept |
| polar-bear | APOB selection, high-LDL diet | Liu 2014 | kept |
| panda | carnivore gut, no cellulase genes, bear-like microbiota | Xue 2015 | kept |
| koala | lignocellulose, urea recycling; Synergistaceae detox | Shiffman 2017 | kept |
| yak | expanded energy-metabolism families; more VFA, less methane | Qiu 2012; Zhang 2016 | kept |
| schizochytrium | PUFA synthase (PKS); cold marine ecosystems | Metz 2001; Chi 2022 | kept |
| phaeodactylum | METE + METH, B12-independent | Helliwell 2011 | kept |
| phaeodactylum | EPA in thylakoids; DHA via ELO5; knockout heat-sensitive | Zhu 2024 | kept |
| kelp (both files) | iodide antioxidant, efflux under stress, ozone, I2 release | Küpper 2008 | kept |
| spirulina | edible cyanobacteria not suitable B12 source | Watanabe 2014 | kept |
| nori | coenzyme forms dominate; cleared rat MMA | Takenaka 2001 (~60% coenzyme forms) | kept |
| pseudomonas | aerobic pathway; oxygen for ring contraction; late cobalt | Fang 2017 | kept |
| propionibacterium | anaerobic pathway; MK-9(4H) | Fang 2017; Walther 2013 | kept |
| bacteroides | MK-10/11; BtuB B12 uptake | Yan 2022; Cordonnier 2016 | kept |
| bacteroides why | "animal studies found MK-9 poorly absorbed" | not in Yan 2022 or ODS; ODS: absorption of gut menaquinones unclear | removed clause |
| e-coli | MK-8; BioC/BioH, BioF/A/D/B | Yan 2022; Sirithanakorn 2021 | kept |
| e-coli | bioBFCD and bioA "under one operator" | Sirithanakorn: bio genes "generally organized into operons"; operator not stated | softened |
| e-coli why | pathway kept "because it cannot count on its host" | not in source (only: mammals lack synthesis) | softened |
| lobomonas | "lacks a working METE" | Kazamia 2012 / Helliwell 2011: B12-dependent (METH); METE loss not stated for L. rostrata | softened |
| methanobrevibacter | cobamides factor III / pseudo-B12 | Kanno 2022 | kept |
| euglena | needs B1+B12, makes all other vitamins, hybrid vit C pathway | Watanabe 2017 | kept |
| mushrooms | most fungi make ergothioneine | Stampfli 2020 | kept |
| brazil-nut | Se follows S transporters | Trippe 2021 | kept |
| guava | APX limited to plants/photosynthetic protists; last step mitochondrial | Smirnoff 2018 | kept |
| amla | mucic acid gallates coelute | Majeed 2009 | kept |
| moringa | tannins/saponins "limit mineral absorption", numbers overstate | Islam 2021 lists tannins/saponins; no absorption claim | softened |
| spinach / sesame | CaOx for Ca regulation and herbivory defence | Franceschi 2005 | kept |
| maize why | pellagra in southern US and Europe "in the early 1900s" | LPI: Europe from 1700s; southern US early 1900s | corrected |
| sweet-potato | BCMO1 converts BC | LPI (BCO1 = BCMO1) | kept |
| flamingo | feeding studies proved diet origin | Brush 1990: "Validation came from feeding studies of flamingos and finches" | kept |
| n2 tea | fluoride transporters, F-Al complexes; Mn-CDF | Peng 2021; Zhao 2024 | kept |
| n2 rice | Lsi1 aquaporin, distal side exodermis/endodermis | Ma 2006 | kept |
| n2 H. pylori | NixA, Hpn, NikR, HypAB, UreEFGH; UniProt P69996 = URE1_HELPY urease beta | Ge 2013; UniProt | kept |
| nutrients: termite | calcium, omega-3-ala | Cheseto: Ca 33–53 mg/100 g; n-6:n-3 ~5, ALA not notable | removed both |
| nutrients: herring | vitamin-a | 45 mcg/100 g, not rich | removed |
| nutrients: phaeodactylum | omega-3-dha | Zhu 2024: "small amounts of DHA" | removed |
| nutrients: acerola | beta-carotene | Prakash: "contains ... carotenoids"; not called rich | removed |
| nutrients: rice | beta-carotene, zinc | ordinary rice makes none / biofortified gave ~1 mg; no source calls rice rich in either | removed |
| nutrients: maize, sweet-potato | fibre | no cited source mentions fibre | removed |
| nutrients: mango | vitamin-c | no cited source mentions it | removed |
| nutrients: n2 finger-millet | iron, copper | IFCT 4.62 mg Fe, 0.67 mg Cu; only calcium is cited as notable | removed |
| lat/lon: spirulina | 1.0, 36.1 (Lake Baringo area, a freshwater lake) | habitat is alkaline saline lakes | corrected to 0.25, 36.1 (Lake Bogoria) |
| lat/lon: all others | 71 points checked against habitat text and known native range | all inside range or at a representative habitat site (see flags below) | kept |
| exp basis: guinea-pig | "literature" | only ref is a gene-sequence paper; no documented deprivation case cited | relabelled `mechanism` |
| exp basis: alga-in-warmer-water | "literature" | Hixson is a regression projection, not an observed case | relabelled `mechanism` |
| exp basis: other 10 `literature` | documented case exists in cited ref | Pion, Sprague, Holvik, Kuhnlein, Merck, González-Montaña, Tröhler, Sooch, Mariani, Refsum | kept |
| exp sailors | "oranges and lemons recovered most dramatically" | Tröhler: Lind's "clearly described and experimentally proven treatment" | softened |
| exp kerala-to-oslo | fish, cod liver oil "strongest protective habits" | Holvik: "strong positive association" | softened |
| ref sooch-1965 type | `rct` | prospective controlled field trial, not randomised | corrected to `cohort` |

## Flags for the king (not edited)
- Koala and giant panda list only `protein`, and yak lists only `protein`; no cited source says any
  of them is rich in it (koala, panda are not foods). Goat (`selenium`, `vitamin-e`) and cat list
  nutrients they need, not ones they hold. The `nutrients` field has mixed meaning across entries.
- Species ids duplicated across core and n2 (sesame, finger-millet, moringa, brazil-nut, kelp,
  rice): the two records differ (lat/lon, nutrient lists, numbers such as ragi 344 vs 364 mg Ca).
  Only one will render; the king should pick one per id.
- finger-millet (core) sits at Bangalore (12.9, 77.6): an old cultivation area, not the native
  range (East African highlands, as in n2). Pseudomonas denitrificans (Paris) and Bacteroides
  (Boston) points are lab or industry sites, not native ranges.

## Summary
Checked 134, kept 106, corrected 11 (including 2 basis relabels and 1 lat/lon fix), softened 8, removed 9 (clauses or nutrient-list entries).
