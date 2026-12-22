// The insights basket: what the reader learned as they explored. This browser only (localStorage), never sent anywhere.
// Collected when an article is marked read, or a term stays open for a few seconds (see the hooks in src/read and src/glossary).
// Opening is not learning; nothing here infers health, weight or habits. Pages marked sensitive never go in (see callers).
export const KEY = "relish.insights.v1";
export const EVENT = "relish-insights";
const MAX = 60;

export function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
function save(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX))); } catch { /* private window */ }
  window.dispatchEvent(new Event(EVENT));
}
/** item: { id, kind: "article" | "term", ref, title, text? }. Same id is never added twice. */
export function add(item) {
  const all = load();
  if (all.some((x) => x.id === item.id)) return false;
  save([{ ...item, at: new Date().toISOString().slice(0, 10) }, ...all]);
  window.dispatchEvent(new CustomEvent("relish-insight-added", { detail: item.id }));
  return true;
}
export const remove = (id) => save(load().filter((x) => x.id !== id));
export const clearAll = () => save([]);
