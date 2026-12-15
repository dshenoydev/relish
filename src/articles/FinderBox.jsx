// "I'm coming to Relish because…": one search box. Light on purpose: the finder's catalog + lexicon (recommend.js,
// ~245 KB gzip) load only when the reader focuses the box or types, so the home page and library stay small.
// A query returns one best article and up to three more; safety phrases raise a help card first (src/content/safety.json),
// and a crisis or medical red flag shows the help card alone. No preset chips or branching trips (docs/v2-plan.md).
//   <FinderBox />                                  self-contained (home page): box + results
//   <FinderBox value={q} onChange={setQ} results={false} />   controlled (library renders results itself)
import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { W, useWorld } from "../ui/world.jsx";
import HelpCard from "./HelpCard.jsx";
import { ArticleCard } from "./ArticleCard.jsx";
import Typewriter from "./Typewriter.jsx";
import "./finder.css";

let mod = null, pending = null;
export function loadFinder() {
  if (mod) return Promise.resolve(mod);
  return (pending ||= import("./recommend").then((m) => (mod = m)));
}
/** The recommend module once loaded (null before). Loads when `want` is true. */
export function useFinderModule(want) {
  const [m, setM] = useState(mod);
  useEffect(() => {
    if (m || !want) return;
    let on = true;
    loadFinder().then((x) => on && setM(x));
    return () => { on = false; };
  }, [want, m]);
  return m;
}
/** a value that follows `v` after `ms` of quiet */
export function useDebounced(v, ms = 200) {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

/** Results for a query: help card, best fit, up to three more. `m` is the loaded recommend module. */
export function FinderResults({ q, m, children }) {
  if (!q.trim()) return null;
  if (!m) return <p className="fd-none" role="status"><W real="Searching…" cozy="Looking…" /></p>;
  const r = m.recommend(q);
  const stop = r.safety === "crisis" || r.safety === "medical";
  return (
    <div className="fd-res" aria-live="polite">
      {r.safety && <HelpCard kind={r.safety} />}
      {!stop && (r.best ? (
        <>
          <p className="fd-h"><W real="Best fit" cozy="Start with this one" /></p>
          <ArticleCard a={r.best} big />
        </>
      ) : (
        <p className="fd-none">
          {r.near ? <W real="No exact match; these are close." cozy="Nothing exact, but these are close." /> : <W real="Nothing exact yet." cozy="Hmm, nothing exact yet." />}
          {" "}<Link to="/articles"><W real="Browse the library" cozy="Have a browse" /></Link>.
        </p>
      ))}
      {!stop && r.more.length > 0 && (
        <>
          <p className="fd-h">{r.best ? <W real="Also good" cozy="Then maybe these" /> : <W real="Closest reads" cozy="Closest reads" />}</p>
          <div className="fd-grid">{r.more.slice(0, 3).map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
        </>
      )}
      {!stop && children}
    </div>
  );
}

const KEY = "relish-finder-q";
const load = () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } };
const save = (q) => { try { if (q) sessionStorage.setItem(KEY, q); else sessionStorage.removeItem(KEY); } catch { /* private mode */ } };

export default function FinderBox({ value, onChange, results = true, initial = "", remember = true, className = "", autoFocus = false }) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState(() => initial || (remember && !controlled ? load() : ""));
  const q = controlled ? value : own;
  const set = (v) => { if (controlled) onChange?.(v); else setOwn(v); };
  const [want, setWant] = useState(!!q.trim());
  const m = useFinderModule(want || !!q.trim());
  const shown = useDebounced(q, 200);
  useEffect(() => { if (remember && !controlled) save(shown.trim()); }, [shown, remember, controlled]);
  useEffect(() => { if (initial && !controlled) setOwn(initial); }, [initial, controlled]);
  const [world] = useWorld();
  const [focus, setFocus] = useState(false);
  const id = useId();
  return (
    <div className={"fd " + className}>
      <label className="fd-label" htmlFor={id}><W real="I'm coming to Relish because…" cozy="I'm coming to Relish because…" /></label>
      <div className="fd-field">
        <Icon name="search" size={20} />
        <input id={id} type="search" value={q} onChange={(e) => set(e.target.value)} onFocus={() => { setWant(true); setFocus(true); }} onBlur={() => setFocus(false)} autoFocus={autoFocus}
          autoComplete="off" enterKeyHint="search" aria-describedby={id + "-n"} />
        {!q && !focus && <Typewriter world={world} />}
      </div>
      <p id={id + "-n"} className="fd-note"><W real="Nothing you type leaves your browser." cozy="Nothing you type leaves your browser, promise." /></p>
      {results && (
        <FinderResults q={shown} m={m}>
          <p className="fd-none"><Link to={`/articles?q=${encodeURIComponent(shown.trim())}`}><W real="See every match in the library" cozy="See everything that matches" /></Link></p>
        </FinderResults>
      )}
    </div>
  );
}
