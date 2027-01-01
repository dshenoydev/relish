// Sitewide search: a button in the top bar (and "/" on a keyboard) opens one panel. Type, and articles, word cards,
// nutrient pages and foods answer together; a word card opens where it stands. Opens only when the reader asks,
// so it never takes a turn (src/ui/turns.js). The index loads on first open and never leaves the device.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import "./search.css";

// the recipe card (cook-along, exports) loads only when a reader opens a recipe from "Closest recipe we have"
const RecipeHit = lazy(() => import("./RecipeHit.jsx"));

export const OPEN_EVENT = "relish:search-open";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

export function SearchButton({ className = "" }) {
  return (
    <button type="button" className={`rl-key rl-search-btn ${className}`} onClick={openSearch} aria-label="Search Relish">
      <Icon name="search" size={18} /><span className="rl-search-lbl">Search</span>
    </button>
  );
}

export default function SiteSearch() {
  const dlg = useRef(null), input = useRef(null), mod = useRef(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null);
  const [more, setMore] = useState(false);
  const [dish, setDish] = useState(false); // the closest recipe's card, open in place
  const { pathname } = useLocation();

  const show = () => { setOpen(true); };
  useEffect(() => {
    window.addEventListener(OPEN_EVENT, show);
    const key = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      e.preventDefault(); show();
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener(OPEN_EVENT, show); window.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => { // a page change closes it
    if (dlg.current?.open) dlg.current.close();
  }, [pathname]);
  useEffect(() => {
    const d = dlg.current; if (!d) return;
    if (open && !d.open) { d.showModal(); setTimeout(() => input.current?.focus(), 30); }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    let live = true;
    (async () => {
      mod.current = mod.current || (await import("./index.js"));
      if (live) { setRes(mod.current.find(q)); setMore(false); setDish(false); }
    })();
    return () => { live = false; };
  }, [q, open]);

  const close = () => setOpen(false);
  const empty = res && !res.articles.length && !res.terms.length && !res.nuts.length && !res.foods.length && !res.recipe;
  const arts = res ? (more ? res.articles : res.articles.slice(0, 5)) : [];

  return (
    <dialog ref={dlg} className="ss" aria-label="Search Relish" onClose={close} onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
      <div className="ss-box">
        <div className="ss-bar">
          <Icon name="search" size={20} />
          <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try iron, sleep, rajma, thali…" autoComplete="off" aria-label="Search articles, words, nutrients, foods and recipes" />
          <button type="button" className="ss-x" onClick={() => dlg.current.close()} aria-label="Close search"><Icon name="close" size={20} /></button>
        </div>
        <div className="ss-out" aria-live="polite">
          {empty && <p className="ss-hint">Nothing matches “{q.trim()}”. Try a shorter word, or the plain name of a food or nutrient.</p>}
          {res?.recipe && (
            <section className="ss-dish"><h3>Closest recipe we have</h3>
              <div className="ss-dish-row">
                <b>{res.recipe.hit.recipe.name}</b>
                <span className={`ss-close is-${res.recipe.level}`}>{res.recipe.label}</span>
                <em>{res.recipe.hit.why}</em>
                <button type="button" className="ss-more ss-open" aria-expanded={dish} onClick={() => setDish((d) => !d)}>
                  {dish ? "Close the recipe" : "Open the recipe here"}
                </button>
              </div>
              {dish && (
                <Suspense fallback={<p className="ss-hint" role="status">Opening the recipe…</p>}>
                  <RecipeHit key={res.recipe.hit.recipe.id} hit={res.recipe.hit} others={res.recipe.others} />
                </Suspense>
              )}
            </section>)}
          {arts.length > 0 && (
            <section><h3>Articles</h3>
              <ul>{arts.map((a) => (
                <li key={a.slug}><Link to={`/articles/${a.slug}`}><b>{a.title}</b><span>{res.kind[a.kind] || a.kind} · {a.minutes} min</span><em>{a.dek}</em></Link></li>
              ))}</ul>
              {res.articles.length > 5 && !more && <button type="button" className="ss-more" onClick={() => setMore(true)}>Show all {res.articles.length} articles</button>}
            </section>)}
          {res?.terms.length > 0 && (
            <section><h3>Words</h3>
              <ul>{res.terms.map((t) => (
                <li key={t.id}><details><summary><b>{t.term}</b><span>{t.short}</span></summary>{t.how && <p>{t.how}</p>}</details></li>
              ))}</ul>
            </section>)}
          {res?.nuts.length > 0 && (
            <section><h3>Nutrients</h3>
              <ul>{res.nuts.map((n) => (
                <li key={n.id}><Link to={`/nutrients/${n.id}`}><b>{n.name}</b><span>{n.classLabel}</span><em>{n.line?.real}</em></Link></li>
              ))}</ul>
            </section>)}
          {res?.foods.length > 0 && (
            <section><h3>Foods</h3>
              <ul>{res.foods.map((f) => (<li key={f.id}><Link to={`/foods/${f.id}`}><b>{f.name}</b></Link></li>))}</ul>
            </section>)}
        </div>
      </div>
    </dialog>
  );
}
