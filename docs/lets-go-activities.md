# "Let's go": every "do it right now" activity, one by one

Brief: `relay/plan-frictionless-1226.md`, section 2. For each kind of step in `src/articles/go/data/steps.json`
(906 steps, 14 kinds): what it takes today to reach a finished state, what stops a tired person on a phone,
the redesign, and the taps after.

**How the taps were counted.** From the code (`src/articles/go/tools.jsx`, `Remind.jsx`, `Recipe.jsx`,
`StoreFinder.jsx`), not measured on a phone. A tap is one press on the page. "Sentence" is the tap on the
article's plan sentence that opens the sheet. The calendar download (`.ics`) counts as one tap, and opening the
file in the calendar app is outside the page. Counts are as of the 26 Dec 2026 build, after the calendar
change in `6eb58681` (Do once and Stock up no longer hide the calendar behind a fold). Step counts are from
`node scripts/articles/build-go-data.mjs --table`.

## The table

| Kind | Steps | Taps today to finished | What stops a tired person | Redesign | Taps after |
|---|---:|---|---|---|---|
| reach (call or book) | 116 | 2 with a phone number (sentence, call). Without one: 3 (sentence, "Put it in my calendar", download) | The calendar is folded away by default, so the time to make the call is one tap further in. The words box starts empty when the sentence gives no words | Start the box with the step's own line. Open the calendar nudge by default, since making the call is the whole point | 2 with a number; 2 without |
| eat (at the meal) | 250 | 2 when there is no dish or option list (sentence, download). 3 to 4 with a dish or options: the recipe and the calendar sit behind folds, and each option is one tap | Options or dish cards want a pick before anything is useful; a recipe is hidden until opened | Pre-select the dish the article names; show the one-line nudge on the sheet without a fold | 2 |
| set (do once) | 84 | 2 (sentence, download). Was 3 before `6eb58681` | Nothing to tick on the tool itself: the done button is on the sheet header, one more tap, and the calendar is the only tool body | Keep the calendar open (done). Consider making the done button the primary action | 2 (+1 for done) |
| say | 56 | 2 (sentence, copy the words). The line is editable first, so one more tap to type | The line is pre-filled from the article's own sentence, so there is nothing blank to face. Copying is the only exit; there is no "said it" tick | Add a "Said it" tick beside copy, so the task has a finished state | 2 (+1 for the tick) |
| notice | 69 | 3 (sentence, type a line, Add). The calendar nudge is folded | The first thing on screen is an empty box with "What did you notice?" and no example | Show the example from the step ("count the times you ate out this week") as a tap-to-fill chip, the way the card does | 2 (sentence, one chip, Add) |
| move | 50 | 2 (sentence, download) | The time slot is pre-picked, but the download opens a file on a phone and that step is outside the page | Offer the Google link as the one-tap default on phones, with the file as the second choice | 2 |
| choose | 32 | 2 for one slot (sentence, pick). 3 or more with two or three slots, and a plate appears only after all picks | Several slots, and the recipe waits until every pick is made | Show the plate and the recipe after the first pick, and let the rest fill in | 2 for one pick |
| card | 32 | 2 (sentence, Keep). The drawing is optional and takes strokes | Before this build: a blank pad and a blank line. Now: the paper opens written on, with an example, and the typed line shows in handwriting | Done in `5fa5a300`: the paper is pre-written, a pencil shows one example, and tap-to-fill chips sit under the line | 2 |
| stock | 55 | 3 plus one per item (sentence, store fold, download, then a tap for each item already at home). The list is visible without a tap | Ticking each item is slow when a shop has 8 to 11 items; the store search is a second fold | Pre-tick the staples a reader has saved on the device (none saved yet); show the list before the ticks | 2 plus ticks |
| prep | 23 | 2 (sentence, download) | Same file-on-phone friction as move | As move | 2 |
| shop | 7 | 2 (sentence, download), with the store fold open | The store search needs a location; without one it shows a map link only | As stock: a list first, a store second | 2 |
| cook | 79 | 2 with no recipe (sentence, download). 3 with a recipe: "How to make it" is folded | The method is behind a fold, and a dish with two choices needs a pick first | Open "How to make it" by default when the plan names one dish | 2 |
| safety | 45 | 1 (no task). 2 with a phone number (the call button) | Nothing to do; the risk is that the sheet is read as a task | No change: no tool, on purpose | 1 to 2 |
| none | 8 | 1 | Nothing to do: a line that is permission, not a task | No change | 1 |

## What is common, and what it means for the next wave

- **Folds hide the second step.** Most kinds need one more tap than they should, because the calendar, the
  recipe or the store is behind a `<details>` the reader has to open. Opening the one the step is about, by
  default, removes that tap; `6eb58681` did it for set and stock. The rest are listed above.
- **Empty boxes.** notice and say open with a blank line. The fix is the step's own words as the starting text,
  or a chip with an example, which the card already does.
- **Downloads on a phone.** move, prep, set and cook end in a `.ics` file. The Google link is one tap, but it
  leaves the page. Sign-in (the calendar brief, section 4) would remove both.
- **Nothing reads the step's words aloud or animates.** The sprite and the moving background (section 3) are not
  built. They need event names agreed with `relish-guide` (behaviour) and `relish-sprite` (3D moves), per the brief.
- **Tests do not count taps.** `scripts/articles/test-go.mjs` checks matching and calendar text, not how many
  taps a step takes. A tap budget check would catch this table going stale: it is the next thing to script.

## Not in this table

Safety steps, by design, get no tool (`safety` in `TOOLS`). The 8 "none" steps are permission lines. Both are left as they are.
