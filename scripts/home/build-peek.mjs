// What peeks out of the four home cards. Every title, line, picture and molecule is read from the site's own data.
//   node scripts/home/build-peek.mjs   -> src/home/peek.json
import fs from "node:fs";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const catalog = read("src/articles/catalog-lite.json"), scenes = read("src/articles/scenes.json");
const bySlug = new Map((Array.isArray(catalog) ? catalog : catalog.articles).map((a) => [a.slug, a]));
const WANT = ["iron-food-or-tablet", "after-a-bad-night", "after-dinner-meetha", "swap-it-in", "skin-and-food", "more-energy-honestly", "pickup-not-delivery", "after-the-buffet"];
const articles = WANT.filter((s) => bySlug.has(s) && scenes[s]).slice(0, 5).map((s) => { const a = bySlug.get(s); return { slug: s, title: a.title, kind: a.kind, minutes: a.minutes || 3, art: a.art }; });
if (articles.length < 3) throw new Error("too few articles");

// heavy atoms and bonds of a V2000 SDF, centred and scaled to radius 1
function molecule(dir) {
  // some "ideal" files from the structure database have every coordinate at zero: take the first file that has a shape
  const parse = (f) => { const L = fs.readFileSync(`${dir}/${f}`, "utf8").split(/\r?\n/), na = +L[3].slice(0, 3), nb = +L[3].slice(3, 6);
    return { L, na, nb, all: L.slice(4, 4 + na).map((l) => ({ p: [+l.slice(0, 10), +l.slice(10, 20), +l.slice(20, 30)], e: l.slice(31, 34).trim() })) }; };
  const hit = fs.readdirSync(dir).filter((f) => f.endsWith(".sdf") && !/^CO_/.test(f)).sort((x, y) => /_ideal/.test(y) - /_ideal/.test(x)).map(parse).find((m) => m.all.some((a) => a.p.some((v) => v !== 0)));
  if (!hit) throw new Error("no 3D coordinates in " + dir);
  const { L, na, nb, all } = hit;
  const keep = new Map(); all.forEach((a, i) => { if (a.e !== "H") keep.set(i, keep.size); });
  const at = all.filter((a) => a.e !== "H"), mid = [0, 1, 2].map((k) => at.reduce((s, a) => s + a.p[k], 0) / at.length);
  // turn the molecule so its longest direction lies across the card (principal axes by power iteration)
  const c = at.map((a) => a.p.map((v, k) => v - mid[k])), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], unit = (v) => { const n = Math.hypot(...v) || 1; return v.map((x) => x / n); };
  const axis = (skip) => { let v = [0.6, 0.5, 0.4]; for (let i = 0; i < 60; i++) { let w = [0, 0, 0]; for (const p of c) { const d = dot(p, v); w = w.map((x, k) => x + p[k] * d); } if (skip) { const d = dot(w, skip); w = w.map((x, k) => x - skip[k] * d); } v = unit(w); } return v; };
  const e1 = axis(), e2 = axis(e1), e3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const r = Math.max(...c.map((p) => Math.hypot(...p)));
  const bonds = L.slice(4 + na, 4 + na + nb).map((l) => [+l.slice(0, 3) - 1, +l.slice(3, 6) - 1]).filter(([a, b]) => keep.has(a) && keep.has(b)).map(([a, b]) => [keep.get(a), keep.get(b)]);
  return { atoms: at.map((a, i) => [...[e1, e2, e3].map((e) => Math.round((dot(c[i], e) / r) * 1000) / 1000), a.e]), bonds };
}
const nutrients = [["beta-carotene", "Beta-carotene"], ["omega-3-dha", "Omega-3 DHA"], ["tryptophan", "Tryptophan"], ["cobalt", "Cobalt, inside vitamin B12"]].map(([id, name]) => {
  return { id, name, mol: molecule(`public/nutrients/structures/${id}`) };
});

const list = read("src/plate/build/foods.json"), foods = new Map((list.foods || list).map((f) => [f.k, f]));
const MEALS = [["Dal, rice and spinach", ["lentils", "rice", "spinach"]], ["Roti, chickpeas and curd", ["roti", "chickpeas", "dahi"]], ["Oats, milk and banana", ["oats", "milk", "banana"]]];
const find = (k) => foods.get(k) || [...foods.values()].find((f) => [f.k, f.name, ...(f.aka || [])].some((n) => n.toLowerCase().includes(k)));
const meals = MEALS.map(([title, keys]) => ({ title, foods: keys.map((k) => { const f = find(k); if (!f) throw new Error("no food " + k); return { name: f.name.replace(/, (cooked|raw)$/i, "").replace(/ \(.*\)/, ""), e: f.e }; }) }));
fs.writeFileSync("src/home/peek.json", JSON.stringify({ articles, nutrients, meals }));
console.log(articles.length, "articles", nutrients.map((n) => `${n.name}:${n.mol.atoms.length}`).join(" "), meals.map((m) => m.foods.map((f) => f.name).join("+")).join(" | "));
