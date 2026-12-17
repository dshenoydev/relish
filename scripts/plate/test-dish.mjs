#!/usr/bin/env node
// Tests the world pantry and recipe → dish code (src/plate/build/{world,dish}.js) and /api/dish's pure helpers.
//   node scripts/plate/test-dish.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const B = path.join(ROOT, "src/plate/build");
// lib/world/dish import JSON the Vite way; copy them into a temp folder Node can run.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relish-dish-"));
fs.writeFileSync(path.join(tmp, "foods.json"), fs.readFileSync(path.join(B, "foods.json")));
for (const f of ["world-foods.json", "more-foods.json"]) fs.writeFileSync(path.join(tmp, f), fs.readFileSync(path.join(B, f)));
const viaFs = (name) => `JSON.parse((await import("node:fs")).readFileSync(new URL("./${name}", import.meta.url), "utf8"))`;
fs.writeFileSync(path.join(tmp, "lib.js"), fs.readFileSync(path.join(B, "lib.js"), "utf8").replace(/import DATA from "\.\/foods\.json";/, `const DATA = ${viaFs("foods.json")};`));
fs.writeFileSync(path.join(tmp, "world.js"), fs.readFileSync(path.join(B, "world.js"), "utf8").replace(`import("./world-foods.json")`, `Promise.resolve({ default: ${viaFs("world-foods.json")} })`).replace(`import("./more-foods.json")`, `Promise.resolve({ default: ${viaFs("more-foods.json")} })`));
fs.writeFileSync(path.join(tmp, "dish.js"), fs.readFileSync(path.join(B, "dish.js"), "utf8"));
fs.writeFileSync(path.join(tmp, "combos.js"), fs.readFileSync(path.join(B, "combos.js"), "utf8"));
// a tiny localStorage for remember()/ensurePlateFoods()
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };

const L = await import(pathToFileURL(path.join(tmp, "lib.js")).href);
const Wd = await import(pathToFileURL(path.join(tmp, "world.js")).href);
const D = await import(pathToFileURL(path.join(tmp, "dish.js")).href);
const F = await import(pathToFileURL(path.join(ROOT, "functions/_lib/dish.js")).href);

let fail = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.log("FAIL", msg); } };

// the pantry browser: shelves, diet filter, search, and our own dishes splitting into registered ingredients
{
  const sa = await Wd.browsePantry({ shelf: "southasia", limit: 30 });
  ok(sa.list.length === 30 && sa.total > 300, "South Asian shelf");
  const v = await Wd.browsePantry({ shelf: "american", diet: "v", limit: 200 });
  ok(v.total > 0 && v.list.every((x) => x.d === "v"), "vegan filter holds only vegan marks");
  ok((await Wd.browsePantry({ shelf: "american", diet: "l" })).total >= v.total, "vegetarian includes vegan");
  for (const [q, want] of [["jollof", "rel:jollof-rice"], ["banh mi", "rel:banh-mi"], ["tater tots", "fndds:71505000"], ["shawarma", "rel:shawarma-chicken"], ["pulled pork", "sr:173344"]]) {
    const r = await Wd.browsePantry({ q }); ok(r.list[0]?.f.k === want, `${q} -> ${r.list[0]?.f.k} (${r.list[0]?.f.name})`);
  }
  const hit = (await Wd.searchWorldOnly("momo chicken", 1))[0];
  ok(hit?.dish?.ingredients.every((x) => L.food(x.k)), "a dish registers its ingredients");
  const sum = hit.dish.ingredients.reduce((a, x) => a + (L.food(x.k).n.energy * x.grams) / 100, 0), whole = (hit.n.energy * hit.p[0][1]) / 100;
  ok(Math.abs(sum - whole) / whole < 0.02, `split energy ${sum} = dish energy ${whole}`);
  ok((await Wd.ensureFoods(["sr:173344", "rel:seitan"])).length >= 0 && L.food("sr:173344") && L.food("rel:seitan"), "saved plates reload sr: and rel: foods");
}
const near = (a, b, tol = 0.01) => Math.abs(a - b) <= Math.abs(b) * tol + 0.05;

// --- world search
const has = async (q, re) => { const hits = await Wd.searchWorld(q, 6); const ok2 = hits.some((f) => re.test(f.name)); if (!ok2) console.log("  hits for", q, hits.map((f) => f.name)); return ok2; };
ok(await has("chicken biryani", /biryani with chicken/i), "FNDDS: chicken biryani");
ok(await has("pad thai", /pad thai/i), "FNDDS: pad thai");
ok(await has("idli", /idli/i), "FNDDS: idli");
ok(await has("pho", /pho/i), "FNDDS: pho");
ok(await has("rajma", /rajmah/i), "IFCT local name: rajma");
ok(await has("poha", /rice flakes/i), "IFCT local name: poha");
ok(await has("paneer", /paneer/i), "IFCT: paneer");
ok((await Wd.searchWorld("rice", 3))[0].k === "rice", "core foods rank first");
// spoken world dishes: a miss is looked up in the world pantry (registered), then the words are read again
{
  const said = "2 idli and a bowl of sambar";
  const first = L.interpret(said, [], {});
  for (const m of first.misses) await Wd.searchWorldOnly(L.phraseName(m) || m, 1);
  const again = L.interpret(said, [], {});
  const [idli, sambar] = again.items;
  ok(idli && idli.q === 2 && idli.unit === "p:item" && sambar && sambar.unit === "cup", "2 idli = 2 items; a bowl of sambar = 1 cup: " + JSON.stringify(again.items.map((i) => [i.q, i.unit])));
  ok(again.items.length === 2 && !again.misses.length, "spoken world dishes land after the lookup: " + again.items.map((i) => L.food(i.k)?.name).join(" + "));
}
const biryani = (await Wd.searchWorld("chicken biryani", 1))[0];
ok(L.food(biryani.k) === biryani && /fdc\.nal\.usda\.gov\/food-details\/\d+/.test(L.citeOf(biryani).url), "world hit registered with a USDA link");
ok(L.gramsOf(biryani, 1, "cup") > 100, "FNDDS cup weight usable");

// --- a dal recipe: per-serving numbers = sum of USDA ingredient values / 4
const recipe = `Weeknight dal
Serves 4

Ingredients:
- 1 cup lentils
- 2 tbsp ghee
- 1 medium onion, finely chopped
- 2–3 tomatoes
- salt to taste
- a pinch of turmeric

Method:
1. Cook the lentils until soft, about 20 minutes, then temper with ghee and onion.`;
const p = await D.parseRecipe(recipe);
ok(p.name === "Weeknight dal" && p.serves === 4, `name/serves ${p.name}/${p.serves}`);
const counted = p.lines.filter((l) => !l.skip);
ok(counted.length === 4, `4 counted lines, got ${counted.map((l) => l.text).join(" | ")}`);
ok(p.lines.some((l) => l.skip && /to taste/i.test(l.raw)), "to taste skipped");
ok(p.lines.some((l) => l.skip && /pinch/i.test(l.raw)), "pinch skipped");
const tom = p.lines.find((l) => /tomato/.test(l.raw));
ok(tom.match?.k === "tomato" && near(tom.q, 2.5) && /range/i.test(tom.note), `range midpoint ${tom.q} ${tom.note}`);
ok(!p.lines.some((l) => /cook the lentils/i.test(l.raw)), "method text ignored");
const dish = D.makeDish(p);
const want = {};
for (const key of ["energy", "protein", "iron", "fiber"]) {
  want[key] = counted.reduce((a, l) => a + (l.match.n[key] * l.grams) / 100, 0) / 4;
}
const serving = dish.p.find(([l]) => l === "serving")[1];
const t = L.totals([{ k: dish.k, q: 1, unit: "p:serving" }]);
for (const key of Object.keys(want)) ok(near(t[key], want[key], 0.005), `per serving ${key}: ${t[key].toFixed(2)} vs ${want[key].toFixed(2)}`);
ok(near(serving * 4, counted.reduce((a, l) => a + l.grams, 0), 0.002), "serving = total / 4");

// --- a recipe line only the world pantry knows, with grams in brackets
const p2 = await D.parseRecipe("Paneer bowl\n200 g paneer\n1 cup poha (100 g)\n1 tsp garam masala");
const pan = p2.lines.find((l) => /paneer/.test(l.raw));
ok(pan.match?.k?.startsWith("ifct:") && near(pan.grams, 200), `paneer 200 g from IFCT (${pan.match?.k} ${pan.grams})`);
const poha = p2.lines.find((l) => /poha/.test(l.raw));
ok(poha.match && near(poha.grams, 100), `poha uses the (100 g) given: ${poha.grams}`);
ok(p2.unmatched >= 0, "unmatched counted");

// --- share code round trip
const code = D.encodeDish(dish);
const back = await D.decodeDish(code);
ok(back && back.k === dish.k && near(back.n.energy, dish.n.energy, 0.001), "dish share code round trip");
ok((await D.decodeDish("not-a-code")) === null, "bad dish code -> null");

// --- /api/dish helpers: input validation and reply parsing never pass numbers through
ok(F.parseDishRequest({ name: "  my mum's sambar\u0007 " }).name === "my mum's sambar", "request cleaned");
ok(F.parseDishRequest({ name: "1" }).error, "too short rejected");
ok(F.parseDishRequest({ name: "x".repeat(500) }).name.length === F.MAX_NAME, "length capped");
const good = F.parseDishReply('{"dish":"Sambar","serves":4,"ingredients":["1 cup toor dal","2 tbsp tamarind pulp","Protein: 12 g","1 cup mixed vegetables"],"unknown":false}');
ok(good.serves === 4 && good.ingredients.length === 3 && !good.ingredients.some((s) => /protein/i.test(s)), "reply: nutrient lines dropped");
ok(F.parseDishReply('{"unknown":true}').unknown, "reply: unknown");
ok(F.parseDishReply("sorry, I can't").unknown, "reply: prose -> unknown");
ok(F.parseDishReply('{"dish":"X","serves":99,"ingredients":["1 cup rice","1 cup dal"]}').serves === 12, "serves clamped");

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
