// Builds src/ui/kitchen/mix.json and src/ui/kitchen/season.json for the "kitchen tools".
// Everything is prepared ahead from real article and recipe data; nothing is generated live.
// Run: node scripts/articles/build-kitchen.mjs   (check with scripts/articles/check-kitchen.mjs)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "src/ui/kitchen");
const CONTENT = path.join(ROOT, "src/articles/content");
const MAX_BYTES = 600 * 1024;
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (alias) => new RegExp("(?<![\\p{L}\\p{N}])" + esc(alias) + "(?![\\p{L}\\p{N}])", "iu");
const CLEAN = /^[\p{L}\p{N}][\p{L}\p{N} '-]*[\p{L}\p{N}]$/u;

// ---------- read articles ----------
const articles = [];
for (const f of fs.readdirSync(CONTENT).filter((x) => x.endsWith(".json")).sort()) {
  const d = readJson(path.join(CONTENT, f));
  const slug = d.slug || f.replace(/\.json$/, "");
  (d.sections || []).forEach((s, k) =>
    (s.steps || []).forEach((st, j) => {
      if (!st || typeof st.text !== "string") return;
      const key = st.fact && st.fact.src;
      const src = key && d.refs && d.refs[key];
      articles.push({
        slug, g: `${k}.${j}`, text: st.text,
        src: src && src.url ? { title: src.title || "", url: src.url } : null,
      });
    })
  );
}
const allText = articles.map((a) => a.text);
const countIn = (re) => allText.reduce((n, t) => n + (re.test(t) ? 1 : 0), 0);

const skipped = { shortAlias: [], oddChars: [], parenthetical: [], ambiguousShared: [], manual: [], foodsBelow5: [], foodsKept: [] };

// ---------- terms: nutrients ----------
const ALLOW_SHORT = new Set(["dha", "epa", "pqq", "egg", "oat", "tea", "dal"]); // unambiguous acronyms
const MANUAL_SKIP = {
  water: "generic word in nearly every article; a link on 'water' says nothing",
  ala: "ambiguous: alpha-linolenic acid vs alpha-lipoic acid",
  salt: "generic seasoning word, not a clean synonym for sodium",
};
const VARIANTS = { fiber: ["fibre"] }; // plain spelling variants only

const termMap = new Map(); // id -> {id,name,aka:Set,kind}
const addAlias = (t, a, from) => {
  const s = a.trim();
  if (!s) return;
  const low = s.toLowerCase();
  if (MANUAL_SKIP[low]) { skipped.manual.push(`${t.id}: "${s}" - ${MANUAL_SKIP[low]}`); return; }
  if (/[()]/.test(s)) { skipped.parenthetical.push(`${t.id}: "${s}"`); return; }
  if (!CLEAN.test(s)) { skipped.oddChars.push(`${t.id}: "${s}"`); return; }
  if (s.length < 4 && !ALLOW_SHORT.has(low)) { skipped.shortAlias.push(`${t.id}: "${s}"`); return; }
  t.aka.add(s);
};
const nutDir = path.join(ROOT, "src/nutrients/data");
for (const f of fs.readdirSync(nutDir).filter((x) => x.endsWith(".json")).sort()) {
  const n = readJson(path.join(nutDir, f));
  if (!n.id || !n.name) { skipped.manual.push(`${f}: no id/name (index file)`); continue; }
  const t = { id: n.id, name: n.name, aka: new Set(), kind: "nutrient" };
  const m = n.name.match(/^(.*?)\s*\((.+)\)\s*$/);
  const base = (m ? m[1] : n.name).replace(/^Dietary\s+/i, "");
  addAlias(t, base, "name");
  if (m) addAlias(t, m[2], "name-paren");
  if (/ and /.test(base)) base.split(/ and /).forEach((p) => addAlias(t, p, "name-split"));
  (n.aka || []).forEach((a) => addAlias(t, a, "aka"));
  (VARIANTS[n.id] || []).forEach((a) => addAlias(t, a, "variant"));
  termMap.set(n.id, t);
}

// ---------- terms: foods ----------
const FOODS7 = { egg: ["egg", "eggs"], rice: ["rice"], apple: ["apple", "apples"], orange: ["oranges"], potato: ["potato", "potatoes"], wheat: ["wheat"], avocado: ["avocado", "avocados"] };
// 'orange' alone is the colour as often as the fruit; only the plural is kept as unambiguous.
skipped.manual.push('food orange: singular "orange" skipped (colour / "orange juice" ambiguity); plural "oranges" kept');
const foodDir = path.join(ROOT, "src/foods/data");
for (const f of fs.readdirSync(foodDir).filter((x) => x.endsWith(".json")).sort()) {
  const d = readJson(path.join(foodDir, f));
  const t = { id: d.id, name: (d.name && (d.name.cozy || d.name.real)) || d.id, aka: new Set(), kind: "food" };
  (FOODS7[d.id] || [d.id]).forEach((a) => addAlias(t, a, "food"));
  termMap.set(d.id, t);
}
// hand list: kept only when EVERY alias set appears >=5 times in step texts
const HAND = {
  lentils: ["lentil", "lentils"], chickpeas: ["chickpea", "chickpeas"], spinach: ["spinach"], oats: ["oat", "oats"],
  tofu: ["tofu"], yogurt: ["yogurt", "yoghurt"], milk: ["milk"], banana: ["banana", "bananas"], tomato: ["tomato", "tomatoes"],
  salmon: ["salmon"], beans: ["bean", "beans"], almonds: ["almond", "almonds"], peanuts: ["peanut", "peanuts"],
  paneer: ["paneer"], onion: ["onion", "onions"], garlic: ["garlic"], ginger: ["ginger"], coffee: ["coffee"], tea: ["tea"],
  sugar: ["sugar"], honey: ["honey"], cheese: ["cheese"], butter: ["butter"], chicken: ["chicken"], fish: ["fish"],
  broccoli: ["broccoli"], carrot: ["carrot", "carrots"], mango: ["mango", "mangoes"], dal: ["dal"], curd: ["curd"],
  walnuts: ["walnut", "walnuts"], turmeric: ["turmeric"], jaggery: ["jaggery"], millet: ["millet", "millets"], quinoa: ["quinoa"],
};
for (const [id, al] of Object.entries(HAND)) {
  const re = new RegExp("(?<![\\p{L}\\p{N}])(" + al.map(esc).join("|") + ")(?![\\p{L}\\p{N}])", "iu");
  const n = countIn(re);
  if (n >= 5 && !termMap.has(id)) {
    const t = { id, name: id, aka: new Set(), kind: "food" };
    al.forEach((a) => addAlias(t, a, "hand"));
    termMap.set(id, t);
    skipped.foodsKept.push(`${id} (${n} steps)`);
  } else skipped.foodsBelow5.push(`${id} (${n} steps)`);
}

// drop aliases shared by two terms (ambiguous), then terms left with no alias
const owners = new Map();
for (const t of termMap.values()) for (const a of t.aka) {
  const k = a.toLowerCase();
  (owners.get(k) || owners.set(k, []).get(k)).push(t.id);
}
for (const [k, ids] of owners) if (ids.length > 1) {
  skipped.ambiguousShared.push(`"${k}" claimed by ${ids.join(", ")}`);
  for (const id of ids) for (const a of [...termMap.get(id).aka]) if (a.toLowerCase() === k) termMap.get(id).aka.delete(a);
}
for (const [id, t] of [...termMap]) if (!t.aka.size) { skipped.manual.push(`${id}: no usable alias left; removed`); termMap.delete(id); }

const terms = [...termMap.values()].map((t) => ({ id: t.id, name: t.name, aka: [...t.aka].sort((a, b) => a.localeCompare(b)), kind: t.kind }))
  .sort((a, b) => a.id.localeCompare(b.id));
const matchers = terms.map((t) => ({ id: t.id, res: t.aka.map(wordRe) }));

// ---------- links ----------
// Words that mean something else in these phrases (reviewed 26 Dec 2026): hide the phrase before matching terms.
const SENSE = /\b(coconut|soy|soya|almond|oat|rice|breast|cashew|plant|nut) milk\b|\b(peanut|nut|almond|shea|cocoa|cashew) butter\b|\bsweet potato(es)?\b|\bblood sugars?\b|\brice vinegar\b|\b(green|coffee|vanilla|jelly) beans?\b|\bpotato chips\b/gi;
export const maskSense = (t) => t.replace(SENSE, " ");
const pairs = new Map(); // key -> [{slug,g,text,src}]
for (const a of articles) {
  if (!a.src) continue;
  const mt = maskSense(a.text);
  const hit = matchers.filter((m) => m.res.some((r) => r.test(mt))).map((m) => m.id).sort();
  for (let i = 0; i < hit.length; i++) for (let j = i + 1; j < hit.length; j++) {
    const key = hit[i] + "|" + hit[j];
    (pairs.get(key) || pairs.set(key, []).get(key)).push(a);
  }
}
const pick = (arr) => {
  const sorted = [...arr].sort((x, y) => x.text.length - y.text.length || x.slug.localeCompare(y.slug) || x.g.localeCompare(y.g));
  const out = [];
  for (const a of sorted) if (!out.some((o) => o.slug === a.slug)) { out.push(a); if (out.length === 2) break; }
  for (const a of sorted) { if (out.length >= 2) break; if (!out.includes(a)) out.push(a); }
  return out.map((a) => ({ slug: a.slug, g: a.g, text: a.text, src: a.src }));
};
const ranked = [...pairs.entries()].map(([k, v]) => ({
  k, n: v.length, arts: new Set(v.map((x) => x.slug)).size, ex: pick(v),
}));
// strongest evidence first: more distinct articles, then more steps, then key
ranked.sort((a, b) => b.arts - a.arts || b.n - a.n || a.k.localeCompare(b.k));
const totalPairs = ranked.length;

const README = "Kitchen mix data, built ahead of time by scripts/articles/build-kitchen.mjs from src/articles/content and src/nutrients/data and src/foods/data. " +
  "A link between terms A and B means both occur (whole word, case-insensitive) in the SAME article step whose fact carries a source URL; " +
  "the example is that step's own text and its own source. Co-occurrence in one sourced line is not a claim that A and B interact. Max 2 examples per pair.";
let kept = ranked;
let dropped = 0;
const build = (list) => {
  const links = {};
  for (const r of [...list].sort((a, b) => a.k.localeCompare(b.k))) links[r.k] = r.ex;
  return JSON.stringify({ _readme: README, terms, links });
};
let json = build(kept);
while (Buffer.byteLength(json) > MAX_BYTES) {
  const cut = Math.max(50, Math.ceil(kept.length * 0.05));
  kept = kept.slice(0, kept.length - cut);
  dropped = totalPairs - kept.length;
  json = build(kept);
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "mix.json"), json + "\n");
const mixBytes = Buffer.byteLength(json);

// ---------- season ----------
const recipes = readJson(path.join(ROOT, "src/articles/go/data/recipes.json")).recipes;
const GROUPS = [ // first matching group wins, so order is most specific first
  { id: "middle-east-n-africa", label: "Middle East & North Africa", match: ["north african", "middle eastern", "egyptian", "turkish", "lebanese", "levantine", "moroccan"] },
  { id: "africa", label: "West & East Africa", match: ["nigerian", "ghanaian", "ethiopian", "west african"] },
  { id: "americas", label: "The Americas", match: ["mexican", "latin american", "venezuelan", "colombian"] },
  { id: "east-asia", label: "East & Southeast Asia", match: ["japanese", "korean", "chinese", "indonesian"] },
  { id: "europe", label: "Europe", match: ["italian", "greek", "spanish", "french", "sicilian", "swiss", "nordic", "eastern european"] },
  { id: "south-india", label: "South Indian", match: ["south india", "tamil", "andhra", "karnataka", "kerala"] },
  { id: "west-india", label: "West Indian", match: ["west india", "gujarati", "maharashtrian", "rajasthani", "goan", "mumbai"] },
  { id: "east-india", label: "East Indian", match: ["east india", "bengali", "odia", "bihari"] },
  { id: "north-india", label: "North Indian & Pakistani", match: ["north india", "punjabi", "delhi", "uttar pradesh", "pakistani", "jammu", "dhaba"] },
  { id: "south-asia-other", label: "Sri Lanka, Nepal, Bangladesh & pan-South Asian", match: ["sri lankan", "bangladeshi", "nepali", "newar", "nepal", "pan-south asian", "pan-indian"] },
];
const groupOf = (c) => {
  const low = c.toLowerCase();
  const g = GROUPS.find((gr) => gr.match.some((k) => low.includes(k)));
  if (!g) throw new Error("no cuisine group for: " + c);
  return g.id;
};
const recOut = {};
for (const r of recipes) {
  recOut[r.id] = { name: r.name, cuisine: groupOf(r.cuisine), contains: r.contains || [], minutes: r.minutes, ing: r.ing.map((i) => String(i[0]).toLowerCase()) };
}
// a route for recipes? none exists in src/App.jsx (recipes only open inside the go sheet), so no href.
const FOODS = ["lentils", "rice", "spinach", "chickpeas", "oats", "egg", "tofu", "yogurt", "banana", "tomato", "salmon", "almonds", "peanuts", "paneer", "onion", "garlic", "ginger", "potato", "wheat", "avocado", "apple", "orange", "mango", "carrot", "broccoli", "dal", "curd", "walnuts", "turmeric", "jaggery", "millet", "quinoa", "cheese", "chicken", "fish", "honey", "sugar", "tea", "coffee", "cauliflower", "cabbage", "peas", "mushroom", "cashews", "flax", "chia", "kale", "beetroot", "pumpkin", "sweet potato", "papaya", "guava", "lemon", "cucumber", "okra", "brinjal", "ragi", "buckwheat", "semolina", "besan", "moong", "rajma"];
const stem = (w) => (/oes$/.test(w) ? w.slice(0, -2) : /s$/.test(w) && w.length > 3 ? w.slice(0, -1) : w);
const foodRe = (w) => new RegExp("(?<![\\p{L}\\p{N}])" + esc(stem(w)) + "(s|es)?(?![\\p{L}\\p{N}])", "iu");
const foods = {};
const foodNotes = [];
for (const w of FOODS) {
  const re = foodRe(w);
  const steps = countIn(re);
  const ids = recipes.filter((r) => r.ing.some((i) => re.test(String(i[0])))).map((r) => r.id);
  if (ids.length >= 1 && steps >= 3) foods[w] = ids; else foodNotes.push(`${w}: ${ids.length} recipes, ${steps} steps`);
}
const season = {
  _readme: "Kitchen season/pantry data built ahead by scripts/articles/build-kitchen.mjs from src/articles/go/data/recipes.json. cuisines[].match are lowercase keywords found in the recipes' free-text cuisine field; each recipe sits in exactly one group (first matching group). foods maps a food word to recipes with a whole-word ingredient-name match (word, plus s/es plural; 'tomatoes' stems to 'tomato'). Only words in >=3 article steps are kept. Recipes have no standalone route in the app, so there is no href.",
  cuisines: GROUPS,
  recipes: recOut,
  foods,
};
const sj = JSON.stringify(season);
fs.writeFileSync(path.join(OUT, "season.json"), sj + "\n");

// ---------- summary ----------
const summary = {
  steps: articles.length, sourcedSteps: articles.filter((a) => a.src).length,
  terms: terms.length, nutrientTerms: terms.filter((t) => t.kind === "nutrient").length, foodTerms: terms.filter((t) => t.kind === "food").length,
  pairsFound: totalPairs, pairsKept: kept.length, pairsDropped: dropped, mixBytes,
  seasonBytes: Buffer.byteLength(sj), cuisines: GROUPS.length, recipes: Object.keys(recOut).length, foods: Object.keys(foods).length,
  samples: kept.slice(0, 5).map((r) => r.k + " (" + r.arts + " articles, " + r.n + " steps)"),
};
fs.writeFileSync(path.join(ROOT, "scripts/articles/.kitchen-build-report.json"), JSON.stringify({ summary, skipped, foodNotes }, null, 1));
console.log(JSON.stringify(summary, null, 1));
