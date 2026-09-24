# Queen C3 — cascades for fats, amino acids and bioactives (File A)

Output: `src/atlas/data/cascades-fats-aminos-bioactives.json`, which has 42 cascade entries and 120 refs.
It covers every id in `nutrients-fats-aminos.json` (21) and `nutrients-bioactives.json` (21).
Built 2026-09-24. `node scripts/atlas/validate.mjs` reported 0 errors and 0 warnings.

## Method
- Refs already verified by queens N3/N4 were reused by id, copying their full objects. 101 of the 120 refs come from those two nutrient files.
- I added 19 new refs. For each one I fetched the PubMed abstract through NCBI E-utilities, or the full text through Europe PMC or ODS (curl with a browser UA). Each claim was checked against the fetched text.
- Cell and pathway ids come only from the PROTOCOL-2 shared lists. The build script (`scratchpad/c3/build.mjs`) checks ids, word limits, banned phrases and that every ref id resolves.
- Stages were written only where a human depletion state is documented. Bioactives with no deficiency state (coq10, lipoic acid, inositol, betaine, beta-carotene, lutein-zeaxanthin, lycopene, astaxanthin, flavanols, anthocyanins, curcuminoids, sulforaphane, ergothioneine, queuine, pqq, nitrate, polyamines) get a single honest entry. Glycine and proline get the same treatment, because no human deficiency has been shown.

## New sources (all fetched)
- Wolff 2025, Nutr Clin Pract (PMID 39961748, full text via Europe PMC). EFAD timescales: 2–3 days in preterm infants, 7–10 days in malnourished adults, and weeks to months in well-nourished adults. It also gives the T:T ratio above 0.2, the 1958 infant study (15 of 24) and how insulin locks away adipose linoleic acid. The first author works for Baxter; this is noted in `expertise`.
- Holman 1982, AJCN (6801965). The human ALA-deficiency case: neurological signs after 5 months, reversed with ALA.
- Lim 2005, J Neurochem (16135079). In rats, n-6 DPA replaced 63–65% of brain DHA but not its function.
- Geggel 1985, NEJM (3917547). Taurine on long-term PN: plasma 26 vs 57 µmol/L, abnormal ERG in 8 of 8 children, and 3 of 4 normalised with taurine.
- El-Hattab, GeneReviews Primary Carnitine Deficiency (22420015).
- ODS Niacin fact sheet (curl). The 1:60 tryptophan-to-niacin ratio; tryptophan becomes NAD only beyond protein-synthesis needs. ODS Carnitine (curl) confirmed that 95% of carnitine is in heart and skeletal muscle.
- Heyland 2022 NEJM (36082909), RE-ENERGIZE burns trial: no benefit. Novak 2002 (12352035): the earlier positive meta-analysis. Together with REDOXS, these give the "mixed" glutamine story.
- Popovic 2007 (17513447) on arginase-expressing myeloid cells and T-cell arginine deficiency after trauma. Davis 2011 (21150584) found plasma arginine 41% lower in sepsis.
- Wolfe 2006 AJCN (16960159): muscle as the amino-acid reservoir.
- Titi-Lartey StatPearls (32644650) for the classic kwashiorkor/marasmus definitions. Pham 2021 (33359074) for the view that kwashiorkor is more than protein lack, with methionine and glutathione depletion.
- Hussain 2004 (15214256): lysine-fortified wheat flour in Peshawar families improved child growth and immune markers.
- Armstrong 2018 (already a ref; full text via Europe PMC) for the osmotic thresholds. Vasopressin: 280–288 mOsm/kg. Thirst: 286–298. Normal range: 285–295. Body water is held within 0.5% day to day. About 1% body-mass loss raises vasopressin, and older adults have a blunted thirst response.
- Cheuvront 2014 (24692140): a threshold of 2% or more for endurance loss, with only a small effect on cognition. ACSM 2007 (17277604): keep losses under 2%.
- Van den Akker 2010 (19904202): the term fetus makes tyrosine at considerable rates, so tyrosine is not essential at term.
- Donohoe 2011 (21531334): colonocytes use butyrate as their main fuel. Desai 2016 (27863247): fibre-starved microbes eat the mucus layer (mice).
- EFSA DRV summary (already a ref; PDF fetched): 25 g/day of fibre is adequate for normal laxation.

## Rejected or softened
- LPI pages (efa, niacin, fiber) returned a Cloudflare challenge or 429 this session. Claims attributed to `lpi-*` refs are restricted to what queens N3/N4 had already recorded from those pages.
- NCBI Bookshelf (MSUD GeneReviews) was blocked. I dropped a planned claim about isoleucine/valine deficiency skin lesions during MSUD over-treatment.
- Cahill 2006 (starvation) abstract is autobiographical and has no protein-sparing numbers, so I did not cite it. The "muscle as reserve" point rests on Wolfe 2006 alone.
- Several unsourced phrases were removed after self-review: "faster in older adults", "ICU weakness", "heavy drinkers", "microbiome shifts within days", "collagen is one-third glycine", and "carnitine leaks into urine".
- The arginine supplementation benefit is described as disputed, not supported.

## Open questions
- DHA: no human deficiency disease is defined. The "function falters" stage rests on rat data and is labelled as animal evidence.
- Isolated deficiency of a single essential amino acid (other than histidine in Kopple's ward study) is not seen in free-living people. Those cascades describe protein-energy malnutrition, with the specific amino acid's role noted.
- Pathways and cells files do not exist yet. Ids follow PROTOCOL-2; the validator will cross-check once they land.

## Serendipity
- **The brain's look-alike fat (Lim 2005).** Rats starved of omega-3 kept their brain membranes "full" by swapping in n-6 docosapentaenoic acid, which differs from DHA by one double bond. The membranes looked normal, but water-maze learning did not recover. This is a clean lesson that the body can fill a slot without filling the function.
- **Fibre-starved microbes eat you (Desai 2016).** Without fibre, gut bacteria in mice switched to eating the colon's own mucus, and a pathogen then got through. It could make a good body-map or "what if I skip fibre" card.
- **Lysine flour in Peshawar (Hussain 2004).** This is a South Asian trial showing lysine limitation in a wheat diet: children grew more when their atta carried extra lysine. It is the experimental twin of "dal-roti works".
