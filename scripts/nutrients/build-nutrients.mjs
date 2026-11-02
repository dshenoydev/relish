#!/usr/bin/env node
// Builds the slim data for the bite-sized nutrient articles (/nutrients, /nutrients/:id; docs/v2-plan.md).
// The atlas data (src/atlas/data, ~2.8 MB) must never reach these pages, so this script reads it at build time and
// writes one small JSON per nutrient plus an index:
//   src/nutrients/data/<id>.json   every layer of one article, refs resolved and numbered
//   src/nutrients/data/index.json  the cards for /nutrients (id, name, group, one line, release date)
// Nothing here writes new claims: every sentence is atlas text (layers 1-4 may be the first sentences of a field) or a
// row of src/nutrients/words.json (shortened atlas text + the Approachable voice of the same facts).
// Runs in `npm run prebuild`.   node scripts/nutrients/build-nutrients.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = path.join(ROOT, "src/atlas/data");
const OUT = path.join(ROOT, "src/nutrients/data");
const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const has = (v) => {
  if (v == null) return false;
  if (typeof v === "string") return v.trim().length > 0 && !/^(tbd|n\/a|unknown)$/i.test(v.trim());
  if (Array.isArray(v)) return v.some(has);
  if (typeof v === "object") return Object.values(v).some(has);
  return true;
};
const warn = [];

// ---------- atlas inputs ----------
const files = fs.readdirSync(DATA).filter((f) => f.endsWith(".json")).sort();
const CLASS_ORDER = ["vitamin", "mineral", "trace-element", "fatty-acid", "amino-acid", "other-essential", "conditional", "bioactive"];
const CLASS_LABEL = { vitamin: "Vitamin", mineral: "Major mineral", "trace-element": "Trace element", "fatty-acid": "Fatty acid",
  "amino-acid": "Amino acid", "other-essential": "Other essential", conditional: "Conditionally essential", bioactive: "Beneficial compound" };
const STATUS_LABEL = { essential: "Essential", "conditionally-essential": "Conditionally essential", beneficial: "Beneficial, not essential",
  candidate: "Candidate", "not-essential": "Not essential" };

const seen = new Set();
const nutrients = files.filter((f) => f.startsWith("nutrients-")).flatMap((f) => readJSON(path.join(DATA, f)))
  .filter((n) => n && n.id && !seen.has(n.id) && seen.add(n.id))
  .sort((a, b) => CLASS_ORDER.indexOf(a.class) - CLASS_ORDER.indexOf(b.class) || a.name.localeCompare(b.name));

// species: the first file wins the text (same rule as src/atlas/data.js)
const species = new Map();
for (const f of files.filter((f) => f.startsWith("species-"))) {
  const j = readJSON(path.join(DATA, f));
  for (const s of Array.isArray(j) ? j : j.species || []) {
    if (!s?.id) continue;
    const prev = species.get(s.id);
    if (!prev) species.set(s.id, { ...s });
    else prev.nutrients = [...new Set([...(prev.nutrients || []), ...(s.nutrients || [])])];
  }
}
const images = readJSON(path.join(DATA, "images.json"));

// shared refs (geo, body, cascades, planner...): the atlas resolves a nutrient's ref ids against its own list first
const globalRefs = new Map();
for (const f of files.filter((f) => !f.startsWith("nutrients-") && !f.startsWith("species-") && f !== "images.json")) {
  const j = readJSON(path.join(DATA, f));
  for (const r of Array.isArray(j?.refs) ? j.refs : []) if (r && r.id && r.url && !globalRefs.has(r.id)) globalRefs.set(r.id, r);
}
const TIERS = { 1: "Authoritative body", 2: "Systematic evidence", 3: "Primary study", 4: "Dataset", 5: "Background" };
const TYPE_TIER = { guideline: 1, "fact-sheet": 1, "meta-analysis": 2, review: 2, rct: 3, cohort: 3, "case-report": 3, model: 3, survey: 3, mechanism: 3, database: 4, book: 5, encyclopedia: 5, news: 5 };

const release = readJSON(path.join(ROOT, "src/content/release.json")).nutrients || [];
const RELEASE = new Map(release.map((r) => [r.id, r.date]));
const WORDS = readJSON(path.join(ROOT, "src/nutrients/words.json"));

// ---------- groups (the tab row on /nutrients) ----------
export const GROUPS = [
  { id: "vitamins", label: "Vitamins", cozy: "Vitamins" },
  { id: "minerals", label: "Minerals", cozy: "Minerals" },
  { id: "macros", label: "Macros & fats", cozy: "Fats, fibre & more" },
  { id: "bioactives", label: "Bioactives", cozy: "Plant extras" },
];
const groupOf = (n) => {
  if (n.id === "fiber" || n.id === "water") return "macros";
  if (n.class === "vitamin" || n.id === "choline") return "vitamins";
  if (n.class === "mineral" || n.class === "trace-element") return "minerals";
  if (n.class === "bioactive") return "bioactives";
  return "macros";
};
// the Approachable illustration per group (public/atlas/garden; one per group until per-nutrient art exists)
const COZY_ART = {
  vitamins: { src: "/atlas/garden/plate-living.webp", alt: "Illustration: fish, seaweed, lentils, moringa, a hen and mushrooms", w: 1200, h: 805 },
  minerals: { src: "/atlas/garden/plate-india.webp", alt: "Illustration: Indian crops in a hand block print", w: 1200, h: 805 },
  macros: { src: "/atlas/garden/plate-minimum.webp", alt: "Illustration: three plates growing as flowers", w: 1200, h: 887 },
  bioactives: { src: "/atlas/garden/plate-cells.webp", alt: "Illustration: a seed pod drawn as a cell", w: 1200, h: 805 },
};

// ---------- text helpers ----------
// sentence split that keeps "e.g." / "vs." / decimals / "U.S." together
const sentences = (s) => {
  if (!has(s)) return [];
  const t = String(s).replace(/\s+/g, " ").trim();
  const out = [];
  let cur = "";
  const parts = t.split(/(?<=[.!?])\s+(?=[A-Z0-9“"(])/);
  for (const p of parts) {
    cur = cur ? cur + " " + p : p;
    if (/\b(e\.g|i\.e|vs|approx|ca|Dr|St|U\.S|no)\.$/i.test(cur)) continue;
    out.push(cur);
    cur = "";
  }
  if (cur) out.push(cur);
  return out;
};
const firstN = (s, n) => sentences(s).slice(0, n).join(" ");

// "8.7 mg per 100 g" -> { value: 8.7, unit: "mg" } when the basis is per 100 g
const UNIT = "(mg|µg|mcg|g|IU|kcal|mL)";
const NUM = "(\\d[\\d,]*(?:\\.\\d+)?)";
function per100(amount) {
  const m = new RegExp(`^(?:about\\s+)?${NUM}\\s*${UNIT}\\b[^;]*?per 100\\s?g\\b`, "i").exec(String(amount || "").trim());
  if (!m) return null;
  return { value: Number(m[1].replace(/,/g, "")), unit: m[2] === "mcg" ? "µg" : m[2] };
}
// first figure of a requirement row: "8 mg/day men; 18 mg/day women" -> { value: 8, unit: "mg", text: "8 mg/day men" }
function firstFigure(text) {
  const t = String(text || "");
  let seg = t.split(/;|, (?=\d)/)[0].trim();
  // drop a parenthesis the split left open: "100 µg (4,000 IU)/day adults (US UL" -> "100 µg (4,000 IU)/day adults"
  if ((seg.match(/\(/g) || []).length > (seg.match(/\)/g) || []).length) seg = seg.replace(/\s*\([^()]*$/, "");
  // the figure must lead the row (a number later in a sentence may be per 1,000 kcal, a year, etc.)
  const m = new RegExp(`^(?:about\\s+|at least\\s+)?${NUM}(?:\\s*[–-]\\s*${NUM})?\\s*${UNIT}\\b`, "i").exec(seg);
  if (!m || seg.length > 70) return null;
  return { value: Number(m[1].replace(/,/g, "")), unit: m[3] === "mcg" ? "µg" : m[3], text: seg };
}

// ---------- one nutrient ----------
function build(n) {
  const local = new Map((n.refs || []).filter((r) => r?.id && r.url).map((r) => [r.id, r]));
  const order = [];
  const num = (ids) => {
    const out = [];
    for (const id of Array.isArray(ids) ? ids : []) {
      const r = local.get(id) || globalRefs.get(id);
      if (!r) continue;
      let i = order.findIndex((x) => x.url === r.url);
      if (i < 0) { order.push(r); i = order.length - 1; }
      if (!out.includes(i + 1)) out.push(i + 1);
    }
    return out;
  };
  const g = groupOf(n);
  const words = WORDS[n.id] || {};
  const pair = (real, w) => {
    const r = w?.real || real;
    const c = w?.cozy || r;
    return c === r ? { real: r } : { real: r, cozy: c };
  };

  // layer 1: what it does (first two sentences of the atlas "why")
  const lede = pair(n.oneLiner || firstN(n.why, 1), words.lede);
  const does = pair(firstN(n.why, 2), words.does);

  // image: a Wikimedia photo of a species that carries it (South Asian food first), else the PubChem structure
  const saFoods = (n.foods || []).filter((f) => f.southAsian).map((f) => f.food.toLowerCase()).join(" | ");
  const carriers = (n.concentrators?.species || []).map((id) => species.get(id)).filter(Boolean);
  const fallbackCarriers = carriers.length ? [] : [...species.values()].filter((s) => (s.nutrients || []).includes(n.id));
  const cands = [...carriers, ...fallbackCarriers].filter((s) => images[s.wiki]?.thumb);
  const word1 = (s) => s.name.toLowerCase().split(/[\s(,-]+/).filter((x) => x.length > 3);
  cands.sort((a, b) => (word1(b).some((x) => saFoods.includes(x)) ? 1 : 0) - (word1(a).some((x) => saFoods.includes(x)) ? 1 : 0));
  let real = null;
  if (cands[0]) {
    const s = cands[0], im = images[s.wiki];
    real = { src: im.thumb, alt: `${s.name}${s.latin ? ` (${s.latin})` : ""}`, credit: im.credit || "Wikipedia", page: im.page, kind: "photo",
      caption: carriers.includes(s) ? `${s.name}, one of the species the atlas lists as carrying ${n.name.toLowerCase().startsWith("vitamin") ? n.name : n.name.toLowerCase()}.` : `${s.name}, a species the atlas links to ${n.name.toLowerCase().startsWith("vitamin") ? n.name : n.name.toLowerCase()}.` };
  } else if (n.pubchemCid) {
    real = { src: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${n.pubchemCid}/PNG?image_size=300x300`, alt: `Chemical structure of ${n.name}`,
      credit: "PubChem (NIH)", page: `https://pubchem.ncbi.nlm.nih.gov/compound/${n.pubchemCid}`, kind: "structure", caption: `The structure of ${n.name}.` };
  }
  const image = { real, cozy: COZY_ART[g] };

  // layer 2: where to get it (South Asian foods first, atlas order otherwise)
  const foods = (n.foods || []).filter((f) => has(f.food))
    .map((f, i) => ({ f, i })).sort((a, b) => (b.f.southAsian ? 1 : 0) - (a.f.southAsian ? 1 : 0) || a.i - b.i)
    .map(({ f }) => ({ food: f.food, amount: f.amount || "", sa: !!f.southAsian, refs: num(f.refs), bar: per100(f.amount) }));
  // bars only within one unit (the unit of the first food on a per-100 g basis)
  const unit = foods.find((f) => f.bar)?.bar.unit;
  for (const f of foods) if (!f.bar || f.bar.unit !== unit) f.bar = null;
  if (foods.filter((f) => f.bar).length < 2) for (const f of foods) f.bar = null;
  const foodLinks = carriers.map((s) => ({ id: s.id, name: s.name }));

  // layer 3: how much
  const q = n.requirement || {};
  const NEED_ROWS = [["adult", "Adults (US)"], ["india", "India (ICMR-NIN)"], ["labelDV", "On the label"], ["ul", "Upper limit"]];
  const need = has(q) ? {
    rows: NEED_ROWS.filter(([k]) => has(q[k])).map(([k, label]) => ({ key: k, label, text: q[k], fig: firstFigure(q[k]) })),
    turnover: has(q.turnover) ? q.turnover : null,
    refs: num(q.refs),
  } : null;
  if (need) {
    const u = need.rows.find((r) => r.fig)?.fig.unit;
    for (const r of need.rows) if (!r.fig || r.fig.unit !== u) r.fig = null;
    if (need.rows.filter((r) => r.fig).length < 2) for (const r of need.rows) r.fig = null;
  }

  // layer 4: signs you're short / who's at risk
  const RANK = { strong: 0, moderate: 1, weak: 2, none: 3 };
  const d = n.deficiency || {};
  const conditional = (n.conditional || []).filter((c) => has(c.state))
    .map((c, i) => ({ c, i })).sort((a, b) => (RANK[a.c.evidence] ?? 4) - (RANK[b.c.evidence] ?? 4) || a.i - b.i)
    .map(({ c }) => ({ state: c.state, effect: c.effect || "", evidence: c.evidence || null, refs: num(c.refs) }));
  const risk = (has(d) || conditional.length) ? {
    name: d.name || null,
    signs: has(d.signs) ? firstN(d.signs, 2) : null,
    india: has(d.india) ? firstN(d.india, 1) : null,
    refs: num(d.refs),
    conditional,
  } : null;

  // layer 5: the original atlas entry, in full
  const deep = {
    why: n.why || "",
    reactions: (n.reactions || []).filter((r) => has(r.name)).map((r) => ({
      name: r.name, role: r.role || "", enzyme: r.enzyme || "", where: [r.tissue, r.compartment].filter(has).join(" · "),
      cellState: r.cellState || "", frequency: r.frequency || "", refs: num(r.refs) })),
    deficiency: has(d) ? { name: d.name || "", signs: d.signs || "", global: d.global || "", india: d.india || "", refs: num(d.refs) } : null,
    excess: has(n.excess?.text) ? { text: n.excess.text, refs: num(n.excess.refs) } : null,
    evolution: has(n.evolution?.text) ? { text: n.evolution.text, refs: num(n.evolution.refs) } : null,
    concentrators: has(n.concentrators?.text) || carriers.length ? { text: n.concentrators?.text || "", species: carriers.map((s) => ({ id: s.id, name: s.name, latin: s.latin || "" })), refs: num(n.concentrators?.refs) } : null,
    ancestry: (n.ancestry || []).filter((a) => has(a.claim)).map((a) => ({ population: a.population || "", claim: a.claim, verdict: a.verdict || null, practical: a.practical || "", refs: num(a.refs) })),
    deeper: (n.deeper || []).filter((x) => has(x.title) && has(x.body)).map((x) => ({ title: x.title, body: x.body, refs: num(x.refs) })),
    links: (n.links || []).filter((l) => /^https?:\/\//.test(l.url || "")).map((l) => ({ label: l.label || l.url, url: l.url })),
  };
  // every source in the entry, even ones only listed at the end (same as the atlas "Sources" fold)
  num((n.refs || []).map((r) => r.id));
  const refs = order.map((r, i) => ({ n: i + 1, title: r.title || r.url, publisher: r.publisher || "", year: r.year || null, url: r.url,
    tier: TYPE_TIER[r.type] || 5, tierLabel: TIERS[TYPE_TIER[r.type] || 5] }));

  if (!real) warn.push(`${n.id}: no Grounded image (no species photo, no PubChem id)`);
  if (!RELEASE.has(n.id)) warn.push(`${n.id}: not in src/content/release.json (stays unreleased)`);
  return {
    id: n.id, name: n.name, aka: (n.aka || []).slice(0, 3), group: g, class: n.class, classLabel: CLASS_LABEL[n.class] || n.class,
    status: n.status, statusLabel: STATUS_LABEL[n.status] || n.status || "", element: n.element || null, release: RELEASE.get(n.id) || null,
    lede, does, image, foods, foodLinks, need, risk, deep, refs,
  };
}

// ---------- write ----------
const built = nutrients.map(build);
for (const id of RELEASE.keys()) if (!built.some((b) => b.id === id)) warn.push(`release.json lists "${id}", which is not an atlas nutrient`);
for (const id of Object.keys(WORDS)) if (id !== "//" && !built.some((b) => b.id === id)) warn.push(`words.json has "${id}", which is not an atlas nutrient`);

const index = {
  "//": "GENERATED by scripts/nutrients/build-nutrients.mjs from src/atlas/data; do not edit.",
  groups: GROUPS,
  nutrients: built.map((b) => ({ id: b.id, name: b.name, group: b.group, classLabel: b.classLabel, symbol: b.element?.symbol || null,
    line: b.lede, release: b.release })),
};
const json = (o) => JSON.stringify(o) + "\n";
if (process.argv.includes("--check")) {
  console.log(`build-nutrients --check: ${built.length} nutrients, ${warn.length} warning(s)`);
} else {
  fs.mkdirSync(OUT, { recursive: true });
  const keep = new Set(["index.json", ...built.map((b) => `${b.id}.json`)]);
  for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json") && !keep.has(f)) fs.rmSync(path.join(OUT, f));
  let bytes = 0;
  for (const b of built) { const s = json(b); bytes += s.length; fs.writeFileSync(path.join(OUT, `${b.id}.json`), s); }
  const s = json(index); fs.writeFileSync(path.join(OUT, "index.json"), s);
  const today = new Date().toISOString().slice(0, 10);
  const out = built.filter((b) => b.release && b.release <= today).length;
  console.log(`build-nutrients: ${built.length} nutrients -> src/nutrients/data (${(bytes / 1024).toFixed(0)} KB total, index ${(s.length / 1024).toFixed(1)} KB); ${out} released as of ${today}`);
}
for (const w of warn) console.warn("  warn: " + w);
