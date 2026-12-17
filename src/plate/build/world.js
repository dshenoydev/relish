// The world pantry (docs/plate-builder.md "World foods"). more-foods.json (scripts/plate/build-more-foods.mjs) adds USDA SR
// Legacy ("sr:"), dishes summed from weighed ingredients ("rel:"), everyday names, diet marks and cuisine shelves.
// world-foods.json: ~5,800 foods from USDA FNDDS 2021–2023 (dishes as eaten:
// biryani, dal, idli, pho, pad thai, sushi, tamales…, with USDA portion weights) and IFCT 2017 (Indian foods with local
// names). world-foods.json is ~1.4 MB, so it is a separate chunk loaded only when a search misses the core list or a
// saved/shared plate uses a world food. Matches are registered with lib.registerFoods, so every total works unchanged.
//   const hits = await searchWorld("pad thai", 6);      // core foods first, then world matches (registered)
//   await ensureFoods(["fndds:58137230", "ifct:L003"]); // before rendering a saved plate
import { food, registerFoods, search as searchCore } from "./lib.js";

let cache = null;
let loading = null;

const expand = (data) => (row) => {
  const [k, name, e, g, hep, nArr, ml, p, aka, mlFrom, fdc] = row;
  const n = Object.fromEntries(data.keys.map((key, i) => [key, nArr[i]]));
  const isF = k.startsWith("fndds:");
  const code = k.slice(k.indexOf(":") + 1);
  return {
    k, name, e, g, hep, n, ml: ml || null, mlFrom: mlFrom || null, p: p || [],
    aka: aka ? aka.split("|") : [],
    cite: k.startsWith("sr:") ? { label: `USDA SR Legacy ${code}`, url: `https://fdc.nal.usda.gov/food-details/${fdc}/nutrients` } : k.startsWith("rel:") ? { label: "Relish estimate: a usual recipe, each ingredient's numbers from USDA or IFCT", url: null } : isF
      ? { label: `USDA FNDDS ${code}`, url: `https://fdc.nal.usda.gov/food-details/${fdc}/nutrients` }
      : { label: `IFCT 2017 ${code}`, url: data.sources.ifct.url },
    source: k.startsWith("sr:") ? data.sources.sr.name : k.startsWith("rel:") ? "Relish estimate from weighed ingredients" : isF ? data.sources.fndds.name : data.sources.ifct.name,
  };
};

/** Load (once) and return { foods: [record], byKey: Map }. Records are not registered until used. */
export async function loadWorld() {
  if (cache) return cache;
  if (!loading) {
    loading = Promise.all([import("./world-foods.json"), import("./more-foods.json")]).then(([m, x]) => {
      const data = m.default || m, extra = x.default || x;
      const foods = [...data.foods.map(expand(data)), ...extra.foods.map(expand(extra))];
      const byKey = new Map(foods.map((f) => [f.k, f]));
      for (const [k, names] of Object.entries(extra.alias)) byKey.get(k)?.aka.push(...names.split("|"));
      // our own dishes carry their ingredients, so they can be split on the plate like any other dish
      for (const [k, ing] of Object.entries(extra.ing)) byKey.get(k).dish = { serves: 1, estimated: false, partial: [], combo: null, ingredients: ing.map(([ik, g]) => ({ k: ik, q: g, unit: "g", grams: g })) };
      const diet = new Map();
      for (const d of ["l", "v"]) for (const k of extra.diet[d].split(" ")) diet.set(k, d);
      const rows = foods.map((f) => ({ f, names: [norm(f.name), ...f.aka.map(norm)] }));
      cache = { foods, rows, byKey, diet, shelves: new Map(extra.shelves.map((s) => [s.id, s.foods])), sources: { ...data.sources, ...extra.sources } };
      return cache;
    }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}
export const worldLoaded = () => !!cache;
/** Register foods, and the ingredients of our own dishes with them. */
function register(list) {
  const parts = list.flatMap((f) => (f.dish ? f.dish.ingredients.map((x) => x.k) : [])).filter((k) => !food(k)).map((k) => cache.byKey.get(k)).filter(Boolean);
  registerFoods([...parts, ...list]);
}

/** One page of the pantry: { list: [{ f, d }], total }. With q the shelf is ignored. diet "l" also includes vegan foods. */
export async function browsePantry({ shelf = "", diet = "", q = "", limit = 24 } = {}) {
  const w = await loadWorld();
  let all;
  if (q.trim().length > 1) {
    const core = searchCore(q, 60).filter((f) => !f.k.includes(":"));
    all = [...core, ...scoreRows(w.rows, q, 600).map((h) => h.f)];
  } else all = (w.shelves.get(shelf) || []).map((k) => w.byKey.get(k) || food(k)).filter(Boolean);
  all = all.filter((f) => !diet || w.diet.get(f.k) === "v" || (diet === "l" && w.diet.get(f.k) === "l"));
  const page = all.slice(0, limit);
  register(page.filter((f) => f.k.includes(":")));
  return { list: page.map((f) => ({ f, d: w.diet.get(f.k) || "" })), total: all.length };
}

// ---------- search (same scoring idea as lib.search: exact > starts with > every word > contains)
const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9% ]+/g, " ").replace(/\s+/g, " ").trim();
const singular = (w) => w.replace(/ies$/, "y").replace(/(oes|ches|shes)$/, (m) => m.slice(0, -2)).replace(/([^s])s$/, "$1");

function scoreRows(rows, text, limit) {
  const q = norm(text);
  if (!q) return [];
  const qs = q.split(" ").map(singular), qj = qs.join(" ");
  const scored = [];
  for (const { f, names } of rows) {
    let best = 0;
    for (const n of names) {
      const ns = n.split(" ").map(singular).join(" ");
      if (n === q || ns === qj) best = Math.max(best, 100 - n.length / 100);
      else if (n.startsWith(q) || ns.startsWith(qj)) best = Math.max(best, 80 - n.length / 10);
      else if (qs.every((w) => ns.split(" ").some((x) => x.startsWith(w)))) best = Math.max(best, 60 - n.length / 10);
      else if (q.length > 3 && ns.includes(qj)) best = Math.max(best, 40);
    }
    // prefer foods with household measures (they can be measured in cups/pieces) and shorter names
    // and our own dishes over a table's near-miss; the older SR table gives way to the survey table on a tie
    if (best) scored.push([best + (f.ml || f.p.length ? 2 : 0) + (f.k.startsWith("rel:") ? 3 : f.k.startsWith("sr:") ? -3 : 0), f]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([s, f]) => ({ f, score: s }));
}

/** World foods matching text (registered so they can go on a plate). */
export async function searchWorldOnly(text, limit = 6) {
  const w = await loadWorld();
  const hits = scoreRows(w.rows, text, limit).map((h) => h.f);
  register(hits);
  return hits;
}

/** Core foods first, then world matches; core results are returned as-is (already registered). */
export async function searchWorld(text, limit = 6) {
  const core = searchCore(text, limit).filter((f) => !f.k.includes(":"));
  if (core.length >= limit) return core;
  const world = await searchWorldOnly(text, limit);
  const seen = new Set(core.map((f) => f.k));
  return [...core, ...world.filter((f) => !seen.has(f.k))].slice(0, limit);
}

/** The best single world match for a name, with its score (used by the recipe parser for unmatched lines). */
export async function bestWorld(text) {
  const w = await loadWorld();
  const [hit] = scoreRows(w.rows, text, 1);
  return hit || null;
}

/** Make sure these food keys exist in the registry (world foods load on demand; dish:… keys come from dish.js). */
export async function ensureFoods(keys) {
  const need = [...new Set(keys)].filter((k) => k && !food(k) && /^(fndds|ifct|sr|rel):/.test(k));
  if (!need.length) return [];
  const w = await loadWorld();
  const found = need.map((k) => w.byKey.get(k)).filter(Boolean);
  register(found);
  return found;
}
