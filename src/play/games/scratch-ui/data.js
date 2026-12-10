// From Scratch, UI side: the shared data context, the shelf (inventory) catalogue, and small readers over the engine
// (scratchEngine.js owns every rule and number; this file only decides how things are shown and grouped).
// Numbers still come only from the engine + src/plate/build/foods.json (USDA SR Legacy per 100 g).
import * as E from "../scratchEngine";
import FOODS from "../../../plate/build/foods.json";
import RDA from "../../data/atlas-rda.json";
import SOURCES from "../../data/sources.json";

export { E, RDA };
export const D = E.buildData(FOODS, RDA, SOURCES);
export const LABEL = Object.fromEntries(Object.entries(D.nutrients).map(([k, v]) => [k, v.label]));
export const UNIT = Object.fromEntries(Object.entries(D.nutrients).map(([k, v]) => [k, v.unit]));
export const cropName = (id) => (E.cropName ? E.cropName(id) : id);
// the kitchen's secrets: found by doing, explained by the quote on the outcome. Keys the engine adds later still count;
// an unnamed one shows as its key until it gets a line here.
export const SECRETS = {
  swell: "Dry grains and pulses swell as they cook",
  burger: "A burger is done at its safe minimum",
  "pink-burger": "Why a burger isn't served pink",
  salmon: "Salmon is done when it flakes",
  chicken: "Chicken cooked through",
  ghee: "Ghee is butter with the water cooked off",
  bread: "Yeast makes the loaf rise",
  flat: "Bread without rising",
  yogurt: "Yogurt from scratch",
  curds: "Why yogurt milk is heated first",
  "too-hot": "Too hot for the culture",
  "salt-first": "Salt goes in first",
  "no-salt": "No salt, no brine",
  wash: "Yeast turns sugar into alcohol",
  vinegar: "Alcohol plus air becomes vinegar",
  softserve: "Ice cream that's only banana",
  "on-top": "The fruit on top",
  froyo: "Frozen yogurt from frozen fruit",
  "sun-dry": "The sun dries fruit",
  "sun-veg": "Why vegetables aren't sun-dried",
  dry: "Hot air dries food",
};
export const secretName = (k) => SECRETS[k] || k.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
export const SRC_SHORT = { "fsgov-temps": "FoodSafety.gov", "nchfp-yogurt": "NCHFP", "nchfp-kraut": "NCHFP", "ferment-slides": "UC Davis slides", "bakeinfo-yeast": "BakeInfo", "isu-harvest": "Iowa State Extension", "ifst-gluten": "IFST" };
export const GROUP_BG = { grain: "#ebe1c9", pulse: "#e9c84d", protein: "#dc7a2e", dairy: "#fbf7ee", veg: "#b9c77b", fruit: "#e3a33b", nut: "#d8b57c", fat: "#f2dc8c", extra: "#f4eddd", element: "#bcd9e8", garden: "#cfe0b0", tool: "#d9d4ea" };
export const GROUP_FLAT = { grain: "#e6e0d0", pulse: "#d9cfa8", protein: "#d8bfa8", dairy: "#ecebe4", veg: "#c9cfb2", fruit: "#e2cfa9", nut: "#d6c6aa", fat: "#e5dcbc", extra: "#e8e4da", element: "#d3dde2", garden: "#d4dac6", tool: "#dcdbe2" };
export const r1 = (x) => (x >= 100 ? Math.round(x) : Math.round(x * 10) / 10);
// a short "who said it" from the fetched source's label ("…, Penn State Extension (…)" -> "Penn State Extension")
const srcName = (id) => {
  if (SRC_SHORT[id]) return SRC_SHORT[id];
  const parts = String(D.src?.[id]?.label || "").split(/,\s*/).map((p) => p.replace(/\s*\(.*$/, "").trim()).filter(Boolean);
  return parts.find((p) => /Extension|University|Board|Administration|Farmers|Service|Center|Institute|Agency/.test(p)) || parts[0] || id;
};
export const quoteOf = (q) => (q && D.quote(q[0], q[1]) ? `${srcName(q[0])}: “${D.quote(q[0], q[1])}”` : "");

// ---------------------------------------------------------------- tools and stations
export const TOOL = E.TOOL;
export const toolName = (id) => (TOOL[id]?.name || id).replace(/\s*\(.*\)$/, "");
// the yard shows the beds; every other station is a drop target in the kitchen (the farm's extra tools go in the yard)
export const STATIONS = E.STATIONS || [{ id: "kitchen", name: "Kitchen", tools: E.TOOLS.map((t) => t.id) }];
export const STN = Object.fromEntries(STATIONS.map((x) => [x.id, x]));
export const stationOf = (tool) => STATIONS.find((x) => x.tools.includes(tool))?.id || null;
export const BOARD = "worktop";   // the open worktop where two things combine (not the engine's "counter" station)

// ---------------------------------------------------------------- the catalogue
export const CATS = [["all", "All"], ["elements", "Elements"], ["garden", "Garden"], ["ingredients", "Ingredients"], ["made", "Made"], ["dishes", "Dishes"], ["tools", "Tools"]];
const ELEMENTS = new Set(E.ELEMENTS || []);
const MARKET = new Set(E.MARKET || []);
const SRC_IDS = new Set((E.SOURCES || []).map((x) => x.id));
const RAW = new Set([...E.MARKET, ...E.SOURCES.map((x) => x.gives), ...E.CROPS.map((c) => c.gives)]);
/** never runs out: elements, the market (seed packets too), tools and farm sources */
export const isInf = (id) => ELEMENTS.has(id) || MARKET.has(id) || !!TOOL[id] || SRC_IDS.has(id);
export const isTool = (id) => !!TOOL[id];
export const isFood = (id) => !!id && (id.startsWith("d:") || id.startsWith("dish:") || (!id.includes(":") && !!D.food(id) && id !== "water"));

/** Everything the shelf or a command can name about one item. */
export function info(id, dishes = {}) {
  if (!id) return { id, name: "", e: "", cat: "made", g: "extra" };
  if (id.startsWith("d:")) { const d = dishes[id]; return { id, name: d?.name || "A dish", e: d?.e || "🍽️", cat: "dishes", g: "extra", parts: d?.parts || [] }; }
  const it = D.item(id);
  if (!it) return { id, name: id.replace(/^[a-z]+:/, "").replace(/-/g, " "), e: "❔", cat: "made", g: "extra" };
  const kind = it.kind;
  const cat = kind === "element" ? "elements" : kind === "tool" ? "tools" : kind === "source" ? "garden" : kind === "dish" ? "dishes"
    : id.startsWith("seed:") || id === "x:compost" ? "garden" : kind === "intermediate" ? "made" : RAW.has(id) ? "ingredients" : "made";
  const g = kind === "element" ? "element" : kind === "tool" ? "tool" : cat === "garden" ? "garden" : it.g || "extra";
  const aka = D.itemMap?.get(id)?.aka || [];
  return { id, name: kind === "tool" ? toolName(id) : it.name, e: it.e, cat, g, inf: isInf(id), rec: it.rec, why: it.why, parts: it.parts, crop: it.crop, aka, kind };
}
export const nameOf = (id, dishes) => info(id, dishes).name;
export const shortName = (id, dishes) => nameOf(id, dishes).split(",")[0];

/** What sits on the shelf right now: what you made or collected first, then the endless supplies. */
export function inventory(pantry, dishes, owned) {
  const have = Object.keys(pantry).filter((id) => pantry[id] > 0 && !isInf(id)).map((id) => ({ ...info(id, dishes), n: pantry[id] }));
  have.sort((a, b) => a.name.localeCompare(b.name));
  const tools = Object.keys(owned || {}).filter((id) => owned[id] && TOOL[id] && TOOL[id].id !== "bed");
  const endless = [...E.ELEMENTS, ...[...MARKET].filter((k) => !k.startsWith("seed:")), ...[...MARKET].filter((k) => k.startsWith("seed:")), ...tools]
    .filter((id, i, a) => D.item(id) && a.indexOf(id) === i).map((id) => ({ ...info(id, dishes), n: Infinity }));
  return [...have, ...endless];
}

/** ctx for parseCommand (the engine builds it; the worktop is added so "put it on the table" lands there) */
export function commandCtx(s) {
  const have = [...Object.keys(s.pantry).filter((k) => s.pantry[k] > 0), ...E.ELEMENTS, ...E.MARKET];
  const ctx = E.voiceContext ? E.voiceContext(D, { have, last: s.lastCmd || null }) : { items: D.items || [], tools: E.TOOLS.map((t) => ({ id: t.id, name: t.name, aka: t.aka || [] })) };
  return { ...ctx, tools: [...ctx.tools, { id: BOARD, name: "Worktop", aka: ["worktop", "table", "board", "workspace", "work space", "bench", "mixing table"] }] };
}
/** a key or name from a command -> an item id; "@result" = what the last combine made */
export function findItem(word, s) {
  if (!word) return null;
  if (word === "@result") return s.last?.gained?.[0] || null;
  if (D.item(word) || s.pantry[word] > 0) return word;
  const w = String(word).toLowerCase().trim();
  const all = inventory(s.pantry, s.dishes, s.owned);
  const hit = all.find((x) => x.name.toLowerCase() === w) || all.find((x) => (x.aka || []).includes(w)) || all.find((x) => x.name.toLowerCase().split(",")[0] === w)
    || all.find((x) => x.name.toLowerCase().includes(w));
  if (hit) return hit.id;
  const found = E.searchItems ? E.searchItems(D, w, { limit: 1 })[0] : null;
  return found ? found.key : null;
}
/** a tool or station word -> { tool } | { station } | { board: true } | null */
export function findPlace(word) {
  if (!word) return null;
  const w = String(word).toLowerCase().trim();
  if (w === BOARD || /^(table|board|workspace|work space|worktop|bench)$/.test(w)) return { board: true };
  if (TOOL[w]) return { tool: w };
  if (STN[w]) return { station: w };
  const t = E.TOOLS.find((x) => x.name.toLowerCase() === w || (x.aka || []).includes(w));
  if (t) return { tool: t.id };
  const st = STATIONS.find((x) => x.name.toLowerCase() === w);
  return st ? { station: st.id } : null;
}
export function findCrop(word) {
  if (!word) return null;
  const w = String(word).toLowerCase().replace(/^seed:/, "").replace(/ seeds?$/, "").trim();
  const c = E.CROPS.find((x) => x.id === w || cropName(x.id).toLowerCase() === w || x.gives === w) || E.CROPS.find((x) => cropName(x.id).toLowerCase().includes(w));
  return c ? c.id : null;
}

// ---------------------------------------------------------------- combining two things on the worktop
/** a + b -> outcome { make: [[key, 1]], label, q?, secret?, uses } | { no: true, label, q? } | null */
export function combine(a, b) {
  if (typeof E.combineTwo !== "function") return null;
  const r = E.combineTwo(D, a, b);
  if (r && r.key) return { make: [[r.key, 1]], label: r.why || info(r.key).name, q: r.source ? [r.source.id, r.source.key] : null, secret: r.secret || null, uses: r.uses || [a, b] };
  const w = E.whyNot ? E.whyNot(D, a, b) : null;
  return w ? { no: true, label: w.why, q: w.source ? [w.source.id, w.source.key] : null } : null;
}

// ---------------------------------------------------------------- reading a station
const kindOf = { under: "raw", done: "good", over: "bad", fail: "bad" };
/** the timing window: segments of a bar, the marker, and progress 0..1 to the first good outcome. el = game minutes so far */
export function windowOf(r, el, heat = "med") {
  if (!r || r.now || r.mix) return null;
  let segs;
  try { segs = E.windows(D, r, heat); } catch { return null; }
  if (!segs?.length) return null;
  const lastFrom = segs[segs.length - 1].from;
  const finite = segs.map((x) => x.to).filter(Number.isFinite);
  const end = Math.max(lastFrom * 1.3, lastFrom + 10, ...finite.map((t) => t * 1.05), 10);
  const bars = segs.map((x) => ({ from: x.from, to: Math.min(Number.isFinite(x.to) ? x.to : end, end), kind: kindOf[x.w] || "raw", label: x.label }));
  const good = bars.find((x) => x.kind === "good");
  return { el, end, segs: bars, mark: Math.min(1, el / end), progress: good ? (good.from > 0 ? Math.min(1, el / good.from) : 1) : Math.min(1, el / end) };
}
export function phaseOf(look) {
  if (!look) return "idle";
  const fail = (look.make || []).some(([id]) => id === "x:spoiled" || id === "x:curds");
  if (look.w === "under" || look.back || look.under) return "working";
  if (look.w === "over" || look.w === "fail" || look.burnt || (look.make || []).some(([id]) => id === "x:burnt" || id === "x:scorched" || id === "x:dry-kernels")) return fail ? "spoiled" : "burnt";
  if (fail) return "spoiled";
  return "done";
}
/** would more ingredients turn this into a bigger recipe? (then a station waits for more instead of starting) */
export function couldGrow(tool, ids, hit) {
  const t = TOOL[tool]?.as || tool;
  return D.recipes.some((r) => r.tool === t && r !== hit?.r && r.needs.length > (hit?.r?.needs?.length || 0) && ids.every((i) => r.needs.includes(i) || (r.opt || []).includes(i)));
}
/** does any recipe on this tool use this item at all? */
export const toolTakes = (tool, id) => { const t = TOOL[tool]?.as || tool; return D.recipes.some((r) => r.tool === t && (r.needs.includes(id) || (r.opt || []).includes(id))) || (tool === "bowl" && isFood(id)); };
const isBad = (o) => !!o && (o.burnt || (o.make || []).some(([id]) => ["x:burnt", "x:spoiled", "x:scorched", "x:curds", "x:dry-kernels"].includes(id)));
/** the item a matched recipe makes when it goes right (for "would this be new?") */
export function goodId(r) {
  if (!r) return null;
  if (r.temp) return r.temp.make;
  if (r.now) return r.now.make?.[0]?.[0] || null;
  const g = r.stages?.find(([, o]) => !o.back && !isBad(o));
  return g?.[1].make?.[0]?.[0] || null;
}
/** the name of what a matched recipe makes when it goes right */
export function goodName(r) {
  if (!r) return "";
  if (r.mix) return "a new dish";
  if (r.now) return r.now.label || r.now.dish?.name || "";
  if (r.temp) return r.temp.doneName;
  const g = r.stages?.find(([, o]) => !o.back && !isBad(o));
  return g ? g[1].label : r.stages?.[r.stages.length - 1]?.[1]?.label || "";
}
/** which of a station's tools an item dropped on the station should go into */
export function chooseTool(stationId, id, s) {
  const st = STN[stationId];
  if (!st) return TOOL[stationId] ? stationId : null;
  const tools = st.tools.filter((t) => s.owned[t] && t !== "bed");
  if (!tools.length) return null;
  const free = tools.filter((t) => !s.st[t]?.run);
  const withIt = (t) => ({ ...(s.st[t]?.contents || {}), [id]: (s.st[t]?.contents?.[id] || 0) + 1 });
  const has = (t) => Object.values(s.st[t]?.contents || {}).some((n) => n > 0);
  return free.find((t) => has(t) && E.findRecipe(D, t, withIt(t)))
    || free.find((t) => has(t) && toolTakes(t, id))
    || free.find((t) => !has(t) && E.findRecipe(D, t, { [id]: 1 }))
    || free.find((t) => !has(t) && toolTakes(t, id))
    || (E.pickTool && free.includes(E.pickTool(D, stationId, { [id]: 1 })) ? E.pickTool(D, stationId, { [id]: 1 }) : null)
    || free.find((t) => !has(t)) || tools[0];
}
