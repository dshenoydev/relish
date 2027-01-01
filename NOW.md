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

## Independent code review (not the author)
- 5 important findings, all fixed in `b717049b`: two-tab overwrite, cache out of step with a refused save, one-tap "Clear everything" (now asks twice), drawing-only card could not be kept, focus lost between steps.
- Minor fixed in the same commit: calendar UID follows the block (a moved block replaces its event), recipe load failure says so, saved fields are type-checked on load.
- Not fixed, by choice: Finish does not change its own setting (M12, intent unclear); times past 22:00 are not clamped (M13); Devanagari typed text cannot match a dish (M7, needs a transliteration decision); the Google link `stz/etz` parameters are unverified (M5). Full list: `D:\scratch\relish-plan\work\review\REVIEW.md`.
- Still to check in a browser: focus restoration when the sheet closes; the Google link parameters.

## Wave 3\n- Google Calendar link: parameters action, text, dates, details, location, stz, etz are in Google's invite-attendees guide (read through a page digest, so checked to that level). ctz is not documented; the code uses stz and etz. Source: D:\scratch\relish-plan\work\gcal\RESULT.md.\n- Small fixes: recipe ingredient keys (duplicate names), calendar blocks cannot run past 22:00, day labels refresh on the next interaction after midnight. Tests pass, build passes, 390 px walk passes.\n- Still open: Devanagari matching (needs a decision), Finish button intent (needs a decision), focus after the sheet closes (needs a browser check).

## In-place recipes (inplace/recipes)
- Recipe links in articles open as a window on the page, with Back, Escape and a deep link (?open=<recipe id>). Commit f3d12164.
- Not deployed. Real recipe bank not present in this tree, so links only appear where the private bank is present.
