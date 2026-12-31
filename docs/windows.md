# Zooming windows (`src/ui/Windows.jsx`)

Tap something and it opens in place, in view. What you were on shrinks to a strip at the top; the strip, Escape and the
browser's Back all return to the same spot. First used on `/mysteries`; the idea comes from the phone studio in Build my plate.

```jsx
import Windows, { useWindows } from "../ui/Windows.jsx";

const win = useWindows({ valid: (id, level, ids) => known(id) });   // open windows, kept in ?open=a~b
<div data-win-home>…the page…</div>                                 // hidden, not unmounted, while a window is open
<button onClick={(e) => win.open("a", e.currentTarget)}>…</button>  // pass the element: the window grows out of it
<Windows win={win} layers={[
  { strip: "All things" },                                          // the page itself, minimised
  ...win.stack.map((id) => ({ id, label: "Thing", strip: name(id), body: <Thing id={id} /> })),
]} />
```

- `win.open(id)` from inside a window stacks another on top. `win.closeTo(n)` keeps the first `n` (0 = the page).
- Put `data-win-title` and `tabIndex={-1}` on the window's heading: focus lands there when it opens.
- `strip` is drawn inside a button, so it holds text and icons only.
- Render `<Windows>` inside the element the word cards watch (`useOpens(".my-main")`), and outside any `data-win-home`.
- Windows underneath stay mounted, hidden, with their scroll place kept. A closed window is unmounted.
- No parent of `<Windows>` may have a `transform`, `filter` or `contain`: the window is `position: fixed`.
- A short button that opens a window (under 60 characters) needs `data-no-gloss data-opens-skip`; otherwise the word cards
  put a "?" button inside it that takes the tap.

Also used on `/digestion`: the page keeps its first part, and the other seven open as windows.
Its own card sheets open on top, and Back closes one layer at a time.

And on `/festivities`: a plain tap on a festival opens it over the list; its own address still loads a full page
(`docs/windows-festivities.md`).

The site's first-visit cards (look, walk-through offer, short tour) wait while a window is open: see `src/ui/windows.css`.

Look out for grid or flex on an element that holds plain text: the word cards split that text into pieces, and each piece
becomes its own column. Use block layout for the text itself.
