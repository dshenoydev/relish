// The source panel's tiny store: which source is open, and the records it shows.
// Records are built by scripts/sources/build-records.py into public/sources/<nn>.json (64 shards, fetched on demand).
// The id of a source is a hash of its link, worked out the same way here and in the script.
const SHARDS = 64;

export function sourceKey(url) {
  return String(url || "").trim().replace(/#.*$/, "").replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "").toLowerCase();
}

export function sourceId(url) {
  const bytes = new TextEncoder().encode(sourceKey(url));
  let h = 0x811c9dc5;
  for (const b of bytes) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}

const cache = new Map(); // shard number -> Promise<{id: record}>
export function loadRecord(url) {
  const id = sourceId(url), n = parseInt(id, 16) % SHARDS;
  if (!cache.has(n)) {
    cache.set(n, fetch(`/sources/${String(n).padStart(2, "0")}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch((e) => { cache.delete(n); throw e; }));
  }
  return cache.get(n).then((m) => m[id] || null);
}

let current = null; // { src: {url, title, authors?, year?, venue?, read?}, rest: [sentences on the page], quotes: [{quote, loc}], opener }
const subs = new Set();
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const getOpen = () => current;
export function openSource(src, rest, opener, quotes, figure) {
  current = { src, figure, rest: (Array.isArray(rest) ? rest : [rest]).filter((x) => typeof x === "string" && x.trim()), opener,
    quotes: (quotes || []).map((q) => (typeof q === "string" ? { quote: q } : q)).filter((q) => q?.quote) };
  subs.forEach((f) => f());
}
export function closeSource() {
  const o = current?.opener;
  current = null;
  subs.forEach((f) => f());
  if (o && o.isConnected) o.focus?.({ preventScroll: true });
}

/** Host name a reader would recognise, for "leaves Relish" labels. */
export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}
