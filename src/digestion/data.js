// Loads whatever section files exist in ./data and merges their cards, sources and terms. A missing or half-written
// file only removes what it would have drawn.
import { useEffect, useState } from "react";

const FILES = import.meta.glob("./data/{journey,protein-enzymes,trypsin,other-enzymes,microbes,animals,variation,debates,follow-calcium,follow-sodium,follow-potassium,follow-phosphorus,follow-iron,follow-vitamin-c,follow-folate,follow-vitamin-b12,follow-magnesium,follow-zinc,follow-iodine,follow-selenium,follow-thiamine,follow-riboflavin,follow-niacin,follow-b6,follow-biotin,follow-pantothenate,cards-calcium,cards-salts,cards-salts-deep,cards-salts-deep2,cards-water-vit,cards-minerals-pi,cards-magnesium,cards-zinc,cards-iodine,cards-selenium,cards-b-vit-a,cards-b-vit-b,follow-copper,follow-manganese,follow-chromium,follow-molybdenum,follow-fluoride,follow-choline,cards-copper,cards-manganese,cards-chromium-molybdenum,cards-fluoride,cards-choline}.json");

export const arr = (v) => (Array.isArray(v) ? v : []);
/** a source or id list that may have been written as one string */
export const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
export const text = (v) => (v == null ? "" : typeof v === "string" || typeof v === "number" ? String(v) : Array.isArray(v) ? v.map(text).filter(Boolean).join(", ") : v.text || v.name || v.what || "");

export function merge(sections) {
  const cards = {}, sources = {}, terms = {}, rows = [];
  const add = (c, section, extra) => {
    if (!c?.id) return;
    cards[c.id] = { ...cards[c.id], ...extra, ...c, section, src: list(c.src) };
  };
  for (const [key, s] of Object.entries(sections)) {
    // follow-*.json keep their sources as a list or their own shape; FollowNutrient reads those itself
    if (s.sources && !Array.isArray(s.sources)) Object.assign(sources, s.sources);
    Object.assign(terms, s.terms || {});
    arr(s.cards).forEach((c) => add(c, key));
    arr(s.products).forEach((p) => add(p.card && typeof p.card === "object" ? p.card : p.title ? p : null, key));
    arr(s.rows).forEach((r) => { if (r?.id) rows.push({ ...r, section: key }); });
  }
  // an enzyme row and its card are one thing: the card also shows the row
  for (const r of rows) {
    const c = cards[r.id];
    cards[r.id] = { ...(c || { id: r.id, title: r.name, section: r.section, src: list(r.src) }), row: r };
  }
  const micro = sections.microbes;
  arr(micro?.microbes).forEach((m) => {
    if (!m?.id) return;
    const own = m.card && typeof m.card === "object" ? m.card : cards[typeof m.card === "string" ? m.card : m.id];
    cards[m.id] = { title: m.name, ...own, id: m.id, section: "microbes", microbe: m, evidence: own?.evidence || m.evidence,
      status: own?.status || m.status, src: list(own?.src || m.src) };
  });
  arr(micro?.fibres).forEach((f) => {
    if (!f?.id) return;
    const id = cards[f.id] && !cards[f.id].fibre ? `fibre-${f.id}` : f.id;
    cards[id] = { id, section: "microbes", title: f.name, fibre: f, status: f.status, src: list(f.src) };
    f.cardId = id;
  });
  arr(sections.animals?.animals).forEach((a) => {
    if (!a?.id) return;
    const id = `animal-${a.id}`;
    cards[id] = { id, section: "animals", title: a.name, line: a.plan, animal: a, status: a.status, src: list(a.src) };
  });
  return { cards, sources, terms, rows };
}

export function useDigestion() {
  const [state, setState] = useState(null);
  useEffect(() => {
    let dead = false;
    const wanted = Object.entries(FILES);
    Promise.allSettled(wanted.map(([, f]) => f())).then((res) => {
      if (dead) return;
      const out = {};
      res.forEach((r, i) => {
        const key = wanted[i][0].replace("./data/", "").replace(".json", "");
        if (r.status === "fulfilled" && r.value) out[key] = r.value.default || r.value;
      });
      setState(out);
    });
    return () => { dead = true; };
  }, []);
  return state;
}
