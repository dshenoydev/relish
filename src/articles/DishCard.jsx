// A dish named in an article, opened in place as its recipe card (src/articles/go/data/recipes.json), in the same
// zooming window the recipe bank uses (ui/Windows.jsx, ?open=dish-<id>; Back, Escape or the strip close it and focus
// returns to the dish name). Every word of the card comes from the recipe's own JSON; a field it lacks (serves, source)
// is left out, never filled in. Matching lives in dishes.js (tested by scripts/articles/test-dishes.mjs).
import { useContext, useEffect, useId, useRef, useState } from "react";
import { RecipeWinContext } from "../recipes/RecipeLink.jsx";
import { W } from "../ui/world.jsx";
import { ALLERGEN_LABEL } from "./go/match.js";
import CookAlong from "./go/CookAlong.jsx";
import { loadIndex } from "../glossary/store.js";
import { buildDishIndex, dishWinId } from "./dishes.js";

let INDEX = null, LOADING = null;
/** The dish index, loaded once on first use (recipes.json is its own chunk; the article text reads plain until then).
 *  A dish name that is also a glossary word is skipped, so the glossary underline on it stays as it was. The glossary
 *  index is the same cached fetch the word cards use; if it cannot load there are no underlines to keep. */
export function useDishIndex() {
  const [ix, setIx] = useState(INDEX);
  useEffect(() => {
    if (INDEX) return undefined;
    let live = true;
    LOADING ||= Promise.all([import("./go/data/recipes.json"), loadIndex().catch(() => [])])
      .then(([m, terms]) => (INDEX = buildDishIndex(m.default.recipes, { exclude: terms.flatMap((e) => e.forms || []) })));
    LOADING.then((x) => live && setIx(x)).catch(() => {});
    return () => { live = false; };
  }, []);
  return ix;
}

/** The dish name in running text: a button that opens the card. Without the window stack it stays plain words. */
export function DishLink({ id, children }) {
  const win = useContext(RecipeWinContext);
  if (!win) return children;
  return <button type="button" className="rc-term" aria-haspopup="dialog" onClick={(e) => win.open(dishWinId(id), e.currentTarget)}>{children}</button>;
}

/** A recipe card as a window body. */
export function DishWindow({ id, onClose }) {
  const ix = useDishIndex();
  const titleId = useId();
  const head = useRef(null);
  const r = ix?.byId.get(id);
  // the window focuses [data-win-title] as it opens; the recipes may still be loading then, so focus once they arrive
  useEffect(() => {
    if (r && (document.activeElement === document.body || !document.activeElement)) head.current?.focus({ preventScroll: true });
  }, [r]);
  return (
    <section className="rc-inwin" aria-labelledby={titleId}>
      <button type="button" className="rc-close" onClick={onClose}><W real="Back to the article" cozy="Back to reading" /></button>
      {!ix && <h2 id={titleId} className="rc-title" data-win-title tabIndex={-1} ref={head}><W real="Loading the recipe…" cozy="Fetching the recipe…" /></h2>}
      {ix && !r && <>
        <h2 id={titleId} className="rc-title" data-win-title tabIndex={-1}><W real="Recipe not found" cozy="Hmm, no recipe by that name." /></h2>
        <p className="rc-note"><W real="Go back to the article and tap the dish again." cozy="Head back and tap the dish name again." /></p>
      </>}
      {r && (
        <article className="rc-body">
          {r.cuisine && <p className="rc-kicker">{r.cuisine}</p>}
          <h2 id={titleId} ref={head} className="rc-title" data-win-title tabIndex={-1}>{r.name}</h2>
          {Array.isArray(r.contains) && (
            <p className="rc-allergy" role="note">
              <b><W real="Contains:" cozy="Heads-up, it has:" /></b>{" "}
              {r.contains.length ? r.contains.map((c) => ALLERGEN_LABEL[c] || c).join(", ") : <W real="none listed in our data (not a guarantee it is free of them)" cozy="none in our data (no promise it is free of them)" />}.
              {r.check?.length > 0 && <> <b><W real="Check the label:" cozy="Check the packet:" /></b> {r.check.join("; ")}.</>}
            </p>
          )}
          {(r.minutes || r.serves || r.servings) && (
            <dl className="rc-facts">
              {r.minutes ? <div><dt><W real="Time" cozy="Takes" /></dt><dd>{r.minutes} min</dd></div> : null}
              {r.serves || r.servings ? <div><dt><W real="Serves" cozy="Feeds" /></dt><dd>{r.serves || r.servings}</dd></div> : null}
            </dl>
          )}
          <CookAlong key={r.id} recipe={r} />
          <section className="rc-sec" aria-labelledby={`${titleId}-ing`}>
            <h3 id={`${titleId}-ing`}><W real="Ingredients" cozy="What you need" /></h3>
            <ul className="rc-ing">
              {r.ing.map(([name, g, amt], k) => (
                <li key={k}>{g ? <span className="rc-g">{g} g</span> : amt ? <span className="rc-g">{amt}</span> : null} {name}</li>
              ))}
            </ul>
          </section>
          <section className="rc-sec" aria-labelledby={`${titleId}-steps`}>
            <h3 id={`${titleId}-steps`}><W real="Steps" cozy="How to make it" /></h3>
            <ol className="rc-steps">{r.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
          </section>
          {r.keeps && (
            <section className="rc-sec">
              <h3><W real="Storage" cozy="Keeping it" /></h3>
              <p>{r.keeps}</p>
            </section>
          )}
          {(r.source || r.credit) && (
            <p className="rc-small"><W real="Source:" cozy="From:" /> {typeof (r.source || r.credit) === "string" ? r.source || r.credit : (r.source || r.credit).url || ""}</p>
          )}
        </article>
      )}
    </section>
  );
}
