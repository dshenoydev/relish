// Which articles you have read. This browser only (localStorage), never sent anywhere.
// { "<slug>": { p: 0..1, t: seconds, done: bool, off: true when you unticked it yourself } }
export const KEY = "relish.read.v1";
export const EVENT = "relish-read";
export function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; } }
export function save(all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* private window */ } window.dispatchEvent(new Event(EVENT)); }
export const put = (slug, patch) => { const all = load(); save({ ...all, [slug]: { p: 0, t: 0, done: false, ...all[slug], ...patch } }); };
export const clearAll = () => { try { localStorage.removeItem(KEY); } catch { /* private window */ } window.dispatchEvent(new Event(EVENT)); };
/** "read" needs the end reached AND enough seconds for the length: 400 words a minute (a fast skim), 20 s to 4 min */
export const minSeconds = (words) => Math.min(240, Math.max(20, Math.round((words / 400) * 60)));
export const progress = (scrolled, seconds, need) => Math.min(1, scrolled) * 0.5 + Math.min(1, seconds / need) * 0.5;
