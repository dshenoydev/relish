// "3 of 12 in Kitchen read". Shown only once something is read, so a new reader sees no empty score.
import { useEffect, useState } from "react";
import { load, EVENT } from "./store.js";

export default function ReadCount({ items, label }) {
  const [all, setAll] = useState(load);
  useEffect(() => { const f = () => setAll(load()); window.addEventListener(EVENT, f); return () => window.removeEventListener(EVENT, f); }, []);
  const n = items.filter((a) => all[a.slug]?.done).length;
  return n ? <p className="rd-count">{n} of {items.length} in {label} read</p> : null;
}
