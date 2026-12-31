# Scan your plate (`/plate/scan`)

Asked for by Amit on 2026-12-30: "I like the ability to scan your plate and it can break down macros for you! Can we add
this capability to Relish". A photo names the foods and estimates amounts; the reader confirms each one; the confirmed
foods go onto Build your plate, which already has the nutrient view and the source of every number.

## Facts first
- **Competitor apps** (from their own pages): `docs/plate-scan/competitors.md`.
- **Published accuracy** for naming foods and for judging amounts from one photo: `docs/plate-scan/accuracy.md`.
- **Open models and photo sets, with licences**: `docs/plate-scan/models.md`.
- **Our own test** of the shipped model: `docs/plate-scan/results.md`.

## Three ways (the picker on the page)
| | What happens | State |
|---|---|---|
| A. On this phone (default) | SigLIP2 base (Google, Apache-2.0), picture half, runs in the browser with onnxruntime-web (MIT). The model file comes from Hugging Face; the photo goes nowhere. | built, on |
| B. Online model | `functions/api/scan.js` sends the photo to Anthropic's API, which names foods from our list and says where they are. | built, **off** |
| C. No camera | Build your plate: type, say or tap. | already there |

## How an amount is worked out
- Counted foods (roti, idli, samosa): count x one piece's weight from the food table.
- Everything else: circle area on the plate (the reader gives the plate's width) x 0.75 x an assumed depth x the food's
  density (USDA/FNDDS grams per cup). **The depths are our assumptions**, listed in `src/plate/scan/dishes.js`.
- Ranges: photo estimate -55% / +75%, counted pieces -40% / +25%, set by hand 20% (a planning figure, not measured). The
  first two were set from the 8-in-10 spread of the weighed test (`results.md`), so that test cannot also confirm them;
  published figures are in `accuracy.md`.
- No macro number comes from the model. All come from the food tables by key.

## Rules kept
No calorie or weight target, no score, no "good/bad", no streak, no food log. The photo stays in memory on the device and
is never written to storage. The camera opens only on a tap (the phone's own camera screen, so the site never holds a
camera permission). "Hide numbers" switch; a line for people for whom tracking is harmful, with helplines; allergens the
reader told us to leave out are flagged on the scan and again on Build your plate. Nothing is counted until the reader
says yes to it.

## Turning B on (Amit's decision: money, and users' photos go to a third party)
0. First add a bot check (the site's Turnstile) and a hard monthly spend limit on the API workspace: the per-visitor
rate limit alone does not stop a script, which can forge the origin and consent fields, from running up the bill.
1. Set `ANTHROPIC_API_KEY` and `SCAN_SERVER=on` on the Pages project, and bind a rate limiter named `RL` (without it the
   endpoint refuses, because each call costs money). 2. Build with `VITE_SCAN_SERVER=1`. 3. Add the line to the privacy
page. Consent words shown before the first photo are in `src/plate/scan/server.js`.

**Price (estimate, not measured):** about 3,000 input and 1,000 output tokens a scan. At Claude Opus 5.6 ($4 / $20 per
million) about **$0.03 a scan**, $32 per 1,000. At Claude Haiku 5.5 ($0.10 / $0.50) under $0.001 a scan; set
`SCAN_MODEL=claude-haiku-5-5` (and check it accepts the fallback setting) after testing its accuracy. Prices as cached
2026-12-10; check the current price list before switching on.

## Files and checks
`src/plate/scan/` (`ScanPage.jsx`, `dishes.js`, `estimate.js`, `recognise.js`, `server.js`, `vectors.json`), route in
`App.jsx`, one link on `BuildPage.jsx`. `scripts/scan/test-scan.mjs` (unit), `check-scan.mjs` (browser, 390 and 1280),
`eval_modal.py` (builds `vectors.json` and tests models on Modal), `score.mjs` (tables in `results.md`).

## Known limits
- The model picks from our ~65 dishes; anything else gets the nearest name, so the reader must check.
- The first scan fetches about 63 MB of model and 15 MB of runtime. It is kept on the phone afterwards where the browser allows.
- Runs on the processor (single thread). A graphics-chip (WebGPU) build of the runtime is 28 MB, over Cloudflare Pages'
  25 MB file limit.
- Not yet tried on a real phone.
- The model runs on the page's own thread, so a tap can wait a second or so while it guesses (a worker would fix this).
- No coconut or mint chutney in the food tables, and several vegetables and beans are numbered plain (no cooking oil).
- "Hide numbers" switches energy off on Build your plate, which still shows weights.
