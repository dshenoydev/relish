// What you ticked and wrote on /certified. Lives on this device only (localStorage), with a file to move it elsewhere.
// { v: 1, last: { us: "us-dietitian" }, routes: { "<route>": { done: { step: "2026-12-17" }, notes: {}, ask: { "step.0": "yes" } } } }
export const KEY = "relish.nutcert.v1";
const empty = () => ({ v: 1, last: {}, routes: {} });
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const strings = (o) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).filter(([k, v]) => typeof v === "string" && v.length <= 4000 && !["__proto__", "constructor", "prototype"].includes(k)));

// anything read from storage or a file goes through here: unknown shapes become empty, never a crash
export function clean(raw) {
  const out = empty();
  if (!isObj(raw) || raw.v !== 1) return out;
  out.last = strings(raw.last);
  for (const [id, r] of Object.entries(isObj(raw.routes) ? raw.routes : {}))
    if (/^[a-z-]{2,40}$/.test(id) && isObj(r)) out.routes[id] = { done: strings(r.done), notes: strings(r.notes), ask: strings(r.ask) };
  return out;
}
export function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return empty(); } }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }

// bringing in a file never removes anything: ticks add up, and two different notes are kept one after the other
export function merge(mine, theirs) {
  const a = clean(mine), b = clean(theirs);
  for (const [id, r] of Object.entries(b.routes)) {
    const m = a.routes[id] || { done: {}, notes: {}, ask: {} };
    const notes = { ...m.notes };
    for (const [k, v] of Object.entries(r.notes)) if (v && !(notes[k] || "").includes(v)) notes[k] = notes[k] ? notes[k] + "\n" + v : v;
    a.routes[id] = { done: { ...r.done, ...m.done }, ask: { ...r.ask, ...m.ask }, notes };
  }
  a.last = { ...b.last, ...a.last };
  return a;
}
export const routeState = (s, id) => s.routes[id] || { done: {}, notes: {}, ask: {} };
