// The world pantry (docs/plate-builder.md "World foods"): ~5,800 more foods from USDA FNDDS 2021–2023 (dishes as eaten:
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
    cite: isF
      ? { label: `USDA FNDDS ${code}`, url: `https://fdc.nal.usda.gov/food-details/${fdc}/nutrients` }
      : { label: `IFCT 2017 ${code}`, url: data.sources.ifct.url },
    source: isF ? data.sources.fndds.name : data.sources.ifct.name,
  };
};

/** Load (once) and return { foods: [record], byKey: Map }. Records are not registered until used. */
export async function loadWorld() {
  if (cache) return cache;
  if (!loading) {
    loading = import("./world-foods.json").then((m) => {
      const data = m.default || m;
      const foods = data.foods.map(expand(data));
      const rows = foods.map((f) => ({ f, names: [norm(f.name), ...f.aka.map(norm)] }));
      cache = { foods, rows, byKey: new Map(foods.map((f) => [f.k, f])), sources: data.sources };
      return cache;
    });
  }
  return loading;
}
export const worldLoaded = () => !!cache;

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
    if (best) scored.push([best + (f.ml || f.p.length ? 2 : 0), f]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([s, f]) => ({ f, score: s }));
}

/** World foods matching text (registered so they can go on a plate). */
export async function searchWorldOnly(text, limit = 6) {
  const w = await loadWorld();
  const hits = scoreRows(w.rows, text, limit).map((h) => h.f);
  registerFoods(hits);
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
  const need = [...new Set(keys)].filter((k) => k && !food(k) && /^(fndds|ifct):/.test(k));
  if (!need.length) return [];
  const w = await loadWorld();
  const found = need.map((k) => w.byKey.get(k)).filter(Boolean);
  registerFoods(found);
  return found;
}
