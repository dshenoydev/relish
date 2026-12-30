# The page as a world

## Behaviour plug-in interface (stable; w1 owns it, ask before relying on anything not listed)
Add one file `world/<name>.js`. **Nothing else to edit**: every module here (except index, map, actor, glyphs) whose
default export has `name` and `run` is loaded and offered. Export one behaviour or an array. Do not import index.js.
A module that fails to load is left out with a console warning.

```js
export default {
  name: "l-slide",
  features(map, ctx, opts) { return candidates; },   // best first; give each `el` (never the same el twice per page)
  plan(candidate, ctx, opts) { return plan || null; }, // geometry; null = try the next (12 tried, yields between)
  bounds(plan, ctx) { return { left, right, top, bottom }; },   // canvas area, document px (viewport px if plan.fixed)
  async run(plan, { actor, tween, contact, look, sprite, cancelled }) {},   // may return { silent: true }: no home thud
  // optional
  weight: 1,            // chance when the planner picks on its own
  auto: true,           // false: never picked on its own, only by play()
  scrolls: false,       // true: survives scroll, wheel, tap and key (still cancels on a width change and hidden page;
                        // a height-only resize, the phone's address bar, never cancels any act)
  needsMap: true,       // false: no collision map is built; features(null, ...)
  maxMs: 12000,         // hard stop
  setup({ play, cancel, get, blocked }) { return stop; },   // once at start, for your own triggers (scroll etc.)
};
```
- `tween(ms, k => actor.draw(state, behind?, { under, over }))`, k from 0 to 1. Every tween rejects on cancel; do not
  catch it (or re-throw), then the planner cleans up. It is the only clock to use.
- `actor.draw(state, behind, extra)`: state `{ x, y (body centre), w, h, rot, frame, alpha, flip, art }` (`art`: a square picture
  framed like one sheet cell, e.g. the limbless torso from `limbs.js`, which also draws posable arms and legs); `actor.full` is
  the sprite's normal `{ w, h }`; `behind` `{ ink, x, y, w, h, splitX }` hides the sprite behind ink left of splitX;
  `extra.under(g)` / `extra.over(g)` draw limbs and props in the same coordinates. Frames: `FRAME` in actor.js.
- `contact(kind, x, y, strength 0..1, el, dir)`: "land", "bump", "grab", "pop".
- `ctx`: `{ from: {x,y}|null (real sprite), cell, look, sprite, clear(rect, margin?) }`.
- `map`: `{ lines, glyphs (letters with holes), blocks, top, view }`, rects in document px with `el`;
  `map.chars(/l/)` any other characters; `map.place(c)` = `{ base, size, ink:{left,right,top,bottom}, mask, g }` or
  null (use it for where a letter's ink really is; `mask` + your `splitX` is a `behind`).
- `plan.glyph` (a map entry) or `plan.watch = () => [x, y]` is re-read during the act; if it moves, the act stops.
- `plan.area` (document rect where the sprite lingers; default the glyph's box): the planner refuses it within 28 px
  of the sentence being read. Also skip links, buttons, summaries and labels in `features`.
- Test: `__gdWorld.play("name", opts)` (`opts.allowKey` ignores the sentence rule), `__gdWorld.names()`.

The guide sprite treats nearby text as solid shapes. First behaviour: `through-o`, crawl through a letter's hole,
sometimes stick, wriggle, pop free. The page is only read: no text node, style or layout in `main` changes.

## Files
| file | job |
|---|---|
| `glyphs.js` | what one letter looks like: its ink mask and its holes |
| `map.js` | where letters, lines and blocks are (collision map), and when that is stale |
| `actor.js` | the sprite on its own overlay canvas: stretch, rotate, hide behind strokes |
| `through.js`, `climb.js`, `full-stop.js` | behaviours (and any other module here) |
| `limbs.js` | torso without its baked limbs, and posable arms and legs |
| `index.js` | planner: finds behaviours, picks one, frame clock, cancel, gives the real sprite back; `window.__gdWorld` |

## Glyph outlines: canvas and flood fill, not font files
Article pages load Google Fonts (index.html): headings are Instrument Serif 400 (42 px on a phone), body text is
Manrope (17.5 to 18 px). Two ways to get a letter's shape:

- **opentype.js on the font files**: exact curves, but we would have to fetch the font a second time (Google serves
  unicode-range subsets as WOFF2, which opentype.js cannot unpack without a Brotli decoder), then redo what the browser
  does: variable axes (Manrope weight, Newsreader optical size), synthetic bold and italic, fallback fonts.
- **canvas raster + flood fill** (chosen): draw the letter in the element's computed font, so all of that is the
  browser's own answer. Flood from the bitmap border through non-ink pixels; what the flood cannot reach and is not
  ink is a hole. No download, no dependency. Its limit is resolution, met by supersampling (about 192 px of detail).
  The canvas keeps the font's real size and is scaled, so optical sizing matches the page.

The same bitmap is the occlusion mask, so outline and occlusion cannot disagree.

## Collision map
- `lines`: one rectangle per line box of every visible text node near the viewport (`Range.getClientRects`).
- `glyphs`: a rectangle per character, only for characters that can have a hole (`O o e a d p b q g D P R Q 0 6 8 9`).
  Other behaviours that need every letter should add them lazily per line, not for the whole viewport.
- `blocks`: headings, pictures, cards (surfaces to climb or sit on).
- `top`: bottom of the sticky banner; nothing under it is used.

**Metrics.** A character's Range box is as tall as the font's content area, so
`baseline = box.top + (box.height - ascent - descent) / 2 + ascent`, with ascent and descent from `measureText`.
The pen origin is `box.left` (letter spacing is added after the glyph). A box whose width does not fit the glyph's
advance (a transformed or unusual run) is refused.

**Staleness.** Coordinates are document pixels. Scroll, resize, body resize and a font load only mark the map stale
(one assignment); it is rebuilt when a behaviour next asks. So scrolling costs nothing, which matters more than
having a map ready. Budget: a build under 16 ms (one frame) at 4x CPU slowdown; measured figures are in reports/c.md.

## Through the letter
The letter is treated as a ring seen at an angle: the sprite goes **behind the left stroke and over the right one**.
The overlay canvas draws the sprite, then erases it (`destination-out`) wherever the letter's ink lies left of the
hole's centre. The canvas is transparent there, so the real printed letter shows through: nothing is redrawn and no
highlight hides the original. A faint offset copy of the same mask is painted on the body first as the stroke's shadow.

**Size.** The sprite is about 105 px tall; the hole of a 42 px "O" is about 15 by 24 px. It squeezes like putty:
height about 0.8 of the hole's, width about 2 hole widths so it shows on both sides of the hole (never under 12 by 9 px).
A hole under 4 px in either direction is refused. Scoring prefers big type and round letters, so headings win;
body text works but reads as a small bead going through a loop.

Acts: hop beside the letter (feet on its baseline), look, squeeze, inchworm through, spring back and leave at once.
Stuck (about 1 in 3): stops half way, wriggles harder, strains, pops out. Contacts go to `../contact.js`.

## Rules, and where each is kept
| rule | kept by |
|---|---|
| reduced motion, calm, quiet pages | `blocked()` in index.js refuses to start |
| page hidden, scroll, tap, key, wheel, width change | capture listeners cancel; canvas removed, real sprite shown again at once |
| text moved under the act | the frame clock re-reads the letter every 8 frames; over 1 px cancels |
| never the sentence being read | letters inside `[data-gd-key]` are not candidates |
| never a control | letters in links, buttons, summaries, labels are not candidates; canvas is pointer-events none |
| never covers words for long | at most about 1 s on any one word: acts hang or sit only on blank paper (`room.js` `free`), else are brief or refused |
| one show at a time | refused while the guide moves; a guide move or a letter trick ends the act |
| no reflow, no edits | one absolute canvas on `body`, clipped to the page's width |
| runs rarely | on its own only on article and nutrient pages with the walk on, after 9 s without scroll, tap or key, once per page |

## Picking and timing (index.js)
On its own only with the walk on: 9 s without scroll, tap or key, at most 2 acts a page, 60 s apart. Weighted random
over `auto` behaviours; never the one just played, the one before only as a last resort; never the same element twice.
The map is built in slices of about 5 ms in idle callbacks (`prepare()`), so no rebuild blocks a frame.

## Testing
`__gdWorld.play("through-o", { letter: "O", in: "h1", stuck: true })`, also `allowKey: true`;
`__gdWorld.map()` forces a rebuild at once, `__gdWorld.prepare()` a sliced one; both return
`{ ms, slices, maxSlice, glyphs, lines }`. `__gdWorld.state()`, `.cancel()`.

## Contact (touch.js, checked by scripts/guide/three/touch-check.mjs)
Feet rest on the highest ink or drawn edge under them (`ground`), by the soles measured off the sheet (`solesOf`), never on a
line box, a baseline or blank paper; a climbing hand follows the letter's own left face (`leftInk`); a white-edged picture is
not held (`sideSeen`). The planner cancels when the words move, change or are hidden. The check compares the drawn pixels with
a screenshot of the real page; run it after changing any act.
