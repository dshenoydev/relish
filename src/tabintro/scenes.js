// Which intro belongs to which address. Tab pages take their scene from intros.json (built by
// scripts/tabintro/build.mjs). Pages one level down (one nutrient, one article, one food, one route) build theirs here,
// from that item's own data, loaded only when needed. `key` is what "seen before" is remembered by: one per kind of
// page, so the full intro plays the first time you open ANY nutrient, and the short one after that.
import data from "./intros.json";

const S = data.scenes;
const one = (v) => (v && typeof v === "object" ? v.real || v.cozy || "" : v || "");
const first = (text) => { const s = one(text); const m = s.match(/^.*?[.!?](?=\s|$)/); return (m ? m[0] : s).trim(); };
const short = (s, n = 26) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

const DETAIL = [
  [/^\/nutrients\/([\w-]+)$/, "/nutrients/:id", async (id) => {
    const { loadNutrient } = await import("../nutrients/lib.js");
    const m = await loadNutrient(id); const d = m?.default || m; if (!d) return null;
    const foods = (d.foods || []).slice(0, 8), adult = d.need?.rows?.find((r) => r.key === "adult") || d.need?.rows?.[0];
    return {
      title: d.name, kicker: d.statusLabel || "Nutrient", choreo: "orbit",
      facts: [first(d.lede), adult ? `${adult.label}: ${adult.text}.` : null, foods.length ? `${foods.length} foods that carry it, with amounts.` : null, "Every line has its source underneath."].filter(Boolean),
      short: d.statusLabel || d.name, groups: [],
      actors: foods.map((f, i) => ({ t: short(one(f.food).split(",")[0]), n: one(f.food), g: i })),
    };
  }],
  [/^\/articles\/([\w-]+)$/, "/articles/:slug", async (slug) => {
    const cat = (await import("../articles/catalog-lite.json")).default; const list = Array.isArray(cat) ? cat : cat.articles;
    const a = list.find((x) => x.slug === slug); if (!a) return null;
    return {
      title: a.title, kicker: `${a.minutes || 3} minute read`, choreo: "fan",
      facts: [first(a.dek), "Four parts: the point, the proof, why it works, then a plan.", "Sources are at the bottom of every article."],
      short: `${a.minutes || 3} minute read`, groups: [],
      actors: [["1", "The point"], ["2", "The proof"], ["3", "Why it works"], ["4", "The plan"]].map(([t, n], g) => ({ t, n, g })),
    };
  }],
  [/^\/foods\/([\w-]+)$/, "/foods/:id", async (id) => {
    const { getFood } = await import("../foods/lib.js"); const f = getFood(id); if (!f) return null;
    const parts = f.parts || [];
    return {
      title: one(f.name), kicker: "Cut open", choreo: "orbit",
      facts: [first(f.lede), `${parts.length} parts to tap: ${parts.slice(0, 4).map((p) => one(p.name).toLowerCase()).join(", ")}.`, "Numbers are USDA records; where a part was never measured, the page says so."],
      short: `${parts.length} parts`, groups: [],
      actors: parts.map((p, i) => ({ t: one(p.name), n: one(p.say), g: i })),
    };
  }],
  [/^\/certified\/track\/([\w-]+)$/, "/certified/track/:id", async (id) => {
    const [{ trackById }, { routeById }] = await Promise.all([import("../certified/tracks.js"), import("../certified/routes.js")]);
    const tr = trackById(id); if (!tr) return null;
    const routes = tr.routes.map(routeById).filter(Boolean);
    return {
      title: tr.name, kicker: "Get certified", choreo: "path",
      facts: [tr.line, tr.degree, `${routes.length} ${routes.length === 1 ? "route" : "routes"} on this track.`],
      short: `${routes.length} ${routes.length === 1 ? "route" : "routes"}`, groups: [],
      actors: routes.map((r) => ({ t: r.country.toUpperCase(), n: r.short || r.name, g: 0 })),
    };
  }],
  [/^\/certified\/([\w-]+)$/, "/certified/:route", async (id) => {
    const { routeById } = await import("../certified/routes.js"); const r = routeById(id); if (!r) return null;
    const steps = r.steps || [], here = steps.reduce((s, x) => s + (x.min || 0), 0);
    return {
      title: r.short || r.name, kicker: "Step by step", choreo: "path",
      facts: [`${steps.length} steps, in order.`, here ? `About ${here} minutes of it you can do on this page. The rest takes real time, and each step says how long.` : null, "Tick as you go. Your ticks stay in this browser."].filter(Boolean),
      short: `${steps.length} steps`, groups: [],
      actors: steps.map((s, i) => ({ t: String(i + 1), n: s.t, g: 0 })),
    };
  }],
];
const ALIAS = [[/^\/for\/[\w-]+$/, "/for"]];

/** { key, scene } or { key, load } for an address; null when the page has no intro (home, account, games in play). */
export function sceneFor(pathname) {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (S[p]) return { key: p, scene: S[p] };
  for (const [re, key] of ALIAS) if (re.test(p)) return { key, scene: S[key] };
  for (const [re, key, load] of DETAIL) { const m = p.match(re); if (m) return { key, load: () => load(m[1]) }; }
  return null;
}
export const KEYS = [...Object.keys(S), ...DETAIL.map((d) => d[1])];
