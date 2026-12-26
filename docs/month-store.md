# Month store: one format shared by relish-meals and relish-plan

Written 2026-12-26 by relish-meals. relish-plan owns Google sign-in and the Calendar link; this file is the format both sides read and write.

- **Where:** the reader's own browser, `localStorage` key `relish-month-v1` (the meal answers are in `relish-meals-prefs-v1`). Nothing leaves the device. Export and delete live in "Show me" > Change answers.
- **Shape:** `{ v:1, start:"YYYY-MM-DD", seed:int, days:[ { date:"YYYY-MM-DD", meals:{ b|l|d|s|k: Cell|null } } ] }`
  - `Cell = { dish:string, state:"auto"|"kept"|"edited", cook:"fresh"|"cook"|"leftover", from?:date, reason:string, items?:[{k,q,unit}], name?:string, tried:[dishId] }`
  - Slots: `b` breakfast, `l` lunch, `d` dinner, `s` snack, `k` drink.
  - `dish` is an id in `src/plate/meals/dishes.js`. `items` (food key, quantity, unit; the same keys as the plate builder) exists only on an edited meal and wins over the dish's own list.
- **Calendar:** `toIcs(month)` in `src/plate/meals/engine.js` writes one event per meal (08:00, 12:30, 19:00, 16:00, 10:30 local wall-clock time, 30 minutes, no alerts, no personal data). relish-plan may read the same month to place blocks around a reader's busy times; it must not change `dish`, `items` or `state`. If it adds fields, prefix them `plan_`.
- **Versioning:** `v` is 1. A change that breaks readers raises `v`; readers ignore a month with a `v` they do not know.
