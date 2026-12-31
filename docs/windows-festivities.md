# Using the zooming window on `/festivities`

Notes for whoever builds it. Nothing here is built or tested yet. How the window works: `docs/windows.md`.

**Why this page.** It is a list of 18 festivals, 3 with a page so far, plus one "why bigger" card. Today every tap loads a
new page, and "← All festivals" loads the list again instead of going back to your place in it.

**What changes for a reader.** Tap Diwali: it grows open in place, the list shrinks to a strip, and Back returns to the
same spot. `/festivities/diwali` stays a real page for search engines, shared links and "open in new tab".

## Steps, all in `src/festivities/FestivitiesPage.jsx`

1. **Split page from content.** `Event` and `Why` each draw their own `<main>`, back link and heading. Move everything
   below the back link into `EventBody` and `WhyBody`. The full page keeps `<main>` and the back link; the window uses only
   the body, because the strip is its back button and a page may have only one visible `<main>`.
2. **Mark the heading** in each body: `<h1 data-win-title tabIndex={-1}>`. Focus lands there when the window opens.
3. **Open from the list, but keep the links.** Only a plain tap opens the window:

   ```jsx
   const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
   <Link to={"/festivities/" + f.id} className="fz-card" data-no-gloss data-opens-skip
     onClick={(e) => { if (plain(e)) { e.preventDefault(); win.open(f.id, e.currentTarget); } }}>
   ```

   `data-no-gloss data-opens-skip` matters: these cards are short, so the word-card engine would put a "?" button inside
   the name and take the tap. That happened on `/mysteries`.
4. **Add the window** beside the list, not inside `main.fz`, which is a grid:

   ```jsx
   const win = useWindows({ valid: (id, i) => i === 0 && (id === "why-bigger" || PAGED.includes(id)) });
   const id = win.stack[0];
   <div data-win-home>…the list's <main>…</div>
   <Windows win={win} layers={[{ strip: "All festivals" },
     ...(id ? [{ id, label: "Festival", strip: null, body: id === "why-bigger" ? <WhyBody /> : <EventBody id={id} /> }] : [])]} />
   ```

   Wrap `<SiteFooter />` in `data-win-home` too. `useWindows` is a hook, so call it in `Index`, before any `return`.
5. **Give the body its layout.** Its spacing comes from `.fz`, which will no longer be around it. Wrap it in
   `<div className="fz fz-in-win">` and add `.fz-in-win { padding: 0; }`, or the side margins are counted twice.

## Watch for

- Dotted words in the text are links to `/glossary#…`. They leave the page; Back reopens the window, but at its top.
- "Coming soon" festivals are plain boxes. Leave them so: there is nothing to open.

## Check before shipping, at 390 and 1280 px

- Tap the middle of a card with a real touch, not a scripted `.click()`: a scripted click cannot see a "?" in the way.
- Visit with a fresh profile, so the "How should Relish look for you?" card is showing.
- Strip, Escape and Back all return to the same place in the list. `?open=diwali` opens the window directly.
- `/festivities/diwali` still loads as a full page, and Ctrl-click on a card still opens it in a new tab.
- Page gate on `/festivities`, `/festivities?open=diwali` and `/festivities/diwali`.
