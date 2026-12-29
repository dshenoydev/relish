# No filler text

The test for every visible sentence: if it vanished, would a reader lose a fact, a choice, a warning or a next step?

- No, and it is said or shown elsewhere: delete it.
- No, but it explains how or why: put it behind a small i (`src/ui/Info.jsx`), once.
- Yes: keep it, shorter.

Never cut or hide warnings, allergens, caveats, sources, credits, prices, errors, consent or screen-reader labels.

`scripts/ui/filler-gate.mjs` runs at the end of `npm run build`. It fails on a repeated promise in a new place, the same
sentence twice on a pre-rendered page, or a blurb under a title outside `PageHead`. Accepted cases are listed in
`scripts/ui/filler-gate.baseline.json`.

`scripts/ui/words-on-screen.mjs <url> <out.json>` counts the words visible per page at 390 px.

Reading that informed the list of patterns: [unslop-ui](https://github.com/felipebasurto/unslop-ui) by Felipe Basurto (MIT).
No code was copied.
