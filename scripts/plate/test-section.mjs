#!/usr/bin/env node
// Every food stays on its own section of the plate (src/plate/build/section.js, lib.js zoneOf / spotFor).
//   node scripts/plate/test-section.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const BUILD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src/plate/build");

// lib.js and world.js import JSON the Vite way; run temp copies that Node can load, so registration is the app's own.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relish-section-"));
const json = (n) => JSON.stringify(pathToFileURL(path.join(BUILD, n)).href);
for (const file of ["lib.js", "section.js", "world.js"]) {
  const src = fs.readFileSync(path.join(BUILD, file), "utf8")
    .replace(/from "\.\/(foods\.json)";/g, (_, n) => `from ${json(n)} with { type: "json" };`)
    .replace(/import\("\.\/([\w-]+\.json)"\)/g, (_, n) => `import(${json(n)}, { with: { type: "json" } })`);
  fs.writeFileSync(path.join(tmp, file), src);
}
fs.writeFileSync(path.join(tmp, "package.json"), '{"type":"module"}');
const load = (f) => import(pathToFileURL(path.join(tmp, f)).href);
const L = await load("lib.js"), S = await load("section.js"), W = await load("world.js");
const world = await W.loadWorld();
await W.ensureFoods(world.foods.map((f) => f.k));
fs.rmSync(tmp, { recursive: true, force: true });

const foods = [...L.FOODS, ...world.foods.map((f) => L.food(f.k))];
const failures = [];
const fail = (msg) => failures.push(msg);
if (foods.some((f) => !f)) fail("some world foods did not register");

const counts = {};
for (const f of foods) { const z = L.zoneOf(f); counts[z] = (counts[z] || 0) + 1; }
console.log(`${foods.length} foods (${L.FOODS.length} core, ${world.foods.length} world)`);
console.log("per section:", counts);

// ---------- (a) the section fits what the food is ----------
// 1. the food's own group against its section
const ALLOWED = {
  veg: ["veg"], fruit: ["fruit", "drink"], grain: ["grains"], pulse: ["protein"], nut: ["protein"], protein: ["protein"],
  dairy: ["dairy", "protein"], fat: ["oil"], extra: ["extra", "drink", "center"],
};
// 2. the food's name (its head: the text before the first comma) against the plate section it lands in
const words = (s) => new RegExp(`\\b(${s})\\b`, "i");
const VEG = words("carrots?|broccoli|cauliflower|spinach|kale|lettuce|cabbages?|onions?|celery|cucumbers?|zucchini|eggplants?|brinjal|okra|radish(es)?|turnips?|beets?|asparagus|mushrooms?|pumpkins?|squash|tomato(es)?|peppers?|gourds?|greens|leaves|sweet ?potato(es)?");
const FRUIT = words("apples?|bananas?|oranges?|mango(es)?|grapes?|grapefruit|(straw|blue|rasp|black|cran|goose|mul|elder)berr(y|ies)|berries|melons?|watermelon|cantaloupe|pineapples?|papayas?|peach(es)?|pears?|plums?|cherr(y|ies)|apricots?|figs?|kiwi|guavas?|lychees?|pomegranates?|raisins?|dates?");
const MEAT = words("beef|pork|chicken|turkey|lamb|mutton|goat|veal|fish|salmon|tuna|shrimp|prawns?|crab|sausages?|bacon|ham|meat");
const GRAIN = words("rice|bread|pasta|noodles?|roti|chapati|naan|tortillas?|cereals?|oats?|oatmeal|flour|crackers?|bagels?|muffins?");
const POTATO = words("potato(es)?");
const CLASH = { fruit: [VEG, MEAT, GRAIN, POTATO], veg: [FRUIT, MEAT, GRAIN, POTATO], grains: [VEG, FRUIT, MEAT], protein: [VEG, FRUIT, GRAIN] };
// Read by hand: the name looks wrong, the section is right. [why, section, name pattern]
const FINE = [
  ["sweet potato is not a 'potato' on the Healthy Eating Plate; it counts as a vegetable", "veg", /sweet ?potato/i],
  ["pumpkin seeds are a nut/seed", "protein", /^Pumpkin seeds/],
  ["bitter and winter melon are cooked as vegetables", "veg", /^(Bitter melon|Winter melon|Balsam-pear)/],
  ["green mango and unripe papaya in IFCT's 'Other Vegetables'", "veg", /^(Mango, green, raw|Papaya, raw)$/],
  ["a vegetable or mushroom despite the word", "veg", /^(Greens with ham|Chicken mushroom|Grape leaves)/],
  ["the potato from a stew, or potato stewed with tomatoes", "grains", /^(Potato from|Stewed potatoes)/],
  ["a protein dish or legume flour", "protein", /^(Egg casserole|Beans and tomatoes|Pork sausage rice|(Peanut|Soy) flour|Chickpea flour)/],
  ["a baking mix", "grains", /Muffin Mix/],
  ["a sea animal, not a cucumber", "protein", /^Sea cucumber/],
  ["core list files it with the starches (builder-spec.mjs HEP); the world tables file sweet potato as veg", "grains", /^Sweet potato, baked$/],
];
// vegetables, fruits and meats named at the start of a food that is not on the plate at all (middle or beside it)
const OFF_PLATE = ["center", "extra", "oil", "drink", "dairy"];
// mis-assignments found once and fixed in the build scripts: they must stay fixed
const FIXED = [
  [/^Fish, herring eggs on giant kelp/, "protein"], [/^Cheese puffs/, "extra"], [/^Butterbur/, "veg"], [/cellophane|^Vermicelli, made from soy/i, "grains"],
  [/^Carob flour/, "extra"], [/^Egg rolls/, "center"], [/^(SILK .*(soymilk|soy yogurt|Creamer)|Soymilk)/, "dairy"], [/^Nuts, coconut water/, "drink"],
  [/^Nuts, coconut (cream|milk)/, "oil"], [/^Melon, banana/, "fruit"], [/^Lambsquarters/, "veg"], [/^Fish, salmon.*\(Alaska Native\)/, "protein"],
];

const suspects = [], judged = [], offPlate = [];
// group and section differ on purpose (builder-spec.mjs HEP, or the build script's oil rule)
const BY_DESIGN = [["extra", "veg", /^(Tomato soup|Minestrone soup)$/], ["fruit", "extra", /^Lemon juice$/], ["extra", "oil", /^Oil, walrus/]];
for (const f of foods) {
  const z = L.zoneOf(f), head = f.name.split(",")[0];
  if (BY_DESIGN.some(([g, zz, re]) => g === f.g && zz === z && re.test(f.name))) judged.push({ f, z, why: "set this way in the build" });
  else if (!(ALLOWED[f.g] || []).includes(z)) suspects.push({ f, z, why: "group" });
  else if (CLASH[z]?.some((re) => re.test(head))) {
    const ok = FINE.find(([, zz, re]) => zz === z && re.test(f.name));
    if (ok) judged.push({ f, z, why: ok[0] });
    else suspects.push({ f, z, why: "name" });
  }
  if (OFF_PLATE.includes(z) && f.g === "extra" && (VEG.test(head) || FRUIT.test(head))) offPlate.push({ f, z });
}
for (const [re, zone] of FIXED) {
  const hits = foods.filter((f) => re.test(f.name));
  if (!hits.length) fail(`(a) no food matches ${re}`);
  for (const f of hits) if (L.zoneOf(f) !== zone) fail(`(a) ${f.name} (${f.k}) is on ${L.zoneOf(f)}, should be ${zone}`);
}
const line = ({ f, z, why }) => `  [${z}] ${f.name}  (${f.k}, g=${f.g}, hep=${f.hep})${why ? "  " + why : ""}`;
console.log(`\nsuspicious by group or name: ${suspects.length}`);
for (const s of suspects) console.log(line(s));
console.log(`\nlooked suspicious, judged right: ${judged.length}`);
if (process.argv.includes("--all")) for (const s of judged) console.log(line(s));
console.log(`named like produce but off the four sections (dishes, sauces, drinks; --all lists them): ${offPlate.length}`);
if (process.argv.includes("--all")) for (const s of offPlate) console.log(line(s));
for (const s of suspects) fail(`(a) ${line(s).trim()}`);

// ---------- geometry ----------
const R = S.SECTION_R, EPS = 0.002;
/** Is a disc of radius r (plate units) at (x, y) (0..1 coordinates) wholly inside the section? */
function inside(p, zone, r = 0) {
  const z = L.PLATE_ZONES[zone], X = (p.x - 0.5) * 2, Y = (p.y - 0.5) * 2, d = Math.hypot(X, Y);
  if (!Number.isFinite(d) || d + r > R + EPS) return false;
  const a = ((Math.atan2(X, -Y) * 180) / Math.PI + 360) % 360;
  if (!(a >= z.a0 && a <= z.a1)) return false;
  return [z.a0, z.a1].every((edge) => {
    const off = (Math.abs(((a - edge + 540) % 360) - 180) * Math.PI) / 180;
    return (off >= Math.PI / 2 ? d : d * Math.sin(off)) >= r - EPS;
  });
}
const beside = (p, zone) => L.PLATE_SIDES[zone].spots.some(([x, y]) => Math.abs(p.x - x) < EPS && Math.abs(p.y - y) < EPS);
const middle = (p) => Math.hypot(p.x - 0.5, p.y - 0.5) <= 0.1 + EPS;
const placed = (p, zone) => (L.PLATE_ZONES[zone] ? inside(p, zone) : L.PLATE_SIDES[zone] ? beside(p, zone) : zone === "center" && middle(p));

// ---------- (b) spotFor, on an empty and on a crowded plate ----------
// crowded: 40 items (the share code's limit) as spotFor itself places them, then a full grid covering every section
const crowded = [];
for (let i = 0; i < 40; i++) { const f = L.FOODS[(i * 7) % L.FOODS.length]; crowded.push({ k: f.k, ...L.spotFor(crowded, f) }); }
const packed = [...crowded];
for (let x = 0; x <= 1.0001; x += 0.04) for (let y = 0; y <= 1.0001; y += 0.04) packed.push({ x, y });
let spots = 0;
for (const f of foods) {
  const z = L.zoneOf(f);
  for (const [label, items] of [["empty", []], ["crowded", crowded], ["packed", packed]]) {
    const p = L.spotFor(items, f);
    spots++;
    if (!placed(p, z)) fail(`(b) spotFor on ${label} plate left ${f.name} (${f.k}) outside ${z}: ${JSON.stringify(p)}`);
  }
}
// filling one section with the same food, one after another
for (const z of new Set(Object.keys(counts))) {
  const f = foods.find((x) => L.zoneOf(x) === z), items = [];
  for (let i = 0; i < 40; i++) {
    const p = L.spotFor(items, f);
    if (!placed(p, z)) { fail(`(b) item ${i + 1} of ${f.name} left ${z}`); break; }
    items.push({ k: f.k, ...p });
  }
}
console.log(`\n(b) spotFor placements checked: ${spots}`);

// ---------- (c) inSection keeps any dropped point inside ----------
// inSection depends only on the section, so each section is checked once: a grid over the plate (and a little beyond)
let drops = 0;
for (const zone of Object.keys(L.PLATE_ZONES)) {
  let bad = 0;
  for (let r = 0.02; r <= 0.5001; r += 0.02) {
    const fit = Math.min(r, S.fitRadius(zone));
    for (let i = -10; i <= 110; i++) for (let j = -10; j <= 110; j++) {
      const p = S.inSection(i / 100, j / 100, zone, r);
      drops++;
      if (!inside(p, zone, fit) && bad++ < 3) fail(`(c) inSection(${i / 100}, ${j / 100}, ${zone}, ${r.toFixed(2)}) -> ${JSON.stringify(p)}`);
    }
  }
  if (bad > 3) fail(`(c) ${zone}: ${bad} points outside in all`);
}
// the sections must not overlap and must go all the way round
const arcs = Object.values(L.PLATE_ZONES).map((z) => [z.a0, z.a1]).sort((a, b) => a[0] - b[0]);
if (arcs[0][0] !== 0 || arcs.at(-1)[1] !== 360 || arcs.some((a, i) => i && a[0] !== arcs[i - 1][1])) fail("(c) sections overlap or leave a gap");
console.log(`(c) inSection drops checked: ${drops}`);

console.log(failures.length ? `\nFAIL: ${failures.length}` : "\nPASS");
for (const m of failures.slice(0, 40)) console.log("  " + m);
process.exit(failures.length ? 1 : 0);
