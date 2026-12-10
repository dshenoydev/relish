// A tiny, import-free look at active mode for code in the main and article bundles (TopBar's switch, the article
// nudge). The real store (store.js, with the mission catalogue and matcher) loads lazily only when needed.
import { useEffect, useState } from "react";

const KEY = "relish-active-v1";              // = schema.STORE_KEY
export const CHANGE_EVENT = "relish-active-change";
const pad = (n) => String(n).padStart(2, "0");
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

export function peek() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!s || s.v !== 1) return { prefs: false, on: false };
    const m = s.mode || {};
    return { prefs: !!s.prefs, on: !!(m.on && (!m.until || m.until >= localToday())) };
  } catch { return { prefs: false, on: false }; }
}

/** Re-reads on store changes in this tab (CHANGE_EVENT) and other tabs (storage). */
export function usePeek() {
  const [p, set] = useState(peek);
  useEffect(() => {
    const f = () => set(peek());
    const st = (e) => { if (e.key === KEY) f(); };
    window.addEventListener(CHANGE_EVENT, f);
    window.addEventListener("storage", st);
    return () => { window.removeEventListener(CHANGE_EVENT, f); window.removeEventListener("storage", st); };
  }, []);
  return p;
}
