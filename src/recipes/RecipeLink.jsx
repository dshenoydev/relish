// A dish name inside an article. Tapping it opens the recipe ON THE SAME PAGE (a sheet over the article; no navigation),
// so the reader keeps their place. The recipe JSON loads only when first opened (src/recipes/bank/<id>.json).
// The card shows: picture (labelled as an illustration), what the dish is, time, portions, ingredients with grams,
// numbered steps, safety lines, storage, allergens and the "not kitchen-tested" label. Nothing here is hidden behind a
// fold: the safety and allergen lines are always visible.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RECIPE_BY_PHRASE } from "./aliases.js";
import { glossify } from "../glossary/glossify.jsx";
import "./recipes.css";

// The article page provides its zooming-window stack (ui/Windows.jsx). With it, a recipe opens as a window on the page
// (?open=<recipe id> in the address, so it can be linked to and Back closes it). Without it, the local sheet below is used.
export const RecipeWinContext = createContext(null);

const BANK = import.meta.glob("./bank/*.json", { import: "default" });
const cache = new Map();
// the bank is private and git-ignored: a build without it must not show links that open nothing
export const hasRecipe = (id) => `./bank/${id}.json` in BANK;
export function loadRecipe(id) {
  if (!cache.has(id)) {
    const f = BANK[`./bank/${id}.json`];
    cache.set(id, f ? f() : Promise.reject(new Error(`no recipe ${id}`)));
  }
  return cache.get(id);
}

const TIER = { base: "Base: staple and protein", medium: "Medium: more flavour and texture", elegant: "Elegant: a full meal for a cook who enjoys it" };
// the bank stores some fields as a list or an object; show them as plain words
const txt = (v) => (Array.isArray(v) ? v.map(txt).join(", ") : v && typeof v === "object" ? (v.url || JSON.stringify(v)) : v == null ? "" : String(v));
const num = (v) => (typeof v === "number" ? Math.round(v) : "–");

/** A recipe name in running text. `text` is the words as the article wrote them. */
export function RecipeLink({ id, children }) {
  const win = useContext(RecipeWinContext);
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  // stable, so the sheet's effects do not re-run on every render; focus goes back to the link that opened it
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => btn.current?.focus({ preventScroll: true }));
  }, []);
  if (win) {
    // the window grows out of the link; the link keeps its place in the article underneath
    return (
      <button ref={btn} type="button" className="rc-term" onClick={(e) => win.open(id, e.currentTarget)}>
        {children}
      </button>
    );
  }
  return (
    <>
      <button ref={btn} type="button" className="rc-term" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <RecipeSheet id={id} onClose={close} />}
    </>
  );
}

/** A recipe as a window body (ui/Windows.jsx). Same card as the sheet: nothing is cut, the allergen, safety and source lines stay. */
export function RecipeWindow({ id, onClose }) {
  const [r, setR] = useState(null);
  const [err, setErr] = useState(null);
  const titleId = useId();
  const head = useRef(null);
  useEffect(() => {
    let live = true;
    setR(null); setErr(null);
    loadRecipe(id).then((x) => live && setR(x)).catch((e) => live && setErr(e));
    return () => { live = false; };
  }, [id]);
  // Windows focuses [data-win-title] when it opens; the recipe may still be loading then, so move focus once it arrives
  useEffect(() => {
    if (r && (document.activeElement === document.body || !document.activeElement)) head.current?.focus({ preventScroll: true });
  }, [r]);
  return (
    <section className="rc-inwin" aria-labelledby={titleId}>
      <button type="button" className="rc-close" onClick={onClose}>Back to the article</button>
      {err && <h2 id={titleId} className="rc-title" data-win-title tabIndex={-1}>Recipe</h2>}
      {err && <p className="rc-note">This recipe did not load. Go back and try again.</p>}
      {!r && !err && <h2 id={titleId} className="rc-title" data-win-title tabIndex={-1} ref={head}>Loading the recipe…</h2>}
      {r && <RecipeBody r={r} titleId={titleId} titleRef={head} />}
    </section>
  );
}

/** Recipe name -> recipe id, for the article text splitter. */
export function recipeIdFor(text) {
  return RECIPE_BY_PHRASE.get(String(text).toLowerCase()) || null;
}

export function RecipeSheet({ id, onClose }) {
  const [r, setR] = useState(null);
  const [err, setErr] = useState(null);
  const box = useRef(null);
  const titleId = useId();

  useEffect(() => {
    let live = true;
    loadRecipe(id).then((x) => live && setR(x)).catch((e) => live && setErr(e));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus({ preventScroll: true });
    const key = (ev) => { if (ev.key === "Escape") { ev.preventDefault(); onClose(); } };
    document.addEventListener("keydown", key);
    return () => {
      live = false;
      document.removeEventListener("keydown", key);
      document.body.style.overflow = prevOverflow;
    };
  }, [id, onClose]);

  return createPortal(
    <div className="rc-scrim" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <section ref={box} className="rc-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <button type="button" className="rc-close" onClick={onClose} aria-label="Close recipe">Close</button>
        {err && <p className="rc-note">This recipe did not load. Close and try again.</p>}
        {!r && !err && <p className="rc-note" aria-busy="true">Loading the recipe…</p>}
        {r && <RecipeBody r={r} titleId={titleId} />}
      </section>
    </div>,
    document.body,
  );
}

function RecipeBody({ r, titleId, titleRef }) {
  const gloss = (t) => glossify(t);
  const allergens = r.allergens || [];
  const nut = r.nutrients_per_portion || {};
  const cov = r.nutrient_coverage || {};
  const proxies = (r.ingredients || []).filter((i) => i.proxy);
  const tags = [
    r.diet?.vegan ? "Vegan as written" : r.diet?.vegetarian ? "Vegetarian as written" : null,
    r.meal_slot?.length ? r.meal_slot.join(" or ") : null,
  ].filter(Boolean);
  return (
    <article className="rc-body">
      <figure className="rc-fig">
        {r.thumbnail?.file && <img src={`/recipes/thumbs/${r.id}.webp`} alt={`Illustration of ${r.name}`} loading="lazy" width="512" height="512" />}
        <figcaption>Illustration made with Google Gemini, not a photograph of the finished dish.</figcaption>
      </figure>

      <p className="rc-kicker">{r.cuisine}{r.region ? ` · ${r.region}` : ""} · {r.tier} tier</p>
      <h2 id={titleId} ref={titleRef} className="rc-title" data-win-title tabIndex={-1}>{r.name}</h2>
      {r.kitchen_tested === false && <p className="rc-status"><b>Not kitchen-tested.</b> Written from the sources listed below; the nutrition is computed by a script from a database. No one has cooked it yet.</p>}

      {allergens.length > 0 && (
        <p className="rc-allergy" role="note"><b>Contains:</b> {allergens.join(", ")}.{r.allergen_notes?.length ? <> {r.allergen_notes.join(" ")}</> : null}</p>
      )}

      <dl className="rc-facts">
        <div><dt>Prep</dt><dd>{r.time?.prep_min} min</dd></div>
        <div><dt>Cook</dt><dd>{r.time?.cook_min} min</dd></div>
        <div><dt>Hands on</dt><dd>{r.time?.active_min} min</dd></div>
        <div><dt>Serves</dt><dd>{r.servings}</dd></div>
      </dl>
      {r.portion_note && <p className="rc-small">One portion: {r.portion_note}.</p>}
      {tags.length > 0 && <p className="rc-tags">{tags.map((t) => <span key={t} className="rc-tag">{t}</span>)}</p>}

      <section className="rc-sec" aria-labelledby={`${titleId}-ing`}>
        <h3 id={`${titleId}-ing`}>Ingredients</h3>
        <ul className="rc-ing">
          {r.ingredients.map((i, k) => (
            <li key={k}>
              <span className="rc-g">{i.grams} g</span> {gloss(i.name)}
              {i.proxy && <span className="rc-proxy"> Stand-in: {gloss(i.proxy_note)}</span>}
            </li>
          ))}
        </ul>
        {proxies.length > 0 && <p className="rc-small">Grams are for the ingredient as named. {proxies.length} ingredient{proxies.length > 1 ? "s use" : " uses"} a stand-in, so the nutrition is less exact.</p>}
      </section>

      <section className="rc-sec" aria-labelledby={`${titleId}-steps`}>
        <h3 id={`${titleId}-steps`}>Steps</h3>
        <ol className="rc-steps">
          {r.steps.map((s, k) => <li key={k}>{gloss(s)}</li>)}
        </ol>
      </section>

      {r.safety?.length > 0 && (
        <section className="rc-safe" aria-label="Food safety">
          <h3>Food safety</h3>
          <ul>{r.safety.map((s, k) => <li key={k}>{gloss(s)}</li>)}</ul>
        </section>
      )}

      {r.storage && (
        <section className="rc-sec">
          <h3>Storage</h3>
          <p>Fridge: {r.storage.fridge_days} days. Freezer: {r.storage.freezer_days ? `${r.storage.freezer_days} days` : "not recommended"}. {gloss(r.storage.reheat)}</p>
        </section>
      )}

      {r.swaps?.length > 0 && (
        <section className="rc-sec">
          <h3>Swaps</h3>
          <ul>{r.swaps.map((s, k) => <li key={k}><b>{s.for}:</b> {gloss(s.change)}</li>)}</ul>
        </section>
      )}

      <details className="rc-nut">
        <summary>Nutrition per portion (computed from USDA data)</summary>
        <p className="rc-small">Confidence: <b>{r.nutrient_confidence}</b>. {r.nutrient_confidence === "lower" ? "A stand-in is used for at least one ingredient, so these numbers are less exact." : "Every ingredient has its own database entry."} Energy is shown for information only; this is not a calorie target.</p>
        <dl className="rc-facts rc-facts-sm">
          <div><dt>Energy</dt><dd>{num(nut.kcal ?? r.kcal)} kcal</dd></div>
          <div><dt>Protein</dt><dd>{num(nut.protein_g ?? r.protein_g)} g</dd></div>
          <div><dt>Fibre</dt><dd>{num(nut.fibre_g ?? r.fibre_g)} g</dd></div>
          <div><dt>Sodium</dt><dd>{num(nut.sodium_mg ?? r.sodium_mg)} mg</dd></div>
        </dl>
        {Object.keys(cov).length > 0 && (
          <ul className="rc-small">
            {Object.entries(cov).slice(0, 4).map(([k, v]) => (
              <li key={k}>{k.replace(/_/g, " ").replace(/mg$|g$/, "")}: {num(v.pct_of_ref)}% of the reference amount ({txt(v.ref_source)})</li>
            ))}
          </ul>
        )}
      </details>

      <details className="rc-src">
        <summary>Sources</summary>
        <ul className="rc-small">
          {txt(r.sources?.nutrient_database) && <li>Nutrients: {txt(r.sources.nutrient_database)}</li>}
          {(r.sources?.technique || []).map((t, k) => (
            <li key={k}>
              Technique:{" "}
              {typeof t === "string" ? t : <><a href={t.url} target="_blank" rel="noopener noreferrer">{t.url}</a>{t.supports ? <> (what it supports: {gloss(t.supports)})</> : null}</>}
            </li>
          ))}
          {txt(r.sources?.criteria) && <li>Criteria: {txt(r.sources.criteria)}</li>}
        </ul>
      </details>
    </article>
  );
}
