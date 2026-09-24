# Queen S — species, evolution, molecular systems, thought experiments

Date: 2026-09-24. Branch `feat/nutrient-atlas`. Protocol: `research/atlas/PROTOCOL.md` (File 2 species shape, File 4 `thoughtExperiments` shape).

## Question
Why do organisms hold the nutrients they hold, and why do we need them? The short answer the data keeps giving: most organisms hold a nutrient for their own reasons. Algae keep EPA and DHA to stay fluid in cold water. Plants keep vitamin C and carotenoids to handle light, and kelp keeps iodide as an antioxidant. Only bacteria and archaea build B12. Animals mostly inherit what their food or their microbes made. Some lineages (cats, guinea pigs, fruit bats, haplorhine primates) lost a synthesis enzyme because their diet made it redundant. They now depend on that diet.

## Outputs
- `src/atlas/data/species-core.json`: 60 species. Animals 26, plants 18, bacteria 6, algae 4, fungi 3, protists 2, archaea 1. There are 112 unique ref objects.
- `research/atlas/s-species/thought-experiments.json`: 14 thought experiments and 18 refs. `basis` breakdown: 12 literature, 1 mechanism, 1 speculative.
- Worker partials, kept as the audit trail: `partial-animals.json` (27) and `partial-plants-microbes.json` (34).

## Method
- Two workers ran in parallel, one on animals and one on plants, fungi, algae and microbes. Each wrote one partial file. The queen merged them, deduplicated them (no id collisions) and validated the result in node. The checks covered:
  - required keys
  - no empty strings or arrays
  - the kingdom vocabulary and the ref `type` vocabulary
  - `system` and `why` at 60 words or fewer
  - banned words
  - duplicate ref ids within a species, and ref ids reused across species with different URLs
  - the do-not-cite DOIs
  - every `species` in the thought experiments resolving to a species id
- **Fetching.** PubMed pages sit behind a cookie wall for WebFetch, so abstracts were read through NCBI E-utilities (esearch/esummary/efetch). NIH ODS pages returned 403 to WebFetch. The workers read them with curl, and the queen used the Linus Pauling Institute instead. Wikipedia `wiki` titles were checked against the Wikipedia API by the workers.
- The queen wrote the thought experiments from primary sources, reading each abstract or full text before citing it:
  - Pion 1987; Morris 2002; Zafalon 2020
  - Liu 2014; Sprague 2016
  - Webb 1988; Holvik 2005; Kuhnlein 2004
  - Nishikimi 1992; Merck Veterinary Manual; González-Montaña 2020
  - Tröhler 2003 (James Lind Library); Alloway 2009; Sooch and Ramalingaswami 1965
  - Hixson and Arts 2016; Mariani-Costantini 2007; Refsum 2001; LPI vitamin C

## Decisions and rejections
- **house-cricket dropped** (61 went to 60, the upper bound). Its B12, iron and zinc text leaned on a review of edible insects in general, and only Wikipedia supported its native range. Termite stays as the insect.
- **Bat species.** We use `large-flying-fox` (Pteropus vampyrus), because Cui 2011 confirms its GULO loss. We could not verify GULO status for the Indian flying fox or the Egyptian fruit bat. Some fruit bats (Leschenault's rousette) still have a working GULO; that is mentioned only as a contrast.
- **methanobrevibacter.** Its `nutrients` was changed from `vitamin-b12` to `cobalt`. Methanogens use cobamides such as factor III and pseudovitamin B12, not the form humans use. No source shows this species supplying usable B12 to its host, and the entry text says so.
- **Termite.** Cheseto 2024 reports B12 of 10.7–17.1 mg/kg. That is implausibly high, so the number is omitted.
- **Removed as unsourced by the workers:**
  - explanations for why the extreme vitamin C fruits hold so much (the entries say the reason is not established)
  - mango colour as a lure for seed dispersers
  - curcumin as a rhizome defence
  - Swiss-cheese holes
  - chicken ancestry
  - zoos adding pigment to flamingo feed
  - herd sizes in India
  - lutein and B12 in egg yolk
  - vitamin A in cod liver oil (not in the ODS table used)
- **Removed from the queen's thought experiments during self-check:**
  - "darker skin needs more UVB" (no ref attached)
  - the Kangra trial "shaped India's national programme" (the paper does not say so)
  - the guinea pig as "the classic scurvy model" (not in the cited abstract)
  - "bush sickness" and "South Australian coastal sands" (the review names coast disease in sheep and wasting disease in cattle, recorded in Australia in 1935)
- **Tardigrade skipped** (optional; no nutrient story strong enough to cite).
- The old-style "fish make omega-3" premise is reframed throughout: salmon, sardine, krill and hilsa entries credit algae and thraustochytrids as the source.

## Honest caveats carried in the data
- **amla:** the famously high vitamin C figures are questioned (Majeed 2009).
- **zinc-biofortified rice:** the Jongstra 2022 trial did not raise plasma zinc.
- **moringa:** human evidence is five small studies.
- **turmeric:** no successful double-blind trial (Nelson 2017).
- **bacteroides:** it consumes B12 rather than supplying it, and colonic K2 absorption is unclear.
- **spirulina:** mostly pseudo-B12 (Watanabe 1999).
- **polar-bear-to-tropics** is marked `speculative`. **rice-on-zinc-poor-soil** is marked `mechanism`, because the soil-to-grain chain is documented but the size of the effect on a village is not.

## Credibility fields (king update, 2026-09-24)
- Every ref object in all four files now has `authors` and `expertise`: 149 ref uses in `species-core.json` and 18 refs in the thought experiments.
- **PubMed/PMC refs (94).** Authors, full journal name and year came from NCBI esummary. Every NCBI title and year was checked against the ref's title and year: 0 mismatches, 0 wrong PMIDs.
- **Other journal articles.** Authors came from Crossref (Helliwell 2011, Yan 2022, Sirithanakorn 2021, Leahy 2010) or were read from the source page (Marier 1951, Ishii 2000, Hixson 2016, Mariani-Costantini 2007, Tröhler 2003).
- **Issuing bodies.** ODS, LPI and the Merck Veterinary Manual carry the body as `authors`.
- **`expertise` wording.** By default it names the study type and the journal. It uses the PubMed publication type when that is more specific (for example "Randomised controlled trial"). For the load-bearing thought-experiment refs it is hand-written: sample size and design.

## Serendipity
These went beyond the brief and are well sourced:
- **greater-flamingo.** Its pink comes from carotenoids in algae and brine shrimp, not from the bird. It is the cleanest visual example of "animals wear what they eat".
- **lobomonas.** Croft 2005 found that 171 of 326 algal species need B12 and get it from bacteria. B12 moves up the food web from microbes long before any animal is involved.
- **euglena.** A B12-requiring protist, historically used as a B12 bioassay.
- **indian-oil-sardine, hilsa, rohu.** Added for the India lens.
- **Thought experiments added by the queen beyond the brief:**
  - `maize-without-nixtamalization` (pellagra in Italy)
  - `human-diet-without-b12-sources` (Pune, Refsum 2001)

## Open questions and items for the king
- **Uncited inferences and positions:**
  - Lat/lon points for cattle, cat and goat have no source; they are nominal points. So do schizochytrium, methanobrevibacter and pseudomonas-denitrificans.
  - lobomonas has no known native range; its point is the Cambridge lab.
  - "Cod keeps its oil in the liver" is inferred from the ODS text, not quoted.
  - Guinea pig domestication in the Andes has no citation.
- **Ref years.** Worker ODS refs use the sheet's "Updated" year. Laboratory composition studies are typed `mechanism`, because the vocabulary has no "composition" type.
- **Needs a shared ref registry.** Ref ids are reused across species with identical objects. If the UI merges refs globally, ids are consistent: no id maps to two URLs.
- **Linking.** N queens' `concentrators.species` should point at these ids, for example acerola, guava, kakadu-plum, amla, brazil-nut, kelp, bacillus-natto and propionibacterium.
- **Index gap.** `human` exists as a species; the "ruminant vs human GULO" contrast lives in the human, guinea-pig and large-flying-fox entries.
- **Possible future thought experiments:**
  - a koala moved off eucalyptus
  - a panda on a bamboo die-off
  - a Brazil nut grown on selenium-poor versus selenium-rich Amazon soils
