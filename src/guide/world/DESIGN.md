# The page as a world

The guide sprite treats nearby text as solid shapes. First behaviour: `through-o`, crawl through a letter's hole,
sometimes stick, wriggle, pop free. The page is only read: no text node, style or layout in `main` changes.

## Files
| file | job |
|---|---|
| `glyphs.js` | what one letter looks like: its ink mask and its holes |
| `map.js` | where letters, lines and blocks are (collision map), and when that is stale |
| `actor.js` | the sprite on its own overlay canvas: stretch, rotate, hide behind strokes |
| `through.js` | the behaviour |
| `index.js` | planner: when to run, frame clock, cancel, give the real sprite back; `window.__gdWorld` |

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
| page hidden, scroll, tap, key, wheel, resize | capture listeners cancel; canvas removed, real sprite shown again at once |
| text moved under the act | the frame clock re-reads the letter every 8 frames; over 1 px cancels |
| never the sentence being read | letters inside `[data-gd-key]` are not candidates |
| never a control | letters in links, buttons, summaries, labels are not candidates; canvas is pointer-events none |
| never covers words for long | 0.3 to 1.5 s at any spot, and it shrinks to letter size where it lingers |
| no reflow, no edits | one absolute canvas on `body`, clipped to the page's width |
| runs rarely | on its own only with the walk on, after 9 s without scroll, tap or key, once per page |

## Planner interface for later behaviours
```js
register({
  name: "climb",
  features(map, ctx, opts) { return candidates; },     // best first; ctx = { from: {x,y} | null, cell }
  plan(candidate, ctx, opts) { return plan || null; }, // geometry; null = try the next one
  bounds(plan, ctx) { return { left, right, top, bottom }; },  // canvas area, document px
  async run(plan, { actor, tween, contact }) {},       // tween(ms, t => actor.draw(state, mask?))
});
```
Cancel is free for a behaviour: every `tween` rejects, and the planner cleans up. `plan.glyph` (if set) is watched
for reflow. Ideas and what each needs from the map: climb a tall letter or card edge (`glyphs` box / `blocks`);
slip and catch (`lines` top); bump the head on the line above and rub it (`lines` bottom, `contact` bump up);
sit on a full stop (add `.` to glyph boxes); slide down an `l` (lazy per-line letters); scroll jump and slide
(a behaviour that must survive scroll: needs an opt-out of the scroll cancel); bandana wall slide (a `blocks` edge
and a costume frame); ghost float and pretend fall (no map).

## Testing
`__gdWorld.play("through-o", { letter: "O", in: "h1", stuck: true })`, also `allowKey: true`;
`__gdWorld.map()` forces a rebuild and returns `{ ms, glyphs, lines }`; `__gdWorld.state()`, `.cancel()`.
