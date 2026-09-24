# Verification log: src/atlas/data/geo-g.json (second pass, 2026-09-24)

Method: PubMed abstracts via NCBI E-utilities; PMC full text via Europe PMC / efetch db=pmc; NFHS-5 India
Report (FR375.pdf) and CNNS National Report PDFs downloaded and converted with pdftotext; Passarelli 2024
country CSV pulled from the authors' GitHub; WHO, IGN, PIB and OUP pages fetched. Nothing cited below was
taken on trust from the draft.

## Hidden hunger (every number)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Children ≥1 of Fe/Zn/vit A | 56% (372 million), 6–59 mo, 2003–19 | Stevens 2022: 56% (UI 48–64), 372 million (319–425), surveys 2003–2019 | kept |
| Women ≥1 of Fe/Zn/folate | 69% (1.2 billion) | 69% (59–78), 1·2 billion | kept |
| South Asian women | 74% (307 million) | 74% (61–85), 307 million | kept |
| Calcium inadequacy | 66% (5.0 billion), 185 countries, 2018 | Passarelli 2024: 5·0 billion, 66%; 185 countries; 2018 | kept |
| Iron inadequacy | 65% (4.9 billion) | 4·9 billion, 65% | kept |
| Iodine inadequacy | 68% (5.1 billion); 89% use iodized salt | 5·1 billion, 68%; "UNICEF estimates that 89%…" | kept |
| India riboflavin | 96% | GitHub CSV 2018 national: India riboflavin pdeficient 0.9636 | kept |
| Women anaemia | 30% (539 million), non-pregnant | WHO: "30% (539 million) of non-pregnant women" 2019 | kept |
| Child anaemia | 40% (269 million) | WHO: 40%; 269 million | kept |
| VAD children | 29% (44% south Asia), 138 LMICs, 2013 | Stevens 2015: 29% in 2013; south Asia 44%; SSA 48% | kept |
| Iodine scorecard | 91 of 194; 21 insufficient, 8 excessive, 59 no data | IGN 2025: 91 adequate, 21 insufficient, 8 excess, 59 no recent data, plus 15 with sub-national data only (2/11/2) | corrected (added the 15 sub-national) |
| India anaemia | 57.0% women; 67.1% children | NFHS-5 Tables 10.24 / 10.13: India 57.0, 67.1 | kept |
| Adolescent B12 | 30.9%; 37.1% vegetarians | CNNS Table 7.12 India 30.9; Table 7.9 vegetarian 37.1 (weighted n 6,001) | kept |

## indiaStates (sample requested ≥60; all 324 values checked)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| anaemia-women, 36 states/UTs | e.g. Ladakh 92.8, Kerala 36.3, WB 71.4, Lakshadweep 25.8 | NFHS-5 Table 10.24 (p.436): all 36 match | kept |
| anaemia-men, 36 | e.g. Ladakh 75.6, Meghalaya 6.0, Lakshadweep 5.6 | Table 10.24: all 36 match | kept |
| anaemia-children, 36 | e.g. Gujarat 79.7, Kerala 39.4, Ladakh 93.9 | Table 10.13 (p.410): all 36 match | kept |
| iodized-salt-households, 36 | e.g. AP 83.1, DNH&DD 89.1, Meghalaya 90.6 | Table 10.16 (p.413), column "percentage with iodized salt": all 36 match | kept |
| anaemia-adolescents, 30 | e.g. WB 45.5, Nagaland 8.4 | CNNS Table 6.6: all 30 match; narrative (WB 46%, Nagaland 8%, Kerala 9%) agrees | kept |
| vitamin-A deficiency adolescents, 29 (Nagaland omitted, N<50) | e.g. Jharkhand 29.8, Rajasthan 1.9 | Table 7.6: all 29 match; narrative (Rajasthan 2%, Jharkhand 30%, Chhattisgarh 26%) agrees | kept |
| vitamin-D deficiency adolescents, 30 | e.g. Punjab 68.0, Meghalaya 6.6 | Table 7.6: all 30 match | kept |
| zinc deficiency adolescents, 30 | e.g. Gujarat 55.1, Nagaland 4.3 | Table 7.6: all 30 match; narrative "4% Nagaland to 55% Gujarat" | kept |
| B12 deficiency adolescents, 30 | e.g. Gujarat 47.7, Kerala 2.3 | Table 7.12: all 30 match; narrative "2% Kerala/Nagaland to 48% Gujarat" | kept |
| folate deficiency adolescents, 30 | e.g. Nagaland 88.9, WB 0.0 | Table 7.12: all 30 match (outliers are as printed) | kept |

Note: pdftotext shifts some state labels one row (the data for a label sits beside the previous label), so
values were mapped in printed state order and cross-checked against the report's narrative percentages.
No mismatch found.

## Zones

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Himalayan belt cause | glaciers/floods/erosion "scoured it from young mountain soils"; rain "rarely reaches this far inland" | Zimmermann 2009: "leaching from glaciations, flooding, and erosion have depleted surface soils"; "iodine cycling… is slow and incomplete" | softened (dropped "young", recast rain clause to the source's wording) |
| Himalayan belt consequence | extensive belt on southern slopes; IDD outside the belt | Kaur 2017: same | kept |
| Assam rice / water | 11.8 µg/100 g; ~1.5 µg/L | Sharma 1999: 11.8 ± 7.3 µg/100 g; 1.52 µg/L | kept |
| Assam cause | "Flooding keeps rinsing what little iodine the soil holds" | Zimmermann 2009 / Hatch 2022 name frequent flooding in South Asia as a cause of depleted soils | softened; added zimmermann-2009-iodine |
| Alpine cause | "ice-age glaciers stripped… valleys never got it back" | as Himalaya | softened |
| Swiss figures | 0.5% cretins, ~all schoolchildren goitre, 30% unfit, 1922, none after 1930 | Bürgi 1990: identical | kept |
| Ubangi | iodine + selenium + thiocyanate | Thilly 1993: "very probably result from both severe iodine and selenium deficiency together with thiocyanate overload" | kept |
| Keshan belt | NE–SW band; ~2 million; RR 0.14; mechanism unsettled | Zhou 2018: 1,983,238 subjects, RR 0.14; Li 2024: NE–SW, pathogenesis "vague" | kept |
| Tibet KBD | 12 villages, 49% KBD, 46% goitre, iodine predicted | Moreno-Reyes 1998: 575 children, 49%, 46%; low iodine, not selenium, predicted | kept |
| Finland | 0.025 mg/day 1970s; 1984 decision; 1985; 15-fold; intake doubled per 10 MJ; only country | Alfthan 2015: all identical (0.04 → 0.08 mg/10 MJ) | kept |
| New Zealand | low soil Se; no deficiency disease; borderline | Thomson 1980: same | kept |
| Punjab seleniferous | 31° N, 76° E; mint 365 mg/kg; oilseeds 19–29 | Dhillon 2009: 31.04–31.22° N, 76.14–76.41° E; M. longifolia 365; oilseeds 19–29 | kept |
| Enshi | coal >300 µg/g; lime; drought; ~half of 5 villages; ~5 mg/day; 550 µg/day now | Yang 1983: 4.99 mg/day, "almost 50%" of 248 in 5 villages; Huang 2013: 550 ± 307 µg | kept |
| Anatolian zinc | >500 g bread/day; 1990s project; 300,000 t by 2005 | Only a CIMMYT news feature supports these. Cakmak 1996 (Plant Soil) and Cakmak 1999 (Field Crops Res) exist but abstracts could not be opened (Springer/Elsevier 403; OpenAlex/Semantic Scholar abstracts elided); Cakmak & Kutman 2018 abstract does not mention Turkey; secondary sources conflict (450,000 t in 2007) | removed (zone and cimmyt-2012-zinc ref cut) |
| Indo-Gangetic zinc | ~half of soils low; ~75% of rural calories | Cakmak 2009: "Nearly 50%"; "nearly 75%" | kept |
| Bengal arsenic/folate | 400 µg/day shifted urinary As; Cochrane moderate certainty; no cancer data | Gamble 2006; Bae 2021: same | kept |
| Fluoride India | 66 million at risk; states list | Mukherjee 2018: "Over 66 million"; lists also West Bengal | kept |
| Fluoride cause | "groundwater sits long in fluoride-bearing rock and there is little rain to dilute it" | Source names fluoride-bearing aquifers, weathering, residence time, arid/semi-arid regions; says nothing about dilution by rain | softened |
| Rift Valley | 1/3 >1.5 mg/L; max 11.6; 86% of wells fail "on at least one element" | Reimann 2003: 33%, 11.6 mg/L; "86% of all wells… fail… quality standards" | corrected (dropped "on at least one element") |
| Humboldt | upwelling; anchoveta to fishmeal for feed | NOAA; Avadí 2014 | kept |
| Calanus / krill | keystone, moving north, fishery pressure | Prado-Cabrero 2021 | kept |
| Southern Ocean iron | "Little land dust reaches this far south"; Martin 1990; five experiments | Smetacek 2008: Martin 1990, five mesoscale experiments; says nothing about dust | softened (dust clause cut) |
| Nordic vit D | Oct–Mar at 52° N; Nordic better than Mediterranean | Webb 1988; Lips 2010 | kept |
| Faroe | 19% <25 nmol/L at 70–74; blubber >1/month | Dalgård 2010: 19%; blubber >1/month associated with >80 nmol/L | kept |
| Canada | 19% inadequate; South Asian OR 4.6; Black OR 8 | Weiler 2023: 19.0%; ORadj 4.63; 8.06 | kept |
| India vit D | Delhi toddlers "half" 25(OH)D | Agarwal 2002: 12.4 vs 27.1 ng/mL | corrected ("less than half") |
| India B12 | ~75% metabolic deficiency; both diets | Refsum 2001 | kept |
| South Asia / Africa VAD | 44%, 48%, >95% of deaths | Stevens 2015 | kept |
| Gambia mango | retinol rose only with fat | Drammeh 2002: MF not M group | kept |
| Nigeria rickets | ~170 mg/day; calcium not vit D; limestone | Thacher 2014: 174 / 168 mg/day medians | kept |
| Asia calcium | <500 mg many Asian; only N. Europe >1,000; 74 countries; 175–1,233; ¾ not representative | Balk 2017: identical | kept |
| Inland Amazon | 41%; 7-fold termites; 80% of land >100 km inland | Kaspari 2009: identical | kept |
| Yanomami | 0.9 mmol/day; 84% <1; 96/61 | Mancilha 1989: 0.9; 84%; 96.0/60.6 | kept |
| Salt-trade central Sudan | desert deposits, trona, Benue brine, named varieties | Only a book review (Cahiers d'Études africaines) was read; the book itself is not open | removed (zone and lovejoy-1986 ref cut) |
| Britain soft water | 253 towns; 1969–73; 10–15%; W Scotland high, SE England low | Pocock 1980: identical | kept |
| Mg vs Ca | "Later studies found… magnesium, not calcium" | Catling 2008: pooled OR 0.75 for Mg; "Evidence for calcium remains unclear" | softened |
| Greenland | more EPA, less LA than Danes; fish eggs ~50, liver ~24 mg/100 g | Dyerberg 1975; Fediuk 2002: 49.6, 23.8 | kept |

## Seasons

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Boston / Edmonton | Nov–Feb at 42° N; Oct–Mar at 52° N; 34° and 18° N work | Webb 1988: identical | kept |
| UK summer store | 9 min March–Sept, limbs June–Aug, ≥25 nmol/L; face and hands not enough | Webb 2018: identical | kept |
| UK South Asians | 90% whites sufficient; all SA insufficient; 4.3 vs 10.5 ng/mL | Farrar 2011: identical; exposures were simulated, 15 SA adults | corrected (added "simulated") |
| India summer | better status with sun, rural, less polluted, summer | Trilok Kumar 2015: verbatim | kept |
| Fishing ban | 61 days; west 1 Jun–31 Jul; east 15 Apr–14 Jun; non-motorised exempt | PIB: identical; applies in the EEZ beyond territorial waters | corrected (added "beyond territorial waters") |
| Gambia hungry season | Jul–Sep conceptions; higher folate, B2, methylation | Dominguez-Salas 2014: identical | kept |
| Mango season | "lean months" | Drammeh: 4-month trial, small increases; the shortage wording is general | softened |
| Ramadan | fewer cereals, dairy, eggs; more vegetables, dried fruit, sweets; nutrients moved | Shatila 2021: identical | kept |
| Arctic vit C | seasonal variation; ~20% from traditional food | Fediuk 2002: P<0.02; 20% | kept |

## Civilizations

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Pellagra USA | ≥250,000 cases, 7,000 deaths/yr, 15 states; degermination after 1900 | Bollet 1992: identical | kept |
| Pellagra USA | "Many officials preferred to call it an infection" | "Politicians and the general public felt it was more acceptable…" | corrected |
| Pellagra Italy | 150 years by 1900; 1913 | Gentilcore 2016: identical | kept |
| Pellagra Italy | word from dialect for rough skin; "decades hunting a toxin in spoiled grain" | Not in source; source says "dogmatic quest for a toxin in maize" | removed etymology, softened the toxin wording |
| Takaki | Ryujo 169/376, 25 died; Tsukuba 14/333, 0 died, skipped menu; 30 years before thiamin | Sugiyama 2013: identical | kept |
| Lind | 1747; half-century; lime for lemon ~1860 | Baron 2009: identical | kept |
| Coindet / Swiss salt | 1813; 1922 uninterrupted | Zimmermann 2008: identical | kept |
| Maasai | 1972 study cited by title only | Mann 1972 abstract read via OUP: 50 Masai men at autopsy, extensive atherosclerosis, vessels enlarged with age | upgraded (sentence now states the finding; ref URL, authors, type updated) |
| Maasai recent | 2009–11; more milk, worse status; cereals and legumes; livestock wealth | Lawson 2014; Chege 2015: identical | kept |
| Tibet / Andes Hb | 15.6 vs 19.2 g/dL men; Andean higher saturation; 25,000 / 11,000 yr | Beall 2007: identical | kept |
| EPAS1 | "major allele tied to ~0.8 g/dL lower" | Beall 2010: homozygous major 0.8 ± 0.15 g/dL lower than heterozygous | corrected (made the comparison explicit) |
| Hadza | ⅓–⅔ glucose absorbed; high protein, iron, iodine; in vitro | Schnorr 2015: identical | kept |
| Pune B12 | 204 adults, 47%, ~¾; folate rare; ⅔ of pregnant women low B12 | Refsum 2001; Yajnik 2008 | kept |
| Rastafari | 42 children; 20 vegan; 7 rickets; 14/18 iron deficient; all recovered on vit D | James 1985: identical | kept |
| Rastafari | "Doctors in 1982 had already described a 'vegans syndrome'" (Campbell 1982, title only) | Campbell 1982 is a scanned BMJ letter (Campbell, Lofters, Gibbs); text not readable | removed (sentence, ref, and the unsupported B12 in nutrients and lesson) |
| Okinawa | fell 4th to 26th in 2002; age validation | Poulain 2024: identical | kept |
| Rickets Britain | Glisson 1650; welfare foods ~1940 | Rajakumar 2003; Boucher 2022: identical | kept |
| Rickets Britain | "late 1800s… smoky industrial cities" | Rajakumar describes US northern cities around 1900 | softened |
| Iceland | 82% took vit D, 70% adequate (2017–18); 944 adults; >800 mg | Magnúsdóttir 2021: n=766 (82%), 70%, Oct 2017–Mar 2018; Steingrímsdóttir 2005: 944, 800 mg | kept |
| Keshan | selenite trials cut incidence; main cause, others not ruled out | Chen 2012: identical | kept |

## Ancestry

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| FADS2 indel | 68% of 234 Pune vs 18% US; selection in S Asian, African, some E Asian; more ARA | Kothapalli 2016: identical; ARA +8% in I/I | kept |
| Inuit FADS | strongest signal; height and weight; membrane fatty acids | Fumagalli 2015: identical | kept |
| Lactase India | 2,284 samples; -13910*T; NW→SE; neighbour jumps | Gallego Romero 2012: identical. Storhaug 2017 (retracted) not used | kept |
| Lactase caveat | variants do not explain all LP in southern Asia | Itan 2010: "insufficient to explain… parts of central and southern Asia" | kept |
| Lactase E Africa | 470; three variants; ~7,000 yr sweep | Tishkoff 2007: identical | kept |
| Skin / vit D | skin tracks UV and latitude; depigmentation for vit D, more than once | Jablonski 2000, 2010: identical | kept |
| Skin / folate | hypothesis, verdict mixed | Jablonski 2010: folate protection as primary pressure in tropics (evolutionary claim) | kept |
| HFE | 31,192; 12 yr; 28% men vs ~1% women; heterozygotes no overload | Allen 2008: 28.4% / 1.2%; Zaloumis 2015: no documented overload | kept |
| HFE | "Menstruation and pregnancy appear to protect women" | Not stated in either source | removed |
| UK SA vit D | 4,650 children; OR ~25; Biobank >½ deficient winter and summer; since 1950s | Donin 2025: OR 25.49 (deficient or insufficient); Boucher 2022: 57.2% / 50.8% | kept |
| Thin-fat baby | lighter but preserved fat; 700 pregnancies; ⅔ low B12; insulin resistance at 6; Behere | Yajnik 2003, 2008; Behere 2021: identical | kept |
| Salt sensitivity | ~75%; heritable; K+ erases difference | Elijovich 2024: "~75%… after HTN"; heritability 74%; "K+ replacement… erases the differences" | kept |
| TMPRSS6 | 48,972; 11 loci; MR lower IDA | Benyamin 2014; Gill 2019: identical | kept |
| BCO1 | 42% / 24%; −57%; −32% to −69%; up to 45% | Leung 2009: identical | kept |
| MTHFR Mexico | 1,350; TT 25% / 57% | Binia 2014: identical | kept |
| MTHFR India | 1,000; T 11%; TT 1%; global TT 7.7%; Pune 2.5% | Yadav 2017; Refsum 2001: identical | kept |
| GC / DBP | 2013 vs 2016 LC-MS/MS | Powe 2013; Henderson 2016: identical | kept |
| SLC23A1 | ~6 µmol/L per allele; 15,087; five studies | Timpson 2010: −5.98 µmol/L; 15,087 | kept |

## Refs
- Removed: `campbell-1982`, `lovejoy-1986`, `cimmyt-2012-zinc` (their dependent claims are gone).
- `mann-1972`: URL moved to the OUP abstract page, authors added, type changed cohort → survey (autopsy series).
- `fediuk-2002`: type database → survey (original study; the URL is an AGRIS record); authors added.
- `tanumihardjo-2015`: type cohort → review (a perspective piece).
- None of the refs is on `do-not-cite.json`; the lactase entry uses Itan 2010, as the do-not-cite note says to.
- Left for the king: most refs still have no `authors`/`expertise`; the lactase "practical" line (curd and paneer have less lactose) has no ref.

## Summary
Checked 381 (324 state values, 13 hidden-hunger rows, 44 zone, season, civilization and ancestry claims or groups).
Kept 359, corrected 8 (including the Mann 1972 upgrade), softened 9, removed 5 (Anatolia zone, salt-trade zone, Campbell sentence, HFE
menstruation sentence, Italian etymology). `node -e JSON.parse` and `node scripts/atlas/validate.mjs` pass
(errors 0, warnings 0).

## Follow-up (king's request, 2026-09-24)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Ref credibility fields | 98 of 100 refs had no `authors`; 99 had no `expertise` | For the 90 PubMed-indexed refs, authors and journal were read from the NCBI esummary record (PMC IDs resolved through the NCBI ID converter); every PubMed title matched the ref title. For the rest, the issuing body was read from the page itself: NOAA, PIB, WHO, IGN, IIPS/ICF, MoHFW/UNICEF/Population Council, Wikipedia, and the GitHub repo cfree14. Each `expertise` line gives the design and size read during verification, plus journal and year | added to all refs. Yajnik 2020 is indexed in PubMed under "Chittaranjan Y", and that is noted |
| Lactase `practical` | "Curd, buttermilk and paneer hold less lactose than milk." | NIDDK (last reviewed Feb 2018): "yogurt and hard cheeses, like cheddar or Swiss, which are lower in lactose than other milk products". Nothing found for buttermilk or paneer (paneer is a fresh cheese, not a hard one) | corrected to "Yogurt (curd) and hard cheeses are lower in lactose than milk."; added ref `niddk-lactose` |

Re-run: `node -e JSON.parse` OK; `node scripts/atlas/validate.mjs`: errors 0, warnings 0 (urls 439).
