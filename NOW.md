# NOW: Let's go plan tools (plan/worker)

## Changed since last entry (2026-12-26)
- Choose steps with no options now show the typed box (18 steps had rendered empty). All 906 steps open cleanly at 390 px.
- Walk waits for the sheet to open (fixes a timing flake at 360 px). Walks pass at 360, 390 and 1280 px.

## The one number that matters
- 906 of 906 plan steps open their tool at 390 px (headless Chrome sweep, `scripts/articles/go-sweep.mjs`).

## Next
- Read the two independent checks (step typing sample; code review) and apply real findings.
- Page gate fails on existing article copy (back-on-track); needs Diya's edit, not code.

## You would ask next
1. Does every plan step get a tool? Yes, except safety steps (on purpose, no tool) and none steps (marked as needing nothing). Counts are in `docs/lets-go.md`.
2. Are the step types right? A second checker is comparing a random sample of 90 against their sentences. Result pending.
3. Can I see it without signing in? Not deployed. Preview needs Amit's yes.
4. Does the calendar link store anything? No. The .ics is built on the device; the Google link is a plain link. Sign-in is deferred (`docs/CALENDAR.md`).
5. Where are notes kept? On the device only, under one localStorage key. Nothing is sent.

## Adjacent ideas
- Use the same typed-step data to build the printable week plan (no new data needed).
- Recipe matching could show which pantry foods are missing, reusing `match.js`.

## Blockers
- Diya's booking link (`src/content/community.json`, `diya.booking`) is empty. Shows placeholder.
- Instacart export needs a production retailer key.

## Step-type check (independent reader, 90 sampled of 906)
- 84 of 90 agree (93%). The six disagreements are borderline (set vs card, eat vs choose, shop vs stock, and similar). Each step still opens a sensible tool either way, so the data is left as typed. Report: `D:\scratch\relish-plan\work\check\CHECK-REPORT.md`. The 816 unsampled steps are unchecked.
