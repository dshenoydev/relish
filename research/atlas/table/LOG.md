# Queen TABLE — log

Output: `src/atlas/data/table.json` (10 digestion steps, 16 sections, 8 eating-out entries, 70 refs).
Validator: `node scripts/atlas/validate.mjs` gives 0 errors and 0 warnings (2026-09-27).

## Method
- PubMed E-utilities (esearch, esummary, efetch abstracts) for every paper. Each cited number was read
  in the abstract or, where noted, the full text.
- Full text read: Steinert 2017 (PMC, hormone timings), Urban 2016 (full text through BioC; Indian-cuisine
  figure from the results), Young & Nestle 2002 (PMC), den Besten 2013 (PMC), Power & Schulkin 2008 (PMC),
  Abell 2008 consensus (SNM journal), Lee/Erdogan/Rao 2014 (J Neurogastroenterol Motil), NCHS Data Brief 322,
  the National Academies 2004 water release, the WHO 2015 sugars release, and ICMR-NIN *Dietary Guidelines
  for Indians 2024* (full PDF downloaded, text extracted: tea/coffee p. ~95, water Guideline 14, reused oil,
  street food).
- No Wansink. Buffet, plate-size and "mindless eating" claims rely on Rolls (1981, 2002, 2006), Raynor &
  Epstein 2001, Hollands 2015 Cochrane and Kosīte 2019. The do-not-cite list has been checked, including the
  banned BMC buffet-pricing paper.

## Findings that shaped the file
- **The 20-minute lag.** We found no original study that measured it. Popular pieces (Live Science,
  HuffPost, The Appetite Doctor) repeat the number without a primary source. What does hold up: CCK rises
  10–15 min after nutrients reach the duodenum (Steinert). PYY and GLP-1 run higher when a meal is eaten
  over 30 min rather than 5 (Kokkinos 2010). Slower eating reduces intake across 22 experiments (Robinson
  2014), but hunger afterwards does not differ. Graded **moderate**. The section presents it as a rule of
  thumb.
- **Hara hachi bu** is graded **weak**. Willcox 2007 describes a whole cohort's low energy intake, not the
  rule by itself. Fukkoshi 2015 (330 website users) and Kimura 2011 (290 men) are cross-sectional. A dietitian's commentary in The Conversation (Aisling Pigott) also says nobody has tested the rule on its own. We added an ED refer-out line (ANAD).
- **Chewing.** Li 2011 is positive (11.9% less eaten). Zhu 2013 found hormone changes but no change at the
  next meal. The Miquel-Kergoat 2015 meta-analysis has I² 93% and publication bias, and its lead author works
  for Wrigley. We say all of this.
- **Mindful eating and "does understanding help".** Graded **weak** for intake and weight (Grider 2021:
  little effect, poor-quality trials; Fuentes Artiles 2019: −0.35 kg vs no programme, the same as ordinary
  diets). It is **moderate** for binge and emotional eating (Katterman 2014). Hunger training was feasible
  but gave no extra weight loss (Schembre 2022). Knowledge links only weakly to diet (Spronk 2014).
- **Screens.** The Gough 2026 AJCN update (50 studies) softens Robinson 2013. The effect on the same meal
  is not significant overall (SMD 0.12). It is significant for passive TV (0.27) and for later eating (0.42).
  This is why we answer "eating with nothing at all is not required".
- **Tea and coffee with meals.** Coffee 1 h *before* a meal had no effect on iron (Morck 1983). Coffee 1 h
  *after* still inhibited. Tea 1 h after halved the inhibition (Ahmad Fuzi 2017). The two studies do not
  line up neatly, and the section says so. ICMR-NIN 2024 advises a 1-hour gap before and after meals.

## Rejected or not used
- Açaí-bowl sugar figures ("600 kcal, 75 g sugar") appear in Healthline and Parade without a primary source,
  so we did not use them. The açaí entry leans on Flood-Obbagy 2009 (whole fruit vs purée or juice), DiMeglio 2000
  (liquid sugar) and the WHO free-sugars definition instead.
- A biryani composition paper (ResearchGate, 434 kcal/100 g) is not in PubMed and we could not confirm its
  venue, so we did not use it. The Indian-restaurant numbers come from Urban 2016 (US, bomb calorimetry, 1,250 kcal/meal)
  and Jaworowska 2012 (UK, 4.73 g salt per portion).
- Wang 2015 gives transit medians only in its full text, which is paywalled. We cite it only for the sex
  differences stated in the abstract. The ranges come from Lee 2014.
- Degen 1996 is cited only for "single measurements vary a lot within a person", as its abstract states.
- Wansink & van Ittersum 2012 (fast-food lighting) was excluded: same lab, not independently replicated.

## Serendipity
- **Cold water filled people more than warm.** In Fujihira 2020, 500 ml at 2 °C before a meal gave 19–26% less
  eaten than water at 37 or 60 °C (11 men), possibly through slower gastric contractions. This runs against the
  folk belief that hot food fills you more. Baskentli 2021 shows people *expect* hot food to be more filling.
  Both went into `food-temperature`.
- **Plate size, corrected.** The 09-innovation-frontier senses file says plate size has "a large effect when
  self-served". The pre-registered Kosīte 2019 trial, which that file cites, found no clear difference
  (d = 0.07, +3%). Its authors suggest earlier meta-analyses overstated the effect. The king may want that raw
  file corrected.
- **A glass of water barely touches stomach acid.** pH rose above 4 for about 3 minutes, then acid returned
  (Karamanolis 2008). This answers the "water dilutes digestion" worry.
- **Your ghrelin learns your timetable.** It nearly doubles before scheduled meals and falls within an hour
  (Cummings 2001). This hints at why irregular meals can feel harder.
- **Amylase genes follow ancestral diets.** People from high-starch populations carry more AMY1 copies (Perry
  2007). We use this in digestion step 2 as a concrete example of "shared machinery, different settings".

## Open questions
- No trial tests hara hachi bu by itself.
- There is no South Asian restaurant composition study for India itself. The Indian Nutrient Databank has
  recipes, but we found no measured restaurant thali or biryani data from Indian cities.
- We found no controlled trial of hot versus cold *food*, only drinks and soups, so the temperature evidence is thin.
