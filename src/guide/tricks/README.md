# Sprite tricks (relish-sprite-tricks)

Things the guide sprite does to make people fond of it: a **tap nudge**, **swimming through words**, and a growing
**library of letter tricks** (letters turned into everyday play things). Owner: relish-sprite-tricks. The sprite
engine, its gates, flights, landings and the 3D model belong to relish-sprite-world (`../world/`, `../three/`).

## The plug-in contract (agreed with relish-sprite-world, 31 Dec 2026)
- **One file in the world**: `../world/tricks.js` exports an array of world behaviours: `swim` and one
  `trick-<name>` per letter trick. Nothing in `world/index.js` changes. The world's gates apply to all of them:
  calm level, reduced motion, hidden tab, a card or dialog up, the 4 s greeting window, the sentence being read
  (`[data-gd-key]` plus 28 px), the reader's "Tricks on the page" switch, cancel on scroll, tap, key, width change.
- **Everything else is here**, and knows nothing about how the sprite is drawn.
- **The body adapter is the seam for 3D.** A trick only calls:

  | call | meaning |
  |---|---|
  | `body.tall`, `body.small` | body height in px; `{ w, h }` of the drawn body |
  | `body.st` | `{ x, feet, rot, sx, sy, face, flip, alpha, c }`: centre line and sole height (document px); `c` = free-floating centre |
  | `body.set(partial)` | change any of the above |
  | `body.hand("L"/"R")`, `body.shoulder(s)`, `body.eye(s)`, `body.head()` | points, document px |
  | `body.reach(L, R)` / `body.legs(L, R)` | arm / leg end points (or functions giving them); `null` rests the limb |
  | `body.over(fn)` | extra drawing in front (bubbles, steam), `fn(g, tones)` |
  | `body.hop(to, lift, { fromFull, toFull, settle })` | a jump with the world's own gravity and landing |
  | `body.render()` | draw this frame |

  `body2d.js` implements it over the world's actor canvas and puppet limbs. The 3D model gets a `body3d.js` with
  the same calls (stage.moveCell, boneAt, play); then every trick and the swim work unchanged.
- **Tap nudge** listens (capture, passive) for `pointerdown` on `.gd-poke` and `.gd-greeter-poke` only. It never
  calls `preventDefault`: the click still opens Look as before; taps on anything else are untouched. Moves are
  Web Animations on `transform` with `composite: "add"` (or on the inner art where that is not supported). For 3D,
  `window.__gdNudge3d({ fx, fy, zone, strength, spin })` returning true takes over.

## The page is never changed
Borrowed letters are **copies**: an `aria-hidden` span per letter in the same computed font, colour and place, in
one layer (`.gd-tricks`, pointer-events none, `z-index` 1391). The printed letter is hidden with a CSS custom
highlight (`::highlight(gd-trick) { color: transparent }`), which is paint only: layout, copy and paste, find in
page and screen readers see the real text all along. When a trick ends, or is cut at any point, `restore()` deletes
the highlight and the copies, so the text is exactly what it was. Browsers without `CSS.highlights` get no tricks.

## Never covered, never borrowed (`safe.js`)
- Letters only from plain lowercase words of 3+ letters, 14 px type or bigger, not next to a number, not in
  amounts, times or warning words, not in links, buttons, labels, code, tables, citations, figure captions.
- Whole blocks that mention allergens, warnings, cautions, caveats, sources and studies, consent or terms,
  prices, doctors or medicines are skipped, and `keepOut()` stops any stage, swim band or flight over them.
- A trick performs only on **blank paper** (`world/room.js free`): beside a heading or a short line with nothing
  above. The swim crosses words, but moves on at once (no word is covered for more than a moment).

## The library
`library/named.js` (Amit's three): `handful` (three letters at once, juggled), `binoculars` (two o's),
`jump-rope` (an l stretched and turned into a rope of l's). `library/play.js`: `cup` (c), `table` (t + o plate),
`slide` (s), `hula-hoop` (o), `boat` (u), `bubble-wand` (q or p), `trampoline` (n), `umbrella` (n + l).
`library/toys.js`: `balloon` (o + l), `seesaw` (o + l + a letter), `unicycle` (o + l), `dumbbell` (o-l-o),
`party-hat` (v), `hoop` (o into a u on an l). No weapon-like objects (no slingshot, bow, sword): gentle play only.

A trick is `{ name, title, want: ["o", "o"], pair?, width?, run(k, letters) }`. `k` is the kit (`kit.js`):
`act(ms, fn)` (the world's clock; never run two at once), `pluck(L, side)`, `fly(L, to, ms)`, `homeAll()`,
`say(text, k)`, `paint(fn)`, `big(L)`, `holding`, `grip()`, `armTo()`.

## Coming back
- `seen.js`: `localStorage["relish.tricks.seen"]` counts each trick seen on this device; unseen ones weigh about 3x
  more when the planner picks, so a returning visitor meets something new. The first time one is seen, a small
  "new! 4 of 18" floats by the head. `relish.tricks.taps` counts taps per spot; the favourite spot gets a bigger
  reaction. Neither is ever sent.

## Sounds (`sfx.js`)
Original sounds, made from oscillators and filtered noise in code (no recordings): boing/squish/giggle/spin for the
nudge, splash and bubbles for the swim, a pop when a trick ends and a two-note "ta" for a new trick. Silent unless the
reader has turned the site's music on (`<html data-music>`, set by `src/ui/music.js`), so no audio starts uninvited.

## Checks
- `node scripts/guide/tricks/test-tricks.mjs`: unit checks (water, nudge keyframes, safe rules, library shape).
- `python -P <global>/heavy.py node scripts/guide/tricks/serve-frames.mjs <outDir> [names]`: every trick in headless
  Chrome at 390 px, frame strips, text unchanged, nothing left, exact pixel compare (`png-pixels.mjs`), 4x CPU timing,
  plus a no-trick control that shows what the page changes on its own.
- `TRICKS_SCRIPT=scripts/guide/tricks/nudge-check.mjs` with the same command: taps every zone of the real sprite.
- `node scripts/guide/tricks/live-probe.mjs <deployed base>`: what `play()` answers for a fresh visitor, and why.
- Testing in a headless browser on a machine with animations off (Windows Server): it reports prefers-reduced-motion:
  reduce, so every play answers "still" by design. Emulate `no-preference` first. `play()` answers `busy` while a card
  or sheet is open (the first-visit hello) and `no candidate` where there is no safe room; console plays log the reason.

## Try it
- Any article with `?tricks=lab`: a picker at the bottom plays each trick on the page as it is, says why one did
  not start (`no candidate`: no blank paper or no fitting letter on screen; `still`: calm or reduced motion).
- Console: `__gdTricks.names`, `__gdTricks.play("binoculars")`, `__gdTricks.seen()`.
- Unit checks: `node scripts/guide/tricks/test-tricks.mjs`. Frames at 390 px: `node scripts/guide/tricks/frames.mjs`.
