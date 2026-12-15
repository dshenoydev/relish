// What a reader has salted, seasoned, mixed and batched. This device only (localStorage relish.verbs); nothing is sent.
// { marks: { [slug]: { [key]: { t: "the sentence", salt: 1, note: "..." } } }, mixes: [{ a, b, note }], batch: [slug] }
import { useEffect, useState } from "react";
const KEY = "relish.verbs", EMPTY = { marks: {}, mixes: [], batch: [] };
const read = () => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return EMPTY; } };
let state = typeof window === "undefined" ? EMPTY : read();
const subs = new Set();
const write = (s) => { state = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } subs.forEach((f) => f(s)); };
export function useVerbs() { const [s, set] = useState(state); useEffect(() => { subs.add(set); return () => subs.delete(set); }, []); return s; }

function patch(slug, key, f) {
  const a = { ...(state.marks[slug] || {}) }, m = f(a[key] || {});
  if (m.salt || m.note) a[key] = m; else delete a[key];
  const marks = { ...state.marks, [slug]: a }; if (!Object.keys(a).length) delete marks[slug];
  write({ ...state, marks });
}
export const salt = (slug, key, t) => patch(slug, key, (m) => ({ ...m, t, salt: m.salt ? 0 : 1 }));
export const season = (slug, key, t, note) => patch(slug, key, (m) => ({ ...m, t, note: note.trim().slice(0, 400) }));
export const batch = (slug) => write({ ...state, batch: state.batch.includes(slug) ? state.batch.filter((x) => x !== slug) : [...state.batch, slug].slice(-40) });
export const mix = (a, b, note) => { const rest = state.mixes.filter((m) => !(m.a === a && m.b === b)); write({ ...state, mixes: note.trim() ? [...rest, { a, b, note: note.trim().slice(0, 400) }].slice(-40) : rest }); };
export const wipe = () => write(EMPTY);
