# Guide sprite: hooks for other sessions

For the session that owns the sprite's look, motion and playful behaviour (relish-sprite-world). The guide flow,
its API and the celebration stay with the guide session. Everything here is read from the code as it stands
(`src/guide/Guide.jsx`, `moves.js`, `look.js`); names are exact.

## Where the sprite is
- The sprite element is `sprite.current`, the `div.gd-sprite` rendered in `Guide.jsx` (inside a portal, `.gd-layer`).
  Its page position is set as `transform: translate(x px, y px)`, in document coordinates (the page scrolls under it).
- `spot.current` holds the last landing point `{ x, y }` in document coordinates, set in `place()` (`Guide.jsx`, around line 294-307).
  Use it for "where the guide is", not the element's live rect.
- The speech bubble is `bubble.current`, positioned with `bx`/`by` from the same `place()` call.
- `away` (state, `-1` above the top banner, `0` on screen, `1` below the screen) and `tucked` (state) say whether the spot is visible.
  The bubble folds when `away !== 0`; the sprite never hides (commit 474cbf01).

## Pose (what the sprite is doing)
- `setPose(p)` in `Guide.jsx` takes `"idle"`, `"speak"`, `"blink"`, `"cheer"`. The look sheet also uses `"cheer"`.
- `cheer` (a right answer) is a timed class: `is-cheer` on `.gd-sprite`, 700 ms (`relish-answer` listener).
- Idle motion per skin: `data-gd-motion` on `.gd-sprite` (`glide`, `bob` or `hop`); entrance per skin: `data-gd-entrance` on `.gd-offer`.

## Moves (how it travels between stops)
- `plan(from, to, ctx)` in `moves.js` returns one of `appear`, `peek`, `drop`, `hop`, `swim`, `crawl`, `float`.
- `run(el, mv, from, to, ctx, onPose)` returns a handle `{ finish, done, landed }`. `landed` resolves when the sprite
  is on the spot; `done` when the move's animation ends. `finish()` ends it early.
- While a move runs, `sprite.current` has `is-moving` (unless reduced motion is on).

## Events on `window` (CustomEvent unless noted)
- `relish-guide-set`: a guide setting changed (on/off, etc.).
- `relish-guide-mode` (detail: mode): reading mode picked in the bubble.
- `relish-guide-read` (no detail): the reading choice changed.
- `relish-guide-done` (detail `{ page, visited }`): the reader reached the end of a page's guide.
- `relish-answer` (detail `{ id, question, right }`): a quiz answer; the sprite cheers on `right: true`.
- `relish-guide-look` (detail: the look object `{ body, costume, picked }`): the skin changed (`LOOK_EVENT` in `look.js`).
- `rl-fold-read` (detail: the read record): a section was marked read (fold).
- `relish-nourish` (detail `{ id, n, kind, title, total }`): nourishment points earned; the celebration's "+3" comes from here.
- DOM event `gd-move` (bubbles, detail `{ kind: "touch", at }`): the reader touched the sprite (`Guide.jsx` around line 364).

## Contact points for playful behaviour
- Scrolling: the sprite and its spot move with the document; a scroll listener in `Guide.jsx` (the follow-along effect, around line 540) runs `check()` on each frame.
- A tap on the sprite opens the look sheet (`.gd-poke`, `Look.jsx`); the sheet is one `role="dialog"`.
- Text under the sprite: the sprite stands on a word (`spot`, `gd-mark`). Behaviours must not cover text: `gd-mark` and `gd-dip` are the marks to avoid.

## Rules to keep
- Reduced motion: `isStill()` in `Guide.jsx` (a `prefers-reduced-motion` check). Every behaviour must have a still branch.
- Quiet pages (no guide sound, no extra motion): the `quiet` flag from `Guide.jsx`.
- The look is saved on the device (`relish.guide.look`); the reading choice in `relish.guide.read`.
