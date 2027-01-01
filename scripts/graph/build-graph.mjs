#!/usr/bin/env node
// Builds src/graph/graph.json for the /graph page (the knowledge-graph view; ask C071).
// Reads ONLY data the site already ships and writes no new claims: every edge names the existing field it came from.
//   nodes  { id, type: nutrient|food|condition|article, label, path, out? }
//   edges  { a, b, kind, why }
// Sources:
//   nutrients   src/atlas/data/nutrients-*.json       (the same list scripts/nutrients/build-nutrients.mjs turns into /nutrients/:id)
//   foods       src/foods/data/<id>.json               (the food pages at /foods/:id)
//   articles    src/articles/catalog.json              (/articles/:slug; tags + related)
//   conditions  article tags that name a health condition or life stage (CONDITIONS below; the grouping is the only
//               editorial step, and it says nothing new: a condition node exists only because articles carry its tag
//               or a nutrient page lists it by name). Its path is the library search for that word (/articles?q=...).
// Edge kinds:
//   nutrient-food        nutrient page "foods" links (atlas concentrators.species that have a food page, first 3, as NutrientPage.jsx shows)
//   food-nutrient        food page measures this nutrient (food data "nutrients" keys)
//   article-nutrient     article tags include the nutrient
//   article-food         article tags include the food
//   article-condition    article tags include the condition
//   nutrient-condition   nutrient page "who's at risk" list names the condition (atlas "conditional[].state")
//   article-article      article "related" list
// Usage: node scripts/graph/build-graph.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const OUT = path.join(ROOT, "src/graph/graph.json");

const nodes = new Map();
const edges = new Map();
const addNode = (n) => { if (!nodes.has(n.id)) nodes.set(n.id, n); return n.id; };
// one edge per unordered pair and kind; a second source for the same pair is kept in `why`
function addEdge(a, b, kind, why) {
  if (!nodes.has(a) || !nodes.has(b) || a === b) return;
  const key = [a, b].sort().join("|") + "|" + kind;
  const e = edges.get(key);
  if (!e) edges.set(key, { a, b, kind, why });
  else if (!e.why.includes(why)) e.why += "; " + why;
}

// ---------- nutrients ----------
const DATA = "src/atlas/data";
const release = new Map((rd("src/content/release.json").nutrients || []).map((r) => [r.id, r.date]));
const nutrients = [];
for (const f of fs.readdirSync(path.join(ROOT, DATA)).filter((f) => f.startsWith("nutrients-") && f.endsWith(".json")).sort()) {
  for (const n of rd(`${DATA}/${f}`)) {
    if (!n?.id || nodes.has(`nutrient:${n.id}`)) continue;
    nutrients.push(n);
    addNode({ id: `nutrient:${n.id}`, type: "nutrient", label: n.name, path: `/nutrients/${n.id}`, ...(release.get(n.id) ? { out: release.get(n.id) } : {}) });
  }
}
const NUTRIENT_IDS = new Set(nutrients.map((n) => n.id));

// ---------- foods (pages) ----------
const foodFiles = fs.readdirSync(path.join(ROOT, "src/foods/data")).filter((f) => f.endsWith(".json")).sort();
const foods = foodFiles.map((f) => rd(`src/foods/data/${f}`));
for (const fd of foods) {
  const label = typeof fd.name === "object" ? fd.name.cozy || fd.name.real : fd.name;
  addNode({ id: `food:${fd.id}`, type: "food", label, path: `/foods/${fd.id}` });
}
const FOOD_IDS = new Set(foods.map((f) => f.id));

// nutrient page -> food page (NutrientPage.jsx: concentrators species with an anatomy page, mapped, first 3)
const ANATOMY_ID = { "common-wheat": "wheat" };   // same map as src/nutrients/NutrientPage.jsx
for (const n of nutrients) {
  const ids = (n.concentrators?.species || []).map((s) => ANATOMY_ID[s] || s).filter((s) => FOOD_IDS.has(s)).slice(0, 3);
  for (const s of ids) addEdge(`nutrient:${n.id}`, `food:${s}`, "nutrient-food", "from: nutrient page food links");
}
// food page -> nutrient (the food data's measured nutrients)
const FOOD_KEY = { vitaminK: "vitamin-k1", lutein: "lutein-zeaxanthin" };   // the labels say "phylloquinone" and "Lutein + zeaxanthin"
for (const fd of foods) {
  for (const k of Object.keys(fd.nutrients || {})) {
    const id = FOOD_KEY[k] || k.replace(/([A-Z])/g, "-$1").toLowerCase().replace(/-b-?(\d+)/, "-b$1");
    if (NUTRIENT_IDS.has(id)) addEdge(`food:${fd.id}`, `nutrient:${id}`, "food-nutrient", "from: food page nutrient table");
  }
}

// ---------- conditions ----------
// tags: article tags that count for this condition; states: nutrient "conditional[].state" text that names it; q: library search
const CONDITIONS = [
  { id: "diabetes", label: "Diabetes", tags: ["diabetes"], states: /diabet/i, q: "diabetes" },
  { id: "prediabetes", label: "Prediabetes and insulin resistance", tags: ["prediabetes", "insulin-resistance"], states: /insulin-resistant/i, q: "prediabetes" },
  { id: "blood-pressure", label: "High blood pressure", tags: ["blood-pressure"], states: /high blood pressure/i, q: "blood pressure" },
  { id: "cholesterol", label: "Cholesterol and blood fats", tags: ["cholesterol", "ldl"], states: /triglycerides/i, q: "cholesterol" },
  { id: "heart", label: "Heart disease", tags: ["heart"], states: /heart failure/i, q: "heart" },
  { id: "stroke", label: "Stroke", tags: ["stroke"], q: "stroke" },
  { id: "kidney", label: "Kidney disease", tags: ["kidney", "kidneys", "ckd", "dialysis"], states: /kidney|dialysis/i, q: "kidney" },
  { id: "liver", label: "Liver disease", tags: ["fatty-liver", "masld", "liver"], states: /liver disease/i, q: "liver" },
  { id: "pregnancy", label: "Pregnancy and breastfeeding", tags: ["pregnancy", "breastfeeding", "postpartum", "preconception"], states: /pregnan|lactation|breastfeeding/i, q: "pregnancy" },
  { id: "menopause", label: "Menopause", tags: ["menopause"], states: /menopaus/i, q: "menopause" },
  { id: "periods", label: "Periods", tags: ["periods", "pms"], states: /menstruation/i, q: "periods" },
  { id: "anaemia", label: "Anaemia", tags: ["anaemia"], states: /anaemia|iron deficiency/i, q: "anaemia" },
  { id: "pcos", label: "PCOS (polycystic ovary syndrome)", tags: ["pcos"], states: /\bPCOS\b/, q: "pcos" },
  { id: "celiac", label: "Celiac disease", tags: ["celiac"], states: /celiac/i, q: "celiac" },
  { id: "lactose", label: "Lactose intolerance", tags: ["lactose"], states: /lactose intolerance/i, q: "lactose" },
  { id: "gut", label: "IBS and gut trouble", tags: ["ibs", "constipation", "reflux", "bloating"], states: /bowel disorders/i, q: "ibs" },
  { id: "allergies", label: "Food and other allergies", tags: ["allergies", "allergens"], states: /allergy/i, q: "allergy" },
  { id: "osteoporosis", label: "Osteoporosis", tags: ["osteoporosis"], q: "osteoporosis" },
  { id: "cancer", label: "Cancer", tags: ["cancer", "chemo", "survivorship"], q: "cancer" },
  { id: "dementia", label: "Dementia and memory", tags: ["dementia"], states: /cognitive decline/i, q: "dementia" },
  { id: "depression", label: "Depression and low mood", tags: ["depression", "low-mood"], q: "depression" },
  { id: "eating-disorders", label: "Eating disorders", tags: ["eating-disorders", "arfid", "binge-eating"], q: "eating disorder" },
  { id: "insomnia", label: "Insomnia", tags: ["insomnia"], q: "insomnia" },
  { id: "gout", label: "Gout", tags: ["gout"], q: "gout" },
  { id: "thyroid", label: "Thyroid conditions", tags: ["thyroid"], q: "thyroid" },
  { id: "arthritis", label: "Arthritis", tags: ["arthritis"], q: "arthritis" },
  { id: "long-covid", label: "Long COVID and ME/CFS", tags: ["long-covid", "me-cfs"], q: "long covid" },
  { id: "parkinsons", label: "Parkinson's disease", tags: ["parkinsons"], q: "parkinson" },
];
const catalog = rd("src/articles/catalog.json");
const allTags = new Set(catalog.flatMap((a) => a.tags || []));
for (const c of CONDITIONS) {
  const anyTag = c.tags.some((t) => allTags.has(t));
  const anyState = c.states && nutrients.some((n) => (n.conditional || []).some((s) => c.states.test(s.state || "")));
  if (anyTag || anyState) addNode({ id: `condition:${c.id}`, type: "condition", label: c.label, path: `/articles?q=${encodeURIComponent(c.q)}` });
}
for (const n of nutrients) {
  for (const s of n.conditional || []) {
    for (const c of CONDITIONS) if (c.states && c.states.test(s.state || ""))
      addEdge(`nutrient:${n.id}`, `condition:${c.id}`, "nutrient-condition", `from: nutrient page "who's at risk" list ("${s.state}")`);
  }
}

// ---------- articles ----------
const TAG_NUTRIENT = { fibre: "fiber", b12: "vitamin-b12", curcumin: "curcuminoids" };   // spelling differences only
const TAG_FOOD = { eggs: "egg" };
const TAG_CONDITION = new Map(CONDITIONS.flatMap((c) => c.tags.map((t) => [t, c.id])));
for (const a of catalog) if (a?.slug) addNode({ id: `article:${a.slug}`, type: "article", label: a.title, path: `/articles/${a.slug}` });
for (const a of catalog) {
  const me = `article:${a.slug}`;
  for (const t of a.tags || []) {
    const nid = TAG_NUTRIENT[t] || t;
    if (NUTRIENT_IDS.has(nid)) addEdge(me, `nutrient:${nid}`, "article-nutrient", `from: article tags ("${t}")`);
    const fid = TAG_FOOD[t] || t;
    if (FOOD_IDS.has(fid)) addEdge(me, `food:${fid}`, "article-food", `from: article tags ("${t}")`);
    if (TAG_CONDITION.has(t)) addEdge(me, `condition:${TAG_CONDITION.get(t)}`, "article-condition", `from: article tags ("${t}")`);
  }
  for (const r of a.related || []) addEdge(me, `article:${r}`, "article-article", "from: article related list");
}

// ---------- write ----------
const edgeList = [...edges.values()];
const used = new Set(edgeList.flatMap((e) => [e.a, e.b]));
// keep every nutrient, food and condition; drop articles with no edge at all (they would be islands)
const nodeList = [...nodes.values()].filter((n) => n.type !== "article" || used.has(n.id));
const graph = {
  _readme: "Generated by scripts/graph/build-graph.mjs from the site's own data; do not edit by hand. Check: node scripts/graph/check-graph.mjs",
  nodes: nodeList,
  edges: edgeList,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(graph) + "\n");

const count = (arr, k) => arr.reduce((m, x) => ((m[x[k]] = (m[x[k]] || 0) + 1), m), {});
console.log(`wrote ${path.relative(ROOT, OUT)}: ${nodeList.length} nodes, ${edgeList.length} edges`);
console.log("nodes by type:", count(nodeList, "type"));
console.log("edges by kind:", count(edgeList, "kind"));
const unlinked = nodeList.filter((n) => !used.has(n.id));
if (unlinked.length) console.log(`${unlinked.length} nodes with no edge (kept so search still finds them):`, count(unlinked, "type"));
