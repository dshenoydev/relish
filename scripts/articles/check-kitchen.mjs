// Independent check of src/ui/kitchen/mix.json and season.json against the raw sources.
// Does not import the builder. Exits 1 on any failure.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const fails = [];
const bad = (m) => { if (fails.length < 40) fails.push(m); else if (fails.length === 40) fails.push("... more failures truncated"); };
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (text, w) => new RegExp("(?<![\\p{L}\\p{N}])" + rx(w) + "(?![\\p{L}\\p{N}])", "iu").test(text);

const mix = J("src/ui/kitchen/mix.json");
const season = J("src/ui/kitchen/season.json");

// ---- raw article index: slug -> {steps: Map(g -> {text, url})}
const art = new Map();
const dir = path.join(ROOT, "src/articles/content");
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const m = new Map();
  d.sections.forEach((s, k) => (s.steps || []).forEach((st, j) => {
    const ref = st.fact && st.fact.src && d.refs && d.refs[st.fact.src];
    m.set(k + "." + j, { text: st.text, url: ref && ref.url, title: ref && ref.title });
  }));
  art.set(d.slug || f.replace(/\.json$/, ""), m);
}

// ---- terms sanity: nutrient terms must come from the nutrient data; food aliases must be plain words
const nutIds = new Set(fs.readdirSync(path.join(ROOT, "src/nutrients/data")).map((f) => f.replace(/\.json$/, "")));
const foodIds = new Set(fs.readdirSync(path.join(ROOT, "src/foods/data")).map((f) => f.replace(/\.json$/, "")));
const termById = new Map();
for (const t of mix.terms) {
  if (termById.has(t.id)) bad("duplicate term " + t.id);
  termById.set(t.id, t);
  if (t.kind === "nutrient" && !nutIds.has(t.id)) bad("nutrient term not in nutrients data: " + t.id);
  if (t.kind === "food" && !foodIds.has(t.id) && t.aka.some((a) => /[^\p{L} -]/u.test(a))) bad("odd food alias in " + t.id);
  if (!t.aka.length) bad("term with no alias: " + t.id);
  for (const a of t.aka) if (a.length < 3) bad(`alias too short: ${t.id} "${a}"`);
}
const owner = new Map();
for (const t of mix.terms) for (const a of t.aka) {
  const k = a.toLowerCase();
  if (owner.has(k) && owner.get(k) !== t.id) bad(`alias "${a}" shared by ${owner.get(k)} and ${t.id}`);
  owner.set(k, t.id);
}

// ---- mix links
let pairs = 0, examples = 0;
const keys = Object.keys(mix.links);
for (const key of keys) {
  pairs++;
  const [a, b, ...rest] = key.split("|");
  if (rest.length || !a || !b || !(a < b)) bad("bad pair key " + key);
  const ta = termById.get(a), tb = termById.get(b);
  if (!ta || !tb) { bad("unknown term in " + key); continue; }
  const ex = mix.links[key];
  if (!Array.isArray(ex) || ex.length < 1 || ex.length > 2) bad(`${key}: ${ex && ex.length} examples`);
  for (const e of ex) {
    examples++;
    const step = art.get(e.slug) && art.get(e.slug).get(e.g);
    if (!step) { bad(`${key}: no step ${e.slug} ${e.g}`); continue; }
    if (step.text !== e.text) bad(`${key}: text differs from ${e.slug} ${e.g}`);
    if (!step.url) bad(`${key}: step has no source url ${e.slug} ${e.g}`);
    if (!e.src || e.src.url !== step.url || e.src.title !== step.title) bad(`${key}: src mismatch ${e.slug} ${e.g}`);
    if (!/^https?:\/\//.test(e.src && e.src.url || "")) bad(`${key}: src url not http(s)`);
    for (const t of [ta, tb]) if (!t.aka.some((al) => hasWord(step.text, al))) bad(`${key}: step lacks ${t.id} (${e.slug} ${e.g})`);
  }
}

// ---- season
const recipes = J("src/articles/go/data/recipes.json").recipes;
const rById = new Map(recipes.map((r) => [r.id, r]));
const groupIds = new Set(season.cuisines.map((c) => c.id));
for (const c of season.cuisines) if (!c.label || !c.match.length || c.match.some((m) => m !== m.toLowerCase())) bad("bad cuisine group " + c.id);
for (const [id, r] of Object.entries(season.recipes)) {
  const src = rById.get(id);
  if (!src) { bad("recipe id not in recipes.json: " + id); continue; }
  const g = season.cuisines.find((c) => c.id === r.cuisine);
  if (!g) bad(`recipe ${id}: unknown cuisine ${r.cuisine}`);
  else if (!g.match.some((m) => src.cuisine.toLowerCase().includes(m))) bad(`recipe ${id}: cuisine "${src.cuisine}" matches no keyword of ${g.id}`);
  if (r.name !== src.name || r.minutes !== src.minutes) bad(`recipe ${id}: name/minutes differ`);
  if (JSON.stringify(r.contains) !== JSON.stringify(src.contains || [])) bad(`recipe ${id}: contains differ`);
  if (JSON.stringify(r.ing) !== JSON.stringify(src.ing.map((i) => String(i[0]).toLowerCase()))) bad(`recipe ${id}: ing differ`);
}
if (Object.keys(season.recipes).length !== recipes.length) bad("recipe count differs from recipes.json");
const stems = (w) => (w.endsWith("oes") ? w.slice(0, -2) : w.endsWith("s") && w.length > 3 ? w.slice(0, -1) : w);
const allText = [...art.values()].flatMap((m) => [...m.values()].map((s) => s.text));
let foodRecipeLinks = 0;
for (const [w, ids] of Object.entries(season.foods)) {
  const st = stems(w);
  const re = new RegExp("(?<![\\p{L}\\p{N}])" + rx(st) + "(s|es)?(?![\\p{L}\\p{N}])", "iu");
  if (allText.filter((t) => re.test(t)).length < 3) bad(`food ${w}: under 3 article steps`);
  if (!ids.length) bad(`food ${w}: no recipes`);
  for (const id of ids) {
    foodRecipeLinks++;
    const r = rById.get(id);
    if (!r) { bad(`food ${w}: unknown recipe ${id}`); continue; }
    if (!r.ing.some((i) => re.test(String(i[0])))) bad(`food ${w}: recipe ${id} has no such ingredient`);
  }
  // completeness: every recipe that has the ingredient is listed
  const expect = recipes.filter((r) => r.ing.some((i) => re.test(String(i[0])))).map((r) => r.id);
  if (expect.length !== ids.length) bad(`food ${w}: lists ${ids.length} recipes, source has ${expect.length}`);
}
for (const r of Object.values(season.recipes)) if (r.href && !/^\//.test(r.href)) bad("href not a route: " + r.href);

const size = (p) => fs.statSync(path.join(ROOT, p)).size;
console.log(`terms ${mix.terms.length} | pair links ${pairs} | examples ${examples} | mix.json ${size("src/ui/kitchen/mix.json")} B`);
console.log(`cuisines ${season.cuisines.length} | recipes ${Object.keys(season.recipes).length} | foods ${Object.keys(season.foods).length} | food->recipe links ${foodRecipeLinks} | season.json ${size("src/ui/kitchen/season.json")} B`);
if (size("src/ui/kitchen/mix.json") > 600 * 1024) bad("mix.json over 600 KB");
if (fails.length) { console.error("FAIL (" + fails.length + "):\n" + fails.join("\n")); process.exit(1); }
console.log("kitchen data OK");
