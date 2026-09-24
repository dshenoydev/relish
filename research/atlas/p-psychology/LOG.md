# Queen P — psychology of eating: log

Output: `src/atlas/data/behavior-p.json` (18 entries, 33 refs). Done by the queen alone, no workers (2026-09-24).

## Method
- Candidates were found with PubMed E-utilities (esearch), then each one was checked with esummary and efetch
  (authors, year, DOI, publication type, abstract). Every number in the JSON comes from an abstract or page we fetched.
- Non-PubMed items were checked through the Crossref API (Lally 2010, Raghunathan 2006, Carvalho 2016, Tian retraction
  notice, Maier 2022) or WebFetch (Maier 2022 full text on PMC, LPI B12 page, Surrey interview with Lally, Azim Premji
  University repository record for Natrajan & Jacob).
- Checked against `research/00-king/do-not-cite.json`: no Wansink work. Tian 2018 appears only as its retraction notice
  (10.1037/pspa0000374), as the list allows.

## Entries and evidence grades
- strong: repeated exposure (Birch 1982, Wardle 2003 RCT, Nekitsing 2018 meta-analysis; merged with Galloway 2006 on
  pressure), neophobia heritability (Cooke 2007, h² 0.78), social modelling (Cruwys 2015, 64 of 69 experiments).
- moderate: sensory-specific satiety / variety (Raynor & Epstein 2001), taste-focused labels (Turnwald 2019: +29% vs
  health labels), habit timeline (Lally 2010: median 66 days, range 18–254), implementation intentions (Adriaanse 2011:
  d = 0.51 adding healthy foods, 0.29 cutting unhealthy ones), Indian vegetarian rules and B12 (Refsum 2001: 47% low B12
  in Pune, partly explained by diet; LPI), religious fasting (Sarri 2004/2005, Crete), stress and sleep (Hill 2022,
  g ≈ ±0.11; Al Khatib 2017, +385 kcal/day), food insecurity (Hanson & Connor 2014).
- weak or none (the "did not replicate" or "overstated" set): TAS2R38 and vegetables (one small lab study), human
  flavour-nutrient learning (Yeomans 2012 calls it elusive), nudges after publication-bias correction (Mertens 2022
  d = 0.45 falls to 0.04 overall, food 0.27 with CI [0.00, 0.64], Maier 2022), the scarcity mindset (Mani 2013 vs
  Carvalho 2016 null at payday; O'Donnell 2021 audit of 20 replications, mixed), menu labels (Cochrane: −47 kcal/meal,
  low-quality evidence), supplement licensing (Chiou 2011, one lab), ego depletion (Hagger 2016, d = 0.04) plus the
  retracted Tian 2018 rituals paper.

## Rejected or not used
- Any Wansink "mindless eating" claim (small plates, bowl size, fruit-bowl visibility): banned.
- ODS B12 fact sheet: 403 from WebFetch and empty from curl, so we used the Linus Pauling Institute page instead.
- The EPW page for Natrajan & Jacob 2018 is paywalled, and the open PDF's TLS certificate had expired. We cite the
  repository abstract only ("vegetarianism is much less than claimed"). The widely quoted "only ~20% of Indians are
  vegetarian" figure is **not** in the JSON because we could not read it in the source.
- Baumeister's 1998 "radishes and cookies" origin study is not cited, because we did not fetch it.
- We looked for an independent replication of Chiou 2011 (supplement licensing) and found neither a replication nor a
  failed one. The JSON says so.

## Open questions
- No prospective study of Hindu vrat or Jain dietary rules and nutrient status was found in this pass; the fasting
  entry leans on Cretan Orthodox data. That is a gap worth a worker.
- TAS2R38 results are inconsistent across cohorts; a later pass should find a systematic review before we upgrade it.
- The "unhealthy = tasty" intuition (Raghunathan 2006) is one marketing paper; a meta-analysis would strengthen it.
- Scarcity: Mani 2013's farmer study was run in India (sugarcane growers, as commonly reported). The abstract we fetched
  does not say where, so the JSON does not claim it.

## Serendipity
- **Knowing the calories blocks the learning.** Gould, Zandstra & Yeomans 2018 found that telling people a drink's energy
  content stopped flavour-nutrient liking from forming. Labelling may change not only what we choose but what our
  palate learns. Added to the flavour-nutrient entry.
- **Orthodox fasters kept their iron.** Despite 40-day meat-free periods, Cretan fasters' ferritin rose during the
  Christmas fast (Sarri 2005), a counterpoint to the reflex that any plant-leaning rule costs iron.
- **The Pune B12 finding cuts both ways.** Non-vegetarians were deficient too (Refsum 2001), so "vegetarian = B12 risk"
  is incomplete; how often animal foods are eaten may matter more than the label on the person.
