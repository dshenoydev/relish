# Queen Treats: LOG

Output: `src/atlas/data/treats.json` (PROTOCOL-4 File 5): 12 sections, 12 rooms, 13 nostalgia snacks, 66 refs.
Every ref was resolved through NCBI E-utilities (esearch + esummary + efetch abstract) or fetched
directly (WHO, FDA, ANAD, Wikipedia pointer). Numbers in the JSON come from abstracts I read, not from memory.
`node scripts/atlas/validate.mjs` → 0 errors, 0 warnings.

## Owner's asks, and where they landed
| Ask | Where | Grade |
|---|---|---|
| Do treats make you feel good ("sugar rush") | `sugar-rush` (Mantantzis 2019; Macht 2007) | strong: no mood benefit, more fatigue at 1 h |
| Comfort food and mood | `comfort-food` (Wagner 2014; Troisi 2011; Kuijer 2014) | moderate |
| Coffee and mood/alertness | `coffee` (James & Rogers 2005; Rogers 2010; Wang 2016; Drake 2013; FDA) | moderate |
| Nostalgic snacks, hyper-palatability, Hall 2019 | `hyper-palatable`, `nostalgia`, `nostalgia[]` | strong / moderate |
| "Make the brownies, then share them" | `nostalgia` rule; brownie-mix card (Aknin 2020 RRR; Hollands 2015) | moderate |
| How often to indulge | `how-often`: states plainly there is no evidence-based number; anchors on WHO/AHA sugar ceilings | weak (by design) |
| Cost to a strength goal | `strength-goals` (Morton 2018; Staples 2011): cost = displacement of protein | moderate |
| How you will feel afterwards (separately) | `how-you-feel-after` (Mantantzis; Wyatt 2021 PREDICT; St-Onge 2016) | moderate |
| What abs take + ED safety | `abs` (Shungin 2015 genetics; Vispute 2011; Rossow 2013; Helms 2014; IOC REDs 2023) + ANAD 1-888-375-7767 | moderate |
| Treat principles, each graded | `treat-principles`: 7 rules, portion strong, screens moderate, with-meal/earlier/before-bed weak, sharing moderate with caveat, savouring moderate | mixed |
| Restraint and rebound; Minnesota | `restriction-rebound` (Kalm & Semba 2005; Polivy 1996; Herman & Mack 1975; Urbszat 2002; Westenhoefer 1999/2013; Jebeile 2023) | moderate |
| Thinking patterns | 12 rooms, each with trap, evidence, reframe, 24-h/2-week experiment, 3 choices incl. "Have it, mindfully" | per room |

ED refer-out lines (ANAD or clinician) appear in `abs`, `restriction-rebound`, rooms `earned-it-gym` and `already-blown-it`.
No calorie counting, streaks, weight tracking, or moral food words; experiments rate feelings (energy, sleep, craving, satisfaction).

## Honesty calls
- **Sugar rush is a myth, but taste is not.** Kept both: the meta-analysis says no mood lift from carbohydrate; Macht shows palatable chocolate eases a bad mood for about 3 minutes.
- **Comfort food**: Wagner's null (comfort food = other food = no food) is the headline; Troisi's belonging result is framed as where the comfort likely comes from, not as a reason to eat it.
- **Coffee**: withdrawal-reversal (James & Rogers; Rogers 2010) stated fairly alongside the observational depression association (RR 0.76), labelled as association.
- **Sharing**: Ruddock 2019 shows eating with friends *raises* intake (SMD 0.76). So "share it" is framed as splitting the portion, not as eating socially, and graded moderate.
- **Prosocial spending**: cited the 2020 registered replication (mixed: Exp 2 null, Exp 1 and 3 positive, small) rather than leaning only on Dunn 2008.
- **Moral licensing**: d 0.31, larger in published than unpublished studies; Schubert 2013 shows people do not usually eat back exercise in the hours after. The "earned it" room targets the food-as-reward story, not a calorie ledger.
- **What-the-hell effect**: evidence is mainly small lab preload studies (Herman & Mack 1975) plus Marlatt's abstinence violation effect; wording says "well described", not "proven".
- **Timing rules** (earlier in day, not before bed, with a meal) are graded weak: Vujović 2022 tested whole meals; Shukla 2015 is an 11-person pilot in type 2 diabetes; sleep links are small and partly correlational.
- **Abs**: no validated body-fat threshold for visible abs was found, so none is given. Used Rossow's single-athlete case (14.8% → 4.5%, testosterone to a quarter, mood disturbance ×7, strength not recovered at 6 months) as what the extreme costs.
- The owner's after-dinner example is written into the `after-dinner-sweet` room as a cued habit (Lally 2010; Adriaanse 2011; Skorka-Brown 2014; Kemps 2005 visuospatial craving interference; Ledochowski 2015 walking).

## Rejected / not cited
- Any Wansink work (exercise-licensing "Werle, Wansink & Payne 2011", "small portion satisfies cravings" van Kleef/Wansink 2013): banned; replaced with Blanken 2015 and Morewedge 2010.
- Tian et al. 2018 (rituals and self-control): retracted; used Vohs 2013 "Rituals enhance consumption" instead and noted the distinction in its `expertise`.
- Gallagher 2000 healthy body-fat ranges: could not open full text to read the table (403), so it is not cited.
- Kalm & Semba full text (403): cited only for what the abstract states (36 men, >25% weight lost, irritability, apathy). The ~6-month duration comes from the Wikipedia pointer (Keys 1950); refeeding binges and preoccupation from Polivy 1996.
- Fresh-start effect (Dai, Milkman & Riis 2014): not in PubMed and not fetched; the Monday room uses Urbszat 2002 and Polivy & Herman 2002 instead.
- Pietiläinen 2012 twin study is cited only at section level (dieting episodes predict weight gain, partly genetic); not turned into a rule.

## Serendipity
- **Tobacco companies and hyper-palatable food (Fazzino 2024, Addiction).** From 1988 to 2001, foods from tobacco-owned brands were 80% more likely to be carbohydrate-and-salt hyper-palatable. Added as a number in `hyper-palatable`; it supports "the pull is designed, not a personal weakness".
- **Sugar does not make children hyper (Wolraich 1995, JAMA).** 23 blinded studies, no reliable effect. Added as section `sugar-and-kids`; it pairs with the adult sugar-rush myth and helps families avoid framing treats as danger.
- **Imagined eating reduces actual eating (Morewedge 2010, Science).** Used in the "just one bite" room.
- **Guilt framing predicts worse outcomes (Kuijer 2014).** Strong support for Relish's no-moral-words rule; worth a standalone card for the language style guide.
- **PREDICT glucose dips (Wyatt 2021)** give a physiological hook for "how you feel afterwards" with a strong self-experiment angle; note the Zoe conflict of interest in the ref.

## Open questions for the king
- `nostalgia[]` items carry `refs` (not in the File 5 schema example, but allowed); drop if the UI does not render them.
- Brand cards make no health or composition claims about specific products; the "why" lines describe experience and general mechanisms only.
- Link targets for `behavior-p.json` ideas (habit-66-days, implementation-intentions, social-modelling, stress-sleep, sensory-specific-satiety) are cited here with the same ref ids, so the UI could cross-link.
