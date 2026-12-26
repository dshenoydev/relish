# The first visit, as one path

Written 2026-12-26 for the welcome branch. Source: `src/first/` (path, canvas, landing note, mount) and `src/ui/turns.js`
(the rule for anything else that appears on its own).

## What a new visitor saw before (390 px, opening playing)

Recorded with `tools/record-path.mjs` on the baseline build (`v2/clean` at 8bce8b5 plus the master's tour fix f472828):

1. 0 s: the "Cook for a party" card and the snow are already on screen, under the opening.
2. 0.5 s: the "Eat like you mean it" opening plays as a full-screen layer, with "Skip" and "I'm overstimulated" on top.
3. Under the opening the question "What brought you here today?" is already there, so two layers draw at once.
4. About 4 s: the menu tour card ("The menu") appears over the question while the reader is still choosing.
5. The question screen sits beside the party card, the version switch, and the calm button. Three layers are tappable.
6. After the last answer the reader lands on the article and a second question card follows.

The reader cannot tell which layer is in front, and the tour can cover a question. That is the glitch Amit described.

## What a new visitor sees now

- One canvas. The fruit pieces spell "Eat like you mean it", then "Know why" (about 0 to 4 s), then close into a ring.
  The ring is the picture on the question screen. Nothing is cut and no second layer appears.
- Question 1 fades in under the ring at about 5.8 s. One decision per screen, three options at most, "Skip" always in view.
- The ring turns one sixth of a circle at each new question (not at all under reduced motion).
- The last answer lands on the one article that fits it. The landing note at the top of that page says what was
  said, why this page was picked, and carries the help card for sensitive answers in full. "Got it" and
  "Change my answer" are its only controls.
- Only after that may the tour, the look card and the party card appear, one at a time, ranked
  (`src/ui/turns.js`: welcome, arrival, guide, tour, ask, festive). Two extra things per page at most.
- Skipping from question 1 goes to the main page, where the tour and cards wait their turn.

## Checks

- `node scripts/ui/regress/first.mjs <base> 390 real <out>` passes at 360, 390 and 1280 px, and in the cozy look.
- `node scripts/start/check-first.mjs` and `node scripts/start/check-flow.mjs` pass.
- `node scripts/tabintro/flow.mjs` shows the same five failures on the untouched baseline (Esc, short version,
  reduced motion, calmer level) plus two tour checks that now wait their turn.

## The rule for anything new

A feature that appears by itself on a page calls `ask("<name>")` (or `useTurn`) and takes a rank in `RANK`.
A feature the reader opens on purpose (a menu, a glossary card, "Show the tour again") needs no turn.
