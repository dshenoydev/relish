# Picture steps: get it from the pictures

A reader should be able to follow an article's steps from its pictures alone. Every step that tells the reader to
do something gets a short **picture strip**: two to five drawn frames that play once when the strip scrolls into
view, and can be tapped through. The sentence beside the strip is never changed.

Code: `src/articles/pics/`. Data: `src/articles/pics/data/<slug>.json`. First article: `swap-it-in`.

## How it is put together
| File | What it does |
|---|---|
| `objects.jsx` | The drawn objects (carton, lemon, measuring cup, spoon, pot...). One flat, soft-shaded style, no brands. Each is drawn standing at (0, 0) so any frame can place it. |
| `frames.jsx` | The **kinds** of picture step. Each kind takes plain data and lays one frame out on a 320-wide counter. |
| `PicStrip.jsx` | The player: plays once in view, tap for the next frame, dots, pause, "All N" (the enlarged storyboard), Save, and the "I have" picker. |
| `index.js` | Loads an article's strips only when that article has a file. |
| `pics.css` | Frame chrome and motion. |

## Kinds
| Kind | Shows | Main fields |
|---|---|---|
| `swap` | one thing crossed out, an arrow, what to use instead | `out`, `in[]`, `join` ("+" or "or") |
| `pour` | a spoon or carton tipping into the measuring cup; the level rises to the amount | `src`, `cup {from, level, liquid, mark}`, `big`, `small`, `with` |
| `wait` | a clock with the minutes shaded, the thing that is waiting beside it | `minutes`, `show` |
| `equal` | this = that | `a`, `b`, `sign` |
| `measure` | measuring spoons, counted: 2 of this for each 1 of that | `a {n, size, fill, name}`, `b`, `mid` |
| `heat` | a pot or pan on the burner (flame on, or crossed for "off the heat"), what goes in | `vessel`, `fill`, `flame`, `add[]`, `tag` |
| `choose` | options side by side | `items[]`, `join` |
| `place` | where a thing lives: a card inside a cupboard door, items on a shelf | `where`, `card` or `items[]` |
| `scene` | objects on the counter, any of them crossed or ticked | `items[]` |

Still to draw as the sweep reaches them (brief, step 2): cut, buy, set a reminder, move, sleep, talk to someone,
portion on a plate. Add the kind to `frames.jsx` and its objects to `objects.jsx`; the checker reads both lists.

An item is `{ "o": "<object>", "name": "words under it", "cross": true, "tick": true, ...the object's own fields }`.
Every frame has `cap`, its caption: one short line, `**bold**` for the one thing to remember (usually the amount).

## Rules
1. **The picture never says a number the sentence does not.** `node scripts/articles/check-pics.mjs` fails when a
   caption, an amount or a name carries a number missing from the step's sentence or its cited fact.
2. **Tested and tradition stay labelled.** `badge: "tested"` only where the step cites a source; `"tradition"` shows
   "Kitchen tradition, not lab-tested" on the strip itself.
3. **Offer the choice where the sentence does.** `choice` gives the "I have" picker; the pick is kept on the
   device under one id (for example `acid`), so every strip that shares the id follows it.
4. **Motion is "in" only.** Every element is drawn in its finished place and CSS only animates it arriving. With
   reduced motion, "keep things still" or calm mode, nothing plays and all frames show as a numbered storyboard.
5. **Quiet pages get no strips** (eating disorders, crisis, grief: `src/guide/quiet.js`). The page does not load
   them and the checker refuses a data file for one.
6. Words inside a drawing are at least 11 units tall on the 320-wide frame; smaller words on a packet are
   decoration, and the name under the object carries the meaning.
7. Saved strips go to the insight basket as a link back to the article.

## Tools
- `node scripts/articles/check-pics.mjs [slug]` : data against the article. `--queue <file.tsv>` rewrites the sweep queue.
- `node scripts/articles/pics-shots.mjs --slug <slug> --out <dir> --width 390 [--world cozy] [--motion 1] [--page 1]`
  : one PNG per strip; fails on a page error or sideways scroll.
- `node scripts/articles/pics-record.mjs --out <dir>` then `python scripts/articles/pics-gif.py <dir> out.gif`
  : a recording of the strips playing at phone width.
