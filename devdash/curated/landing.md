The first-visit flow went live on the og preview on 2026-12-13 (og commits 5da92d3 and 88eee9e).
Try it:
- **Fresh:** https://og.relish-nutrient-atlas.pages.dev/?start=1 (the length is assigned at random).
- **Forced versions:** add `&len=1` or `&len=2`, and `&skin=calm` or `&skin=play`.
- **As its own page:** https://og.relish-nutrient-atlas.pages.dev/start
- **The story slot:** add `&story=1` (a labelled placeholder).

The evidence is in the main repo under `research/21-landing/raw/`:
- `onboarding-psychology.md`: 13 principles, 33 sources, abstracts read.
- `aha-and-fire.md`: 21 aha facts and 8 myths, checked at PubMed.
- `use-cases-and-paths.md` and `paths.json`: 6 reasons and 30 leaves, each excerpt checked word for word.
- `novelty-fields.md`: game tutorials, museums, hospitality and dark patterns.

### The flow, screen by screen, and the psychology behind each choice
| Screen | What the visitor sees | Why it is built this way | Evidence (strength) |
|---|---|---|---|
| Fire | One claim that you keep the food you love (gulab jamun, rice), with a source link | The value has to land within about 10 seconds. A message about meaning and care works better than fear, and a source link shows that Relish is credible rather than claiming it | NN/g's reading of Liu et al. 2010 (industry); Carstensen 2006 (moderate) |
| Contrast (2-minute version only) | A slider from "food is a fight" to "food feels like home" | Rigid all-or-nothing food rules go with more binge episodes, and flexible rules with fewer. The visitor sees the target, not a lecture | Westenhoefer 1999; Timko 2005 (moderate, cross-sectional) |
| Why | 6 reasons, a quiet "type it yourself", and "just curious" | Too many options hurt most when a person is unsure what they want. One tap, no nesting | Chernev 2015 and Scheibehenne 2010 meta-analyses (mixed: the effect depends on context) |
| Check (weight path only) | Optional chips: under 18, insulin or diabetes pills, a history of an eating disorder, pregnant | Safety: no weight content for under-18s, a hypoglycaemia warning, the eating-disorder help card first | Rule and ethics, not psychology (CLAUDE.md "Health safety") |
| Hard part | 3 to 5 options in the visitor's own kind of words | Inspired by motivational interviewing (a counselling method that draws out the person's own reasons), not a trial of it. No web-screen trial of this exists | Miller and Rollnick literature (inspired-by only) |
| Guess first (2-minute version) | A one-tap guess, then the answer with its source | Guessing first improves memory for the fact guessed (g = 0.54, a moderate effect size) but not for anything else (g = 0.04). Confident wrong guesses are the most likely to get corrected | St Hilaire 2024 meta-analysis; Butterfield and Metcalfe 2001 (moderate to strong) |
| Aha | A word-for-word excerpt from a real article, with "One meal is one meal" on the weight paths and "When to get help" behind a fold | The excerpt is meant to be the emotional peak. Every weight path carries the line that a lapse is not a relapse | Peak-end rule: Kahneman 1993, Redelmeier 1996 (strong); Marlatt's relapse-prevention model |
| End (2-minute version) | One next step, one alternative, and Diya; no sign-up wall | People remember an experience by its most intense moment and its end, so it ends warm and concrete | Peak-end rule (strong) |
| Throughout | Step dots instead of a percentage bar; Skip on every screen; a "1-minute version" link; Calm and Playful switch | A meta-analysis of 32 experiments found progress bars do not reduce drop-off and can increase it. Autonomy (choosing for yourself) supports motivation | Villar 2013 meta-analysis (moderate); Ryan and Deci 2000 (strong) |
| Never | Weight numbers, before/after, counting, streaks | Stigmatising health messages did not motivate more than neutral ones, and lowered people's sense that they could change | Puhl 2013 (three studies); Geier 2003 (moderate) |

### Fixed after the dark-pattern review (88eee9e)
The novelty pass found 8 of 10 dark-pattern checks passing and 2 minor failures. All four items below are fixed:
- **Unsourced claim:** a wrong guess said "Most people guess that", a claim with no source behind it. It now says
  "Not quite, and that's the surprising part".
- **Dots that changed count:** the step dots changed number partway through. The count is now fixed.
- **18+ not shown:** the weight reason was meant to be adults only, but nothing said so. It now shows "18+", and the
  "I'm under 18" chip routes away from weight content.
- **Storage not disclosed:** a line now says answers stay on the device.

### Moves from other fields, not built yet
From `novelty-fields.md`:
- **"Just show me the one thing" on the first screen.** Museum visitors stop at fewer than half the exhibits
  (Serrell 1997).
- **A one-tap teach-back at the end** (asking the person to put the advice in their own words, as clinics do). Pick
  your move for the next meal; it becomes a card you can save.
- **A free plate card as a gift, with no email ask.**

**Surprise:** the full SAHELI trial (a culturally adapted programme for 549 South Asian adults) did no better than
leaflets at 12 months. Cultural fit alone is not enough.

### Where the flow breaks the research's own rules (open gaps)
- **More than two questions before the aha.** Rule 4 says at most two. The 2-minute weight path asks 4: why, the
  optional check, the hard part, and the guess. The guess delivers a fact, so it partly counts as value. The
  experiment will show whether it costs completion.
- **The guess is per reason, not per excerpt.** Rule 7 says to quiz the exact fact the excerpt answers. Five reasons
  have a guess, and "life changes" has none yet.
- **No if-then plan at the end.** Rule 11: a one-line plan ("When I sit down to dinner tonight, I'll start with the
  sabzi"). Planning of this kind had a moderate effect on healthy eating in the Adriaanse 2011 meta-analysis
  (d = .51). Not built yet.
- **No wording for older readers.** The research supports shorter paths for people 60 and over, but asking age adds
  a question, so for now 60+ readers get the same flow. Large type and no timers already cover part of this.
- **16 rows of the persona audit have no content yet** (hot flushes, knees, chai sugar, regional dishes, and
  others). They are listed in `use-cases-and-paths.md`.

### The experiment: 1 minute vs 2 minutes
- **Arms:** each device is assigned 1 or 2 at random and keeps it. Visitors who switch to the short version are
  recorded as switchers.
- **Prediction:** the 1-minute version wins on completion. The 2-minute version can only win on return visits if its
  extra minute adds content rather than questions.
- **Sample size:**
  - About 1,565 visitors per arm to detect completion moving from 50% to 55%.
  - About 3,841 per arm for 7-day return moving from 10% to 12%.
  - Both starting rates are guesses; replace them with two weeks of real data. The worked arithmetic is in
    `onboarding-psychology.md`.
- **Status: nothing is measured yet, on purpose.**
  - The assignment is stored on the device only.
  - Counting needs an anonymous event endpoint (one row per step reached: no IDs, no text).
  - That endpoint should not exist before the site has a privacy notice, which is itself a launch blocker.

### A fun decision for Amit: start with the food you love?
The alternative framing is in `research/21-landing/alt-framing.md`:
- The first question becomes "What's one food you'd never give up?" (chai, rice, roti, mithai...), then one true thing
  that lets you keep it, and only then "why are you here?".
- **For it:** it opens with the fire by construction; nobody has to name a problem in diet-culture words; and the aha
  is about *their* chai.
- **Against it:** a medical need (blood sugar, GLP-1 drugs) is reached one screen later.
- **Proposed:** run it as a third arm (C).
- **Status:** designed, not built.

### Gates (need Amit's yes)
- **The real weight-loss story:** the slot is a labelled placeholder, visible only with `?story=1`. The details are
  in a gitignored private file and appear nowhere in the repo, the site or this dashboard. The story needs consent
  from her and from Diya, and a decision on its form.
- **Measurement:** the endpoint waits for the privacy notice (see above).
- **Making `/start` the production home's first visit:** this happens when og becomes main, which is already a
  pending decision.
