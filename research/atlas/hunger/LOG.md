# Queen Hunger: log

Date: 2026-09-27. Output: `src/atlas/data/hunger.json` (PROTOCOL-6 File 8).
Counts: 17 sections, 8 scenarios, 6 personas, 50 refs (all used; none unused).
Validator (`node scripts/atlas/validate.mjs`): 0 errors, 0 warnings. JSON parses.

## Owner's questions, as interpreted
- How often to fast; whether to resist either way; eat when not hungry; wait when hungry.
- How full after a meal (kept short; the Table plate already covers hara hachi bu and fullness
  science, so the section links to it in prose).
- Heavy breakfast (07:00) and lunch (12:00), no dinner hunger: skip dinner? Effects? Compensatory math?
  Eat the next breakfast at 05:00 and space meals out?
- Personas: flexible riser; long commuter (~2 h train each way, lunch and dinner at work from home);
  plus night-shift worker, student, parent of small children, older adult living alone.
- Religious fasts (Ramadan, Navratri, ekadashi, Lent), who should not fast, hunger vs appetite vs
  stress, ED safety with ANAD 1-888-375-7767 (and Tele-MANAS 14416 for India).

## Neighbours checked to avoid duplication
- `timing.json`: meal frequency, protein spread, biggest breakfast, lunch-dinner spacing, late eating,
  bedtime rule. Linked in prose ("The Timing plate covers...") rather than repeated.
- `table.json`: fullness physiology, 20-minute lag, how full to feel (hara hachi bu), eating speed.
  Linked in prose.
- Reused refs with identical id + url: mamerow-2014, kim-2015, jager-2017, wolever-1988, cummings-2001,
  rolls-2006, schembre-2022, sievert-2019, vujovic-2022, gupta-2017, dallacker-2019, anad-helpline
  (timing.json's URL, https://anad.org/get-help/, re-fetched 2026-09-27).

## How sources were read
PubMed abstracts pulled with NCBI E-utilities (efetch, rettype=abstract) and read in full; web pages
fetched and quoted. Every number in the JSON appears in the fetched abstract or page.

## Key findings (the skip-dinner / earlier-breakfast math)
- Compensation is loose, in both directions:
  - Skipping a ~624 kcal breakfast raised lunch by 144 kcal; net 408 kcal less by day's end
    (Levitsky & Pacanowski 2013, metabolic unit crossover).
  - After a 36-h fast (~12 MJ deficit), next-day intake was 12.2 vs 10.2 MJ: about one-sixth made up
    (Johnstone 2002, 24 lean adults).
  - After 13 days of eating 35% more, intake went straight back to baseline, not below; 1.3 of the
    2.3 kg gained was lost over 21 days via ~14% higher expenditure (Levitsky 2005, 12 adults).
  - Bath Breakfast Project: breakfast eaters ate 539 kcal/d more but moved 442 kcal/d more; no
    weight difference (Betts 2014).
  - Conclusion written: the body keeps loose books over days, mostly via expenditure; do not "pay
    back" a feast.
- Dinner skip vs breakfast skip (Nas 2017, 17 adults, respiration chamber): 24-h energy expenditure
  +41 kcal/d (no breakfast) and +91 kcal/d (no dinner) vs three meals; 24-h glycaemia unchanged;
  glucose after lunch +46% on the breakfast-skip day vs dinner-skip day. Ogata 2019 (10 men, 6 days)
  also found higher post-lunch and 24-h glucose with breakfast skipping. So after heavy daytime
  meals, dinner is the gentler meal to skip.
- Gap arithmetic: lunch ends ~12:30 → breakfast 07:00 = ~18.5 h; 05:00 = ~16.5 h. Early windows
  ending by 15:00 improved insulin sensitivity without weight loss (Sutton 2018) and a 07:00-15:00
  window plus restriction gave 2.3 kg more loss than ≥12 h (Jamshed 2022). Nothing supports waking
  early to eat; short sleep raises hunger 24% and ghrelin 28% (Spiegel 2004). Advice: eat breakfast
  when hunger returns; on two-meal days put a generous protein serving in both (Mamerow 2014, Kim 2015).
- Fasting overall: Cochrane 2026 (22 RCTs) found IF ≈ regular dietary advice; BMJ 2025 NMA (99 RCTs)
  found only alternate-day fasting beat continuous restriction (-1.29 kg), in trials <24 weeks; NEJM
  2022 (139 adults, 12 months) and TREAT 2020 (116 adults) found no significant difference.

## Rejected or dropped
- de Cabo & Mattson NEJM 2019 review: abstract not available via PubMed; not read in full, not cited.
- USDA FSIS "Keeping bag lunches safe", foodsafety.gov, USDA press release, USCCB HTML page, PIB
  Tele-MANAS release: all returned 403 to our fetchers. Replaced with CDC "Four steps" (2-hour /
  1-hour above 90 °F rule, fetched), Clemson extension bag-lunch fact sheet (two cold sources,
  insulated bottle, no-fridge foods, discard leftovers; fetched), USCCB Lent PDF (fetched and text
  extracted), and DGHS MoHFW page for Tele-MANAS 14416 / 1800-89-14416 (fetched).
- A claim that Indian adults' meals spread across 15+ hours (Gupta 2017) was removed: not checked
  against the abstract in this session.
- "Hungry again in four to six hours" rule of thumb: removed as unsourced.
- Ekadashi: no peer-reviewed PubMed source found (only a ResearchGate PDF and devotional sites).
  Used Wikipedia as a labelled encyclopedia pointer, only for frequency (~24/year) and range of
  practice. Owner may want a better source; marked weak in spirit.
- Lent rules are Catholic (USCCB) plus Greek Orthodox (Trepanowski 2010); other Christian traditions
  not covered.
- Hunger vs appetite definitions: no single authoritative definitional source fetched; section rests
  on Adam & Epel 2007 (stress) and Spiegel 2004 (sleep); the "would a plain meal satisfy me" test is
  labelled weak.
- The Equip Health mechanical-eating explainer is a commercial provider's RD-written article; typed
  `news` (background tier) and used only for the ED-recovery rule.
- Varady (NIDDK interview) is at University of Illinois Chicago, not NIH; wording corrected.

## Do-not-cite check
No Wansink, Tian 2018 or Storhaug 2017. Levitsky papers are Cornell but not Wansink (checked authors).

## Open questions
- Pregnancy and Ramadan: Pradella 2024 (small later-life offspring differences, low-moderate
  evidence) vs Al-Taiar 2025 (little evidence of birth harm). Presented as uncertain; "decide with
  your obstetrician".
- No trial tests "skip dinner after a heavy day" in free-living people over weeks; the Nas 2017
  chamber day is the closest.
- A `--net` link check was not run (1,400+ URLs across all files; machine-headroom rule). All
  hunger.json URLs were fetched individually during research.

## Serendipity
- Qian 2022 (PNAS): in simulated night work, confining meals to daytime prevented a 26% rise in
  depression-like mood. Used for the night-shift persona; possibly worth a line in any mood/food plate.
