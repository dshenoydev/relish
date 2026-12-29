// Where words and cards come from. public/terms/index.json loads after first paint, public/terms/cards/<id>.json on
// tap, so nothing here adds to the first download. Until the store exists (or if a fetch fails) the old
// src/content/glossary.json is used, as its own lazy chunk.
const base = import.meta.env.BASE_URL || "/";
let old, index;
const cards = new Map();
const labels = new Map(); // id -> first form, for "See also" chips
const ids = new Set(); // card ids that exist in the index
const formId = new Map(); // a word form (lower case) -> the card id it belongs to, so an article's "cereal" finds "cereal-grain"
let moved = {}; // an id the old glossary used -> the id the store gave that meaning (basket items, reference cards)

const json = async (path) => {
  const r = await fetch(base + path);
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json(); // a single-page fallback answers 200 with HTML: this throws, as it should
};
const fallback = () => (old ||= import("./data.js").then((m) => m.ENTRIES));

export function loadIndex() {
  return (index ||= json("terms/index.json").then((d) => { moved = d.moved || {}; return d.entries; }, () => fallback().then((all) => all.map((e) => ({ id: e.id, kind: e.kind, forms: [e.term, ...(e.aliases || [])] })))).then((entries) => {
    for (const e of entries) {
      labels.set(e.id, e.forms[0]);
      ids.add(e.id);
      for (const f of e.forms) { const k = String(f).toLowerCase(); if (!formId.has(k)) formId.set(k, e.id); }
    }
    return entries;
  }));
}
export const labelOf = (id) => labels.get(id) || id.replace(/-/g, " ");

const fromOld = (e) => e && ({ ...e, picture: e.image ? { src: e.image, alt: e.term, credit: e.imageCredit, page: e.imagePage } : null });

/** the ids the old glossary used for this card (its own id first) */
export const oldIdsOf = (id) => [id, ...Object.keys(moved).filter((k) => moved[k] === id)];

export async function loadCard(id0) {
  await loadIndex();
  const id = moved[id0] || (ids.has(id0) ? id0 : formId.get(String(id0).toLowerCase())) || id0;
  if (!cards.has(id)) {
    cards.set(id, json(`terms/cards/${encodeURIComponent(id)}.json`).catch(() => fallback().then((all) => {
      const e = fromOld(all.find((x) => x.id === id));
      if (!e) { cards.delete(id); return null; }
      return e;
    })));
  }
  return cards.get(id);
}
