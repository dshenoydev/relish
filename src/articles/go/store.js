// What the "Let's go" tools remember, on this device only (localStorage "relish-go-v1"). Nothing here is sent
// anywhere. Sign-in sync is a later, separate choice for the reader (docs/CALENDAR.md, docs/accounts.md): until that
// exists, notes, drawings, ticks, picks and times never leave the browser.
import { useSyncExternalStore } from "react";

const KEY = "relish-go-v1";
const EMPTY = { afterWork: "18:00", alert: 10, have: {}, done: {}, picks: {}, notes: [], logs: {}, planned: {}, talk: {} };
const subs = new Set();
let cache = null;

function load() {
  if (cache) return cache;
  try { cache = { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch { cache = { ...EMPTY }; }
  return cache;
}
/** Returns false when the browser refused to store it (private mode, or storage full: drawings are the big item). */
export function save(patch) {
  const next = { ...load(), ...(typeof patch === "function" ? patch(load()) : patch) };
  cache = next;
  let ok = true;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { ok = false; }
  subs.forEach((f) => f());
  return ok;
}
export const getGo = load;
export function useGo() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, load, () => EMPTY);
}
export const stepKey = (slug, i) => `${slug}:${i}`;
export const toggleDone = (key) => save((s) => { const done = { ...s.done }; if (done[key]) delete done[key]; else done[key] = Date.now(); return { done }; });
export const setHave = (item, on) => save((s) => { const have = { ...s.have }; if (on) have[item.toLowerCase()] = 1; else delete have[item.toLowerCase()]; return { have }; });
export const setPlanned = (key, block) => save((s) => { const planned = { ...s.planned }; if (block) planned[key] = block; else delete planned[key]; return { planned }; });
/** Keep at most 24 notes; the oldest go first. */
export const addNote = (note) => save((s) => ({ notes: [{ id: `n${Date.now().toString(36)}`, at: Date.now(), ...note }, ...s.notes.filter((n) => !(n.key === note.key))].slice(0, 24) }));
export const dropNote = (id) => save((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
export const addLog = (key, text) => save((s) => ({ logs: { ...s.logs, [key]: [{ at: Date.now(), text }, ...(s.logs[key] || [])].slice(0, 60) } }));
export const dropLog = (key, at) => save((s) => ({ logs: { ...s.logs, [key]: (s.logs[key] || []).filter((x) => x.at !== at) } }));
export const setTalk = (slug, on) => save((s) => { const talk = { ...s.talk }; if (on) talk[slug] = 1; else delete talk[slug]; return { talk }; });
/** Everything the tools keep, for "Clear what's saved on this device". */
export const clearGo = () => { cache = { ...EMPTY }; try { localStorage.removeItem(KEY); } catch { /* nothing stored */ } subs.forEach((f) => f()); };
