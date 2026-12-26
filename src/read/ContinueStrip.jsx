// "Pick up where you left off": articles you started but have not finished, newest first. This browser only.
// Shown only when there is one, so a new reader sees nothing empty.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { load, EVENT } from "./store.js";

export default function ContinueStrip({ catalog }) {
  const [all, setAll] = useState(load);
  useEffect(() => { const f = () => setAll(load()); window.addEventListener(EVENT, f); return () => window.removeEventListener(EVENT, f); }, []);
  const by = new Map(catalog.map((a) => [a.slug, a]));
  const items = Object.entries(all).filter(([s, v]) => by.has(s) && v && !v.done && !v.off && v.p > 0.05).sort((a, b) => b[1].p - a[1].p).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="rd-strip" aria-label="Pick up where you left off">
      <h2>Pick up where you left off</h2>
      <ul>{items.map(([s, v]) => (
        <li key={s}><Link to={`/articles/${s}`}><b>{by.get(s).title}</b><span>{Math.round(v.p * 100)}% read</span><i style={{ width: `${Math.round(v.p * 100)}%` }} /></Link></li>
      ))}</ul>
    </section>
  );
}
