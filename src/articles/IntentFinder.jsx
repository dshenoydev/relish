// "I'm coming to Relish because…" Type a reason (or tap one); get the one article that fits best and a few more.
// Self-contained styles (finder.css, scoped to .rl-finder) so it works on the homepage, the library and the story.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "../story/motion";
import { recommend, PRESETS } from "./recommend";
import { ArticleCard, ArticleThumb } from "./ArticleCard";
import SAFETY from "../content/safety.json";
import "./finder.css";

/** Shown above everything when the reader's words match a crisis, eating-disorder or medical red-flag phrase. */
export function HelpCard({ kind }) {
  const c = SAFETY[kind];
  if (!c) return null;
  return (
    <div className={`rl-help rl-help-${kind}`} role="alert">
      <p className="rl-help-t">{c.title}</p>
      <p className="rl-help-b">{c.body}</p>
      <ul>
        {c.lines.map((l) => <li key={l.label}>{l.href ? (l.href.startsWith("/") ? <Link to={l.href}>{l.label}</Link> : <a href={l.href}>{l.label}</a>) : l.label}</li>)}
      </ul>
    </div>
  );
}

const KEY = "relish-finder-q";
const load = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
const save = (q) => { try { if (q) localStorage.setItem(KEY, q); else localStorage.removeItem(KEY); } catch { /* private mode */ } };
export { ArticleCard, ArticleThumb };

export default function IntentFinder({ title = "What brings you to Relish?", compact = false, presets = 6, initial = "" }) {
  const reduced = useReducedMotion();
  const [q, setQ] = useState(() => initial || load());
  const [shown, setShown] = useState(q);
  useEffect(() => { const t = setTimeout(() => { setShown(q); save(q.trim()); }, 220); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (initial) setQ(initial); }, [initial]);
  // a crisis or a medical red flag gets the help card alone: no articles underneath it
  const res = useMemo(() => { const r = recommend(shown); return r.safety === "crisis" || r.safety === "medical" ? { ...r, best: null, more: [], near: false } : r; }, [shown]);
  const chips = useMemo(() => {
    const day = new Date().getDate();
    return PRESETS.map((p, i) => [p, (i * 7 + day) % PRESETS.length]).sort((a, b) => a[1] - b[1]).slice(0, presets).map(([p]) => p);
  }, [presets]);
  const pop = (i) => (reduced ? {} : { initial: { opacity: 0, y: 18, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -8 }, transition: { type: "spring", stiffness: 260, damping: 22, delay: i * 0.05 } });

  return (
    <section className={`rl-finder${compact ? " is-compact" : ""}`} aria-labelledby="rl-finder-t">
      <h2 id="rl-finder-t" className="rl-finder-title">{title}</h2>
      <label className="rl-ask">
        <span className="rl-ask-l">I'm coming to Relish because…</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="it's dark at 4 pm and I'm living on chai"
          aria-describedby="rl-finder-hint" autoComplete="off" enterKeyHint="search" />
      </label>
      <p id="rl-finder-hint" className="rl-hint">Nothing you type leaves your browser.</p>
      <div className="rl-chips" role="group" aria-label="Or pick one">
        {chips.map((c) => <button key={c} type="button" className={`rl-chip${q === c ? " is-on" : ""}`} onClick={() => setQ(c)}>{c}</button>)}
      </div>
      <div className="rl-res" aria-live="polite">
        {res.safety && <HelpCard kind={res.safety} />}
        <AnimatePresence mode="popLayout">
          {res.best ? (
            <motion.div key={`best-${res.best.slug}`} className="rl-best" {...pop(0)}>
              <p className="rl-res-h">This one's perfect for you</p>
              <ArticleCard a={res.best} big />
            </motion.div>
          ) : shown.trim() && !res.safety ? (
            <motion.p key="none" className="rl-res-none" {...pop(0)}>
              {res.near ? "No exact match. These are close:" : "Nothing exact yet. Here's what's good right now in Boston;"} or <Link to="/articles">browse everything</Link>.
            </motion.p>
          ) : null}
        </AnimatePresence>
        {res.more.length > 0 && (
          <div className="rl-more">
            <p className="rl-res-h">{res.best ? "See these too" : res.near ? "Closest reads" : "Right now in Boston"}</p>
            <div className="rl-more-grid">
              <AnimatePresence mode="popLayout">
                {res.more.map((a, i) => <motion.div key={a.slug} {...pop(i + 1)}><ArticleCard a={a} /></motion.div>)}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
