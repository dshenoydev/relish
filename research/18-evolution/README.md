# 18 Evolution: bodies, food history, lifespan (2026-10-28)

Amit's ask (voice-dictated): explicit articles on what our bodies evolved for, how the food industry and eating
changed, how life expectancy changed, and which cultures live longest; "the Indian lifespan was quite high even more
recently because of the way people lived"; "why we may have evolved to go for a run in the morning, obtain the food,
eat it, run again"; "evolution happens on a timescale of tens of millions of years".

Interpretation and corrections carried in the articles:
- **Timescales.** Primates ~56 Ma (fossils) to 63-70 Ma (corrected DNA clocks); human-ape split 8-6 Ma; Homo by
  2.8 Ma; Homo sapiens ~315 ka; farming ~12-10 ka; roller-milled flour ~1870. But food genes can move in thousands
  of years: lactase persistence (~7,000-year sweep in East African herders), AMY1 copies (duplication ~279 ka, before
  farming, then rising in West Eurasians over the last 12,000 years). Consistent with `the-amylase-mirage`
  (Mathieson 2018: AMY1 increase precedes agriculture).
- **"Cavemen ran every morning."** Not supported as a daily routine. Hadza: ~135 min/day MVPA (heart-rate), mostly
  walking (women 5.8 km/day, men 11.4 km/day), ~9.9 h/day resting, often squatting. Endurance running is a debated
  hypothesis (Bramble & Lieberman 2004 vs. the cost/rarity critique, answered by Morin & Winterhalder 2024).
- **"Indians lived very long until recently."** Not for averages: India's life expectancy at birth was ~23 in 1911,
  ~41 in 1950, ~72 in 2024. Low averages were driven by child deaths; in forager data adults who reached 15 often
  lived to their late 60s-70s (modal adult death 72). Activity was higher: urban Indians today are more inactive
  than rural (65.0% vs 50.0%).
- **Kerala.** Highest in India in 1970-75 (62.0 years). In 2016-20, Delhi led overall (75.8); Kerala's women had the
  highest female life expectancy (78.0). Do not say "Kerala is India's longest-lived state" without the period.
- **Blue Zones.** Present as a dispute: Newman's preprint (not peer-reviewed) vs. validation studies (Okinawa 2008)
  and the 2024 researcher rebuttal (reported by Popular Science). Okinawa's advantage now limited to older ages.

## Articles

| Slug | Title | Raw notes |
|---|---|---|
| evolution-timescale | Is your body older than farming? | raw/evolution-timescale.md |
| built-to-move | Built to walk, then rest | raw/built-to-move.md |
| how-eating-changed | How did eating change, fire to dal-chawal? | raw/how-eating-changed.md |
| food-industry-timeline | Mills, tins, packets: food's factory years | raw/food-industry-timeline.md |
| life-expectancy-over-time | Did our grandparents really live longer? | raw/life-expectancy-over-time.md |
| who-lives-longest | Where do people really live longest? | raw/who-lives-longest.md |

## Revision 2026-10-28
After an evidence audit (58 supported, 16 partly, 1 contradicted) and editorial review: wording matched to sources,
new sources Dicken 2025 (Nat Med), Austad & Pes 2025 (Gerontologist), MoSPI Table 2.9 (India life expectancy by age,
1881-2004), NIDDK lactose page; voice files written for all six. Key finding: in 1911 a 20-year-old Indian could expect
only ~28 more years, so even adult longevity was short then; the forager 'adults lived to ~72' result is not about India.

## UNRESOLVED / cut
- India 112 emergency number (official MHA page not readable by script); FSSAI gazette text (trade-press clipping cited);
  Kingsley Davis 1951 / Census 1931 actuarial report (not online).
- Primate origin "tens of millions of years" kept only as the Steiper & Seiffert numbers (56 Ma fossil; 63-70 Ma
  corrected clocks); older 80+ Ma clock estimates not used.
- Canning (Appert, 1810) and margarine invention (1869): only popular or non-English sources found; cut.
- Pickering & Bunn 2007 critique of endurance running: no abstract reachable; the critique is cited through Morin &
  Winterhalder 2024's own statement of the two challenges.
- Spice trade: no source fetched; cut.
- Historical physical activity of Indians (pre-1950) measured directly: none found; only today's urban/rural gap.
- Okinawa's prefectural ranking drop (e.g. "26th in 2000"): not in the fetched source; cut.
- India's 1918 influenza toll: not fetched; cut.

## Search lexicon
```json
{
  "evolution-timescale": {
    "phrases": ["evolution", "how long does evolution take", "evolution timeline", "human evolution", "caveman diet", "paleo diet", "paleo", "are we built for rice", "are humans meant to eat meat", "ancestral diet", "evolved to eat", "mismatch hypothesis", "how old are humans", "homo sapiens age"],
    "articles": ["evolution-timescale", "the-amylase-mirage", "milk-and-the-gradient"]
  },
  "built-to-move": {
    "phrases": ["caveman", "caveman workout", "were cavemen runners", "born to run", "hunter gatherer activity", "hadza", "persistence hunting", "endurance running", "how active were our ancestors", "are humans made to run", "squatting vs sitting", "evolved to walk"],
    "articles": ["built-to-move", "the-walk-after", "move-today-sleep-tonight"]
  },
  "how-eating-changed": {
    "phrases": ["history of food", "how eating changed", "what did our ancestors eat", "when did humans start cooking", "cooking hypothesis", "millets decline", "green revolution", "traditional indian diet", "pehle log kya khate the", "what did nani eat"],
    "articles": ["how-eating-changed", "grandma-was-right", "many-kitchens"]
  },
  "food-industry-timeline": {
    "phrases": ["food industry history", "history of processed food", "is all processed food bad", "are frozen vegetables healthy", "why is milk pasteurised", "trans fat vanaspati", "dalda", "food marketing to kids", "packaged food history"],
    "articles": ["food-industry-timeline", "journey-of-ultra-processed-food", "read-the-back"]
  },
  "life-expectancy-over-time": {
    "phrases": ["life expectancy", "life expectancy history", "did people live longer before", "did people live longer in the past", "people used to live longer", "grandparents lived longer", "did our grandparents live longer", "indian life expectancy", "life expectancy india 1900", "hunter gatherer lifespan", "how long did cavemen live", "kerala life expectancy", "pehle log zyada jeete the"],
    "articles": ["life-expectancy-over-time", "who-lives-longest"]
  },
  "who-lives-longest": {
    "phrases": ["blue zones", "blue zone", "are blue zones real", "blue zones debunked", "okinawa diet", "okinawa", "why do japanese live long", "longest living country", "where do people live longest", "longest living cultures", "centenarians", "sardinia longevity", "ikaria"],
    "articles": ["who-lives-longest", "longevity-without-hype", "life-expectancy-over-time"]
  }
}
```
