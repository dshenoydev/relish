// Tiny and dependency-free so the home page can decide whether to load the first-visit flow without pulling it in.
export const KEY = "relish.start";

export function q(name) {
  try {
    const m = new RegExp("[?&]" + name + "=([^&#]*)").exec(location.search);
    return m ? decodeURIComponent(m[1]) : null;
  } catch { return null; }
}
export function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } }
export function save(patch) { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...patch, v: 1 })); } catch {} }

// Shown once per device on "/", unless ?start=0; ?start=1 forces it. Pre-rendered HTML never contains it (no window).
export function wantStart() {
  if (typeof window === "undefined") return false;
  const f = q("start");
  if (f === "1") return true;
  if (f === "0" || q("ask") === "0" || q("versions") === "0") return false;
  const s = load();
  return !s.seen && !s.tour;
}

// The landing after the last answer (src/first/First.jsx -> src/first/Arrival.jsx). Kept for this tab only.
const ARRIVE = "relish.arrive";
export function setArrival(a) { try { sessionStorage.setItem(ARRIVE, JSON.stringify({ ...a, t: Date.now() })); } catch {} }
export function getArrival() { try { return JSON.parse(sessionStorage.getItem(ARRIVE) || "null"); } catch { return null; } }
export function clearArrival() { try { sessionStorage.removeItem(ARRIVE); } catch {} }
/** true for a few seconds after the first-visit path sent the reader to `pathname`: that page skips its own intro. */
export function arriving(pathname) { const a = getArrival(); return !!a && a.to === pathname && Date.now() - a.t < 6000; }
