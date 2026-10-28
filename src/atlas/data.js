// Merges every JSON file the research queens write into src/atlas/data/ into one model.
// Files are matched by prefix, so new queens can add nutrients-*.json, species-*.json, geo-*.json,
// body-*.json, frontier-*.json without touching this file.

const files = import.meta.glob("./data/*.json", { eager: true, import: "default" });

const pick = (prefix) =>
  Object.entries(files)
    .filter(([p]) => p.split("/").pop().startsWith(prefix))
    .map(([, v]) => v);

/** A value is "present" only if it would render as something. Empty strings/arrays/objects are absent. */
export function has(v) {
  if (v == null) return false;
  if (typeof v === "string") return v.trim().length > 0 && !/^(tbd|n\/a|unknown)$/i.test(v.trim());
  if (Array.isArray(v)) return v.some(has);
  if (typeof v === "object") return Object.values(v).some(has);
  return true;
}

function refIndex(list) {
  const m = new Map();
  for (const r of list || []) if (r && r.id && r.url) m.set(r.id, r);
  return m;
}

// ---------- nutrients ----------
const CLASS_ORDER = ["vitamin", "mineral", "trace-element", "fatty-acid", "amino-acid", "other-essential", "conditional", "bioactive"];
export const CLASS_LABEL = {
  vitamin: "Vitamins",
  mineral: "Major minerals",
  "trace-element": "Trace elements",
  "fatty-acid": "Fatty acids",
  "amino-acid": "Amino acids",
  "other-essential": "Other essentials",
  conditional: "Conditionally essential",
  bioactive: "Beneficial compounds",
};
export const STATUS_LABEL = {
  essential: "Essential",
  "conditionally-essential": "Conditionally essential",
  beneficial: "Beneficial, not essential",
  candidate: "Candidate",
  "not-essential": "Not essential",
};

const nutrientList = [];
const seen = new Set();
for (const arr of pick("nutrients-")) {
  for (const n of Array.isArray(arr) ? arr : []) {
    if (!n || !n.id || seen.has(n.id)) continue;
    seen.add(n.id);
    nutrientList.push({ ...n, _refs: refIndex(n.refs) });
  }
}
nutrientList.sort(
  (a, b) => CLASS_ORDER.indexOf(a.class) - CLASS_ORDER.indexOf(b.class) || a.name.localeCompare(b.name)
);
export const nutrients = nutrientList;
export const nutrientById = new Map(nutrients.map((n) => [n.id, n]));
export const nutrientClasses = CLASS_ORDER.filter((c) => nutrients.some((n) => n.class === c));

export function nutrientName(id) {
  return nutrientById.get(id)?.name || id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// ---------- species ----------
const speciesMap = new Map();
for (const arr of pick("species-")) {
  for (const s of Array.isArray(arr) ? arr : arr?.species || []) {
    if (!s || !s.id) continue;
    const prev = speciesMap.get(s.id);
    // keep the richer record; merge nutrient lists
    if (!prev) speciesMap.set(s.id, { ...s, _refs: refIndex(s.refs) });
    else {
      const nutrientsU = [...new Set([...(prev.nutrients || []), ...(s.nutrients || [])])];
      const refs = [...(prev.refs || []), ...(s.refs || [])];
      // The first file wins the text (species-core.json sorts first and was verified as the canonical
      // record); later files only add nutrients and refs.
      speciesMap.set(s.id, { ...prev, nutrients: nutrientsU, refs, _refs: refIndex(refs) });
    }
  }
}
export const species = [...speciesMap.values()].filter((s) => typeof s.lat === "number" && typeof s.lon === "number");
export const speciesById = speciesMap;
export const KINGDOMS = ["animal", "plant", "fungus", "alga", "bacterium", "archaeon", "protist"];

// ---------- geo ----------
const geoFiles = pick("geo-");
const geoRefs = refIndex(geoFiles.flatMap((g) => g.refs || []));
const cat = (k) => geoFiles.flatMap((g) => (Array.isArray(g[k]) ? g[k] : []));
export const zones = cat("zones").filter((z) => typeof z.lat === "number");
export const seasons = cat("seasons");
export const civilizations = cat("civilizations").filter((c) => typeof c.lat === "number");
export const ancestry = cat("ancestry");
export const hiddenHunger = cat("hiddenHunger");
export const indiaStates = geoFiles.map((g) => g.indiaStates).find((x) => x && Array.isArray(x.indicators)) || null;

// ---------- body ----------
const bodyFiles = pick("body-");
const bodyRefs = refIndex(bodyFiles.flatMap((b) => b.refs || []));
const bcat = (k) => bodyFiles.flatMap((b) => (Array.isArray(b[k]) ? b[k] : []));
export const bodySites = bcat("sites");
export const archetypes = bcat("archetypes");
export const journey = bcat("journey").sort((a, b) => (a.step || 0) - (b.step || 0));
export const labels = {
  rows: bodyFiles.flatMap((b) => b.labels?.rows || []),
  accuracy: bodyFiles.flatMap((b) => b.labels?.accuracy || []),
  shelfLoss: bodyFiles.flatMap((b) => b.labels?.shelfLoss || []),
};

// ---------- frontier + thought experiments ----------
const frontierFiles = [...pick("frontier-"), ...pick("experiments-")];
const frontierRefs = refIndex(frontierFiles.flatMap((f) => f.refs || []));
export const nextProtein = frontierFiles.flatMap((f) => f.nextProtein || []);
export const thoughtExperiments = [...bcat("thoughtExperiments"), ...frontierFiles.flatMap((f) => f.thoughtExperiments || [])];

// ---------- psychology of eating ----------
const behaviorFiles = pick("behavior-");
const behaviorRefs = refIndex(behaviorFiles.flatMap((b) => b.refs || []));
export const behavior = behaviorFiles.flatMap((b) => b.behavior || []);

// ---------- part 2: cascades, pathways, cells, questions, cases ----------
const cascadeFiles = pick("cascades-");
const pathwayFiles = pick("pathways");
const cellFiles = pick("cells");
const questionFiles = pick("questions");
const caseFiles = pick("cases");
const part2Refs = refIndex([...cascadeFiles, ...pathwayFiles, ...cellFiles, ...questionFiles, ...caseFiles].flatMap((f) => [
  ...(f.refs || []),
  ...(f.rotation?.refs && typeof f.rotation.refs[0] === "object" ? f.rotation.refs : []),
]));
export const cascadeByNutrient = new Map(cascadeFiles.flatMap((f) => f.cascades || []).filter((c) => c.nutrient).map((c) => [c.nutrient, c]));
export const pathways = pathwayFiles.flatMap((f) => f.pathways || []);
export const pathwayById = new Map(pathways.map((p) => [p.id, p]));
export const cells = cellFiles.flatMap((f) => f.cells || []);
export const cellById = new Map(cells.map((c) => [c.id, c]));
export const questions = questionFiles.flatMap((f) => f.questions || []);
export const rotation = questionFiles.map((f) => f.rotation).find((r) => r && Array.isArray(r.weeks)) || null;
export const cases = caseFiles.flatMap((f) => f.cases || []);
// ---------- part 3: plan builder ----------
export const planner = pick("planner")[0] || null;
/** Relish is whole-food only: creator treats built on protein powder are shown, labelled, but not planned. */
const POWDER = /whey|protein powder|casein|isolate|pea protein/i;
export const usesPowder = (s) => (s.ingredients || []).some((i) => POWDER.test(`${i.as || ""} ${(pick("foods")[0]?.foods || {})[i.food]?.name || ""}`));
export const recipes = [
  ...pick("recipes-").flatMap((f) => f.recipes || []),
  // creator treats from short-form video: stored per batch, converted to per serving
  ...((files["./data/shorts.json"] || {}).shorts || []).filter((x) => x.id && Array.isArray(x.ingredients) && !usesPowder(x)).map((x) => ({
    ...x, isShort: true, slot: x.slot || "addon", name: x.title, prepMinutes: x.prepMinutes || 25,
    ingredients: x.ingredients.map((g) => ({ ...g, grams: (Number(g.grams) || 0) / Math.max(1, Number(x.servings) || 1) })),
  })),
];
export const foodTable = (pick("foods")[0] || {}).foods || {};
const plannerRefs = refIndex([...pick("planner"), ...pick("recipes-")].flatMap((f) => f.refs || []));
for (const [k, v] of plannerRefs) part2Refs.set(k, v);

// ---------- part 4: practice ----------
const p4 = (name) => pick(name)[0] || null;
export const regionsData = p4("regions");
// exact file names here: "minimum-solved.json" would also match a "minimum" prefix
export const minimumData = files["./data/minimum.json"] || null;
export const minimumSolved = files["./data/minimum-solved.json"] || null;
export const timingData = p4("timing");
export const tableData = p4("table");
export const treatsData = p4("treats");
export const modelsData = p4("models");
export const costData = p4("cost");
for (const f of [regionsData, minimumData, timingData, tableData, treatsData, modelsData, costData]) {
  for (const r of f?.refs || []) if (r && r.id && r.url) part2Refs.set(r.id, r);
}

// ---------- part 5: the kitchen plan ----------
export const annotations = (files["./data/annotations.json"] || {}).recipes || {};
export const kitchenData = files["./data/kitchen.json"] || null;
export const groceriesData = files["./data/groceries.json"] || null;
export const householdData = files["./data/household.json"] || null;
export const triageData = files["./data/triage.json"] || null;
export const shortsData = files["./data/shorts.json"] || null;
// part 6: myths, appetite and schedules
export const mythsData = files["./data/myths.json"] || null;
export const appetiteData = files["./data/hunger.json"] || null;
for (const f of [kitchenData, groceriesData, householdData, triageData, shortsData, mythsData, appetiteData]) {
  for (const r of f?.refs || []) if (r && r.id && r.url) part2Refs.set(r.id, r);
}
/** USD price per gram, merged from cost.json and groceries.json (first sourced price wins). */
export const pricePerGram = (() => {
  const m = new Map();
  for (const f of [files["./data/cost.json"], files["./data/groceries.json"]]) {
    for (const p of f?.prices || []) if (p.currency === "USD" && p.pricePer100g > 0 && !m.has(p.food)) m.set(p.food, p.pricePer100g / 100);
  }
  return m;
})();

export function pathwayName(id) { return pathwayById.get(id)?.name || id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }
export function cellName(id) { return cellById.get(id)?.name || id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

// ---------- credibility ----------
export const TIERS = {
  1: "Authoritative body",
  2: "Systematic evidence",
  3: "Primary study",
  4: "Dataset",
  5: "Background",
};
const TYPE_TIER = { guideline: 1, "fact-sheet": 1, "meta-analysis": 2, review: 2, rct: 3, cohort: 3, "case-report": 3, model: 3, survey: 3, mechanism: 3, database: 4, book: 5, encyclopedia: 5, news: 5 };
export function tierOf(ref) { return TYPE_TIER[ref?.type] || 5; }

// ---------- images (built by scripts/atlas/fetch-images.mjs) ----------
const imgFile = files["./data/images.json"] || {};
export function imageFor(wiki) {
  if (!wiki) return null;
  const i = imgFile[wiki];
  return i && i.thumb ? i : null;
}

// ---------- world bank ----------
export const worldbank = files["./data/worldbank.json"] || { layers: [] };

// ---------- ref resolution ----------
const globalRefs = new Map([...geoRefs, ...bodyRefs, ...frontierRefs, ...behaviorRefs, ...part2Refs]);
/** Resolve ref ids against a local index first, then the shared geo/body/frontier indexes. */
export function resolveRefs(ids, local) {
  if (!Array.isArray(ids)) return [];
  const out = [];
  for (const id of ids) {
    const r = (local && local.get(id)) || globalRefs.get(id);
    if (r && !out.includes(r)) out.push(r);
  }
  return out;
}

/** Every unique source in the atlas (by URL), for the credibility summary. */
export const allRefs = (() => {
  const m = new Map();
  const add = (r) => r && r.url && !m.has(r.url) && m.set(r.url, r);
  nutrients.forEach((n) => (n.refs || []).forEach(add));
  species.forEach((s) => (s.refs || []).forEach(add));
  [...globalRefs.values()].forEach(add);
  return [...m.values()];
})();

export const counts = {
  nutrients: nutrients.length,
  species: species.length,
  zones: zones.length,
  civilizations: civilizations.length,
  refs: new Set([
    ...nutrients.flatMap((n) => (n.refs || []).map((r) => r.url)),
    ...species.flatMap((s) => (s.refs || []).map((r) => r.url)),
    ...[...globalRefs.values()].map((r) => r.url),
  ]).size,
};
