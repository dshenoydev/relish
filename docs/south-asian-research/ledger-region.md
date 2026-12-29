# Source ledger: region / community / diaspora (topic id: region)

Date: 2026-12-29. Cards: `cards-region.json` (13). Every quote in the cards was checked by script against the saved full text (whitespace/hyphen-insensitive), except those tagged ABSTRACT. Raw text kept in `_region_raw/`.

## Ledger by kind

| Kind | Status | What / why |
|---|---|---|
| Papers (open full text) | READ (FULL) | Anjana 2025 Nat Med ICMR-INDIAB (PMC12618255); Sarwar 2026 Bangladesh HIES (PMC13856329); Islam 2026 PLoS ONE Bangladesh (PMC13618963, abstract + skim); Joyce 2025 Sri Lanka (PMC11984007); Jessa 2025 Vancouver (PMC12195960); Wang 2026 UK Biobank (PMC13744545); Donin 2025 UK children vitamin D (PMC7618223); Dong 2026 London (PMC13591150); Richardson 2025 UK young adults (PMC12000287); Shah 2021 MASALA 2nd gen (PMC8514401). All fetched via the Europe PMC full-text API. |
| Papers (abstract only) | READ (ABSTRACT) | Rodriguez 2020 J Nutr MASALA vs MESA (PubMed abstract; full text API returned errors, PMC page shows a bot check); Reddy 2022 Am Heart J MASALA North/South Indian/Pakistani (same); Sunderraj 2023 J Asian Health (abstract). |
| National surveys | READ (FULL) | Pew Research Center 2021 Religion in India (two pages, read as plain HTML). Bangladesh HIES 2016 and BIHS/NSB through the papers above. NFHS-5 (India): **found, not opened** - only secondary news/NGO summaries came up and they disagree on definitions; the state fact sheets (rchiips.org) were not fetched. No NFHS number is used. |
| Food-composition tables | not searched | Not needed for regional intake claims; amino-acid data belong to other topics. |
| Guideline bodies | not searched | Out of scope for this topic. |
| Reviews / meta-analyses | READ (FULL), partly | Koyratty 2026 Sri Lanka scoping review (PMC12805528); Chan 2026 US Asian American scoping review (PMC13194642, abstract used). Found, not opened: Pappu 2026 J Clin Med culturally informed diets (PMC12942075); Toteja 2026 B12 review (PMC13719891); Yadav 2026 maternal B12 South Asia (PMC13736174); Spadaccini 2025. |
| Preprints | searched, nothing used | Born in Bradford children BMI preprint (Research Square, 2026) found but off-topic (BMI, not diet). |
| Editorials / opinion | READ (FULL), flagged | Rizwan 2026 Public Health Nutrition on fish (PMC13740152) is a commentary; its 60% of animal protein figure cites other work and is not used as a finding. |
| Protocols | found, no results | Bachani Singh 2026 BMJ Open scoping-review protocol on dietary acculturation in Indian immigrants (PMC12959069): protocol only, no findings. |
| Other-language sources | searched, empty | Europe PMC query: South Asian / India / Bangladesh / Pakistan / Nepal + dieta, alimentation, Ernährung, alimentação, limited to open access in Spanish, French, German, Portuguese. 97 hits, none on South Asian diets (planetary health, leprosy, etc.). A German migration-and-diabetes guideline (Wien Klin Wochenschr 2026, PMC13190518) was seen, not opened. Hindi, Bengali, Tamil and Urdu journals were NOT searched (no open index reached). |
| Trade / news | found, not used | NFHS-5 articles (ThePrint, The Wire, Sabrang, Janata Weekly): secondary, contradictory definitions, held out. |
| Social threads, forums, theses, patents, trial registries | not searched | Out of scope for this card set. |

## Searches run (different vocabulary)
1. Europe PMC: South Asian + diet + Gujarati/Punjabi/Bengali/Tamil (990 hits, mostly off-topic).
2. Europe PMC: South Asian + dietary/nutrient intake + UK/Southall/SABRE/Bradford (found Dong, Richardson).
3. Europe PMC: South Asian + vegetarian/meat/fish intake + Canada/UK/India/Bangladesh (found Jessa).
4. Europe PMC: vegetarian + egg + fish + India + NFHS (off-topic hits).
5. Europe PMC: ICMR-INDIAB + carbohydrate/protein intake (found Anjana).
6. Europe PMC: ghee / clarified butter + India/South Asian intake (1,436 hits; no open population intake survey).
7. Europe PMC: dietary acculturation + South Asian migrants + generation (found only a protocol).
8. PubMed MCP: MASALA diet; Southall + Gujarati/Punjabi (zero results; PubMed needs all terms to match).
9. Web: Pew vegetarian by religion; NFHS-5 state-level fish/egg/meat.
10. Europe PMC: Nepal/Pakistan national dietary intake (nothing diet-specific).

**Forced-novelty pass:** I searched in non-English languages (Spanish, French, German, Portuguese) and for the "ghee" angle. It added nothing for the cards, but it showed that open non-English literature on South Asian diets is thin, and led to the ghee card where the evidence is only an author interpretation. A second novelty route, Pew (religion) rather than nutrition journals, added the largest regional and community numbers (cards 1-3).

## Walls and failures
- pmc.ncbi.nlm.nih.gov pages returned a browser verification screen to the fetch tool: treated as a wall; not worked round. Full text was taken from the Europe PMC API (documented, open-access only).
- Europe PMC full-text API gave HTTP 500 for PMC7269747 (Rodriguez 2020) and PMC9060882 (Reddy 2022): those are ABSTRACT only.
- No paywall, login or AI-ingestion notice met. Pew pages were read as plain HTML.

## Summary (5 lines)
1. Hypotheses H1/H2: H1 (leucine in dal) is not in this topic. H2 (low vitamin D): UK children of Indian, Pakistani, Bangladeshi origin were 40%, 42%, 50% deficient vs 3% White European (2004-07), but that tests skin, sun and season, not desk work or suburban living; adult and desk-work data were not found here.
2. "South Asian diet" is too coarse: vegetarian share ranges 8% to 92% by religion and 18% to 71% by region among Hindus; dairy and animal protein vary several-fold by Indian region; Bangladesh and Sri Lanka lean on rice and fish.
3. Could not open: NFHS-5 state fact sheets, Rodriguez 2020 and Reddy 2022 full text, any Hindi/Bengali/Tamil/Urdu journal, any open study with grams of ghee by region, any generational comparison with adequate size (second generation n=21).
4. Most nutrient-intake studies here are small (n = 34 to 96) or household-level; South Asian subgroups are often pooled.
5. A stranger should not conclude that all South Asians are low in vitamin D, or low in protein, or vegetarian, or that diet changes across generations; each number belongs to a named group, place and year.
