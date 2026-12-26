# Nourishment points

Nourishment points are a small total in the top bar. They rise as a reader learns: finishing an article, a nutrient write-up, a quick check, or an arcade round. They are a record of reading, not of eating.

## The rules (from the brief, 26 Dec 2026)

- **Each item earns once, ever, on this device.** Opening a page earns nothing; reaching the end does.
- **The total only goes up.** There is no remove, no reset and no decay.
- **No streaks, timers, nagging or ranking.** Nothing says you missed a day.
- **Never tied to food.** Points are not linked to what anyone eats, weighs, burns or skips. No calorie or weight language anywhere in this feature.
- **Sensitive pages earn nothing.** Pages about eating disorders or crisis help pass no item to the earner, so they never enter the total.
- **Hideable.** The reader can switch the total off with its own control. The hidden state is stored and nothing else changes.
- **Device-only.** Storage is the browser's localStorage. Nothing is sent anywhere.

## Amounts

All amounts live in one file: `src/insights/nourish-amounts.json`. Change a number there and nothing else.

| Key | Points | Earned when |
|---|---|---|
| `article` | 10 | a reader reaches the end of an article (`src/read/ReadControl.jsx`) |
| `nutrient` | 10 | a nutrient write-up is read to its end (`src/nutrients/NutrientRead.jsx`) |
| `check` | 5 | the reader finishes a quick check in the basket (`src/insights/Basket.jsx`) |
| `arcade` | 5 | an arcade round is finished, once per game (`src/play/kit/prizes.js`) |
| `tinSize` | 10 | the size of the dabba tin icon in the top bar (display only, earns nothing) |

## How an item is recorded

`src/insights/nourish.js` owns the logic.

- `earn(kind, ref, title)` builds the id `kind:ref`. If that id is already in the ledger, it returns 0. Otherwise it writes `{ n, at, why }` under the key `relish.nourish.v1` and fires the `relish-nourish` event.
- `total()` sums every entry.
- `isHidden()` and `setHidden()` read and write `relish.nourish.hidden`.
- The guide says one plain line when points are earned, from the `WHY` table. It has no exclamation mark on purpose.

## Reading time for a nutrient write-up

A write-up counts as read when the end of the page is visible and the time for its length has passed. The time comes from `minSeconds(words)` in `src/read/store.js`, the same rule articles use. Opening the page alone is not reading.

## Changing a rule

- A new earning place: call `earn(kind, ref, title)` with a kind that exists in the amounts file. Pass nothing on pages that must earn nothing.
- A new amount: edit the JSON only.
- Any change that adds a streak, a timer, a reset or a comparison with anyone is outside the brief. Stop and ask the master first.
