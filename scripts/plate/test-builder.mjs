#!/usr/bin/env node
// Tests the plate builder engine (src/plate/build/lib.js): the typed/spoken parser, unit -> grams, totals against
// hand-checked USDA values, the shopping-list conversion and the share code round trip.
//   node scripts/plate/test-builder.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
// lib.js imports foods.json the Vite way; load it into a temp module Node can run.
const src = fs.readFileSync(path.join(ROOT, "src/plate/build/lib.js"), "utf8")
  .replace(/import DATA from "\.\/foods\.json";/, `const DATA = ${fs.readFileSync(path.join(ROOT, "src/plate/build/foods.json"), "utf8")};`);
const tmp = path.join(os.tmpdir(), `relish-builder-${process.pid}.mjs`);
fs.writeFileSync(tmp, src);
const L = await import(pathToFileURL(tmp).href);
fs.unlinkSync(tmp);

let fail = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.log("FAIL", msg); } };
const near = (a, b, tol = 0.02) => Math.abs(a - b) <= Math.abs(b) * tol + 0.5;

// --- parser: [text, [[key, q, unit], ...]]
const CASES = [
  ["1 cup rice, 2 tbsp black beans", [["rice", 1, "cup"], ["black-beans", 2, "tbsp"]]],
  ["half a cup of dal and a banana", [["lentils", 0.5, "cup"], ["banana", 1, "p:medium"]]],
  ["two rotis with one and a half cups of chana", [["roti", 2, "p:piece"], ["chickpeas", 1.5, "cup"]]],
  ["1/2 cup oats + 1 tbsp honey + 1 cup milk", [["oats", 0.5, "cup"], ["honey", 1, "tbsp"], ["milk", 1, "cup"]]],
  ["150g chicken breast", [["chicken-breast", 150, "g"]]],
  ["2 eggs", [["egg", 2, "p:large"]]],
  ["a large apple", [["apple", 1, "p:large"]]],
  ["1½ cups brown rice", [["brown-rice", 1.5, "cup"]]],
  ["I had 3 oz salmon and some spinach", [["salmon", 3, "oz"], ["spinach", 0.5, "cup"]]],
  ["2 slices wholewheat bread, 1 tbsp peanut butter", [["wholewheat-bread", 2, "p:slice"], ["peanut-butter", 1, "tbsp"]]],
  ["1 tsp ghee", [["ghee", 1, "tsp"]]],
  ["a cup of dahi", [["yogurt", 1, "cup"]]],
  ["2 cloves garlic", [["garlic", 2, "p:clove"]]],
  ["2 tomatoes, 1 onion", [["tomato", 2, "p:medium whole"], ["onion", 1, "p:medium"]]],
  // the way speech recognition writes what people say
  ["a cup of rice and two tablespoons of black beans", [["rice", 1, "cup"], ["black-beans", 2, "tbsp"]]],
  ["I had one and a half cups of milk and a medium apple", [["milk", 1.5, "cup"], ["apple", 1, "p:medium"]]],
  ["three rotis, a bowl of dal", [["roti", 3, "p:piece"], ["lentils", 1, "cup"]]],
];
for (const [text, want] of CASES) {
  const { items } = L.parse(text);
  const got = items.map((i) => [i.k, +i.q.toFixed(3), i.unit]);
  ok(JSON.stringify(got) === JSON.stringify(want), `parse "${text}": got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
}
ok(L.parse("1 cup of unobtainium").misses.length === 1, "unknown food is reported as a miss");

// --- live speech: phrases close when the next amount starts; the open phrase stays pending
const ks = (r) => r.items.map((i) => [i.k, +i.q.toFixed(3), i.unit]);
let r1 = L.interpret("one cup rice one bowl of tomato", [], { final: false, session: "s" });
ok(JSON.stringify(ks(r1)) === JSON.stringify([["rice", 1, "cup"]]) && r1.pending === "one bowl of tomato", `live 1: ${JSON.stringify(ks(r1))} pending "${r1.pending}"`);
let r2 = L.interpret("one cup rice one bowl of tomato soup", [], { final: true, session: "s" });
ok(JSON.stringify(ks(r2)) === JSON.stringify([["rice", 1, "cup"], ["tomato-soup", 1, "cup"]]), `live 2: ${JSON.stringify(ks(r2))}`);
ok(r1.items[0].id === r2.items[0].id, "ids stay stable as the transcript grows");
let r3 = L.interpret("one cup rice one bowl of tomato soup oh no sorry not tomato soup I meant dal", [], { session: "s" });
ok(JSON.stringify(ks(r3)) === JSON.stringify([["rice", 1, "cup"], ["lentils", 1, "cup"]]), `correction: ${JSON.stringify(ks(r3))}`);
let r4 = L.interpret("a cup of pasta, no sorry, two cups of rice instead", [], {});
ok(JSON.stringify(ks(r4)) === JSON.stringify([["rice", 2, "cup"]]), `instead: ${JSON.stringify(ks(r4))}`);
const base = L.interpret("1 cup rice, 1 cup dal, a banana", [], { session: "b" }).items;
const chk = (text, want) => { const r = L.interpret(text, base, { session: "e" }); ok(JSON.stringify(ks(r)) === JSON.stringify(want), `"${text}": ${JSON.stringify(ks(r))}`); };
chk("make the rice two cups", [["rice", 2, "cup"], ["lentils", 1, "cup"], ["banana", 1, "p:medium"]]);
chk("the dal should be half a cup", [["rice", 1, "cup"], ["lentils", 0.5, "cup"], ["banana", 1, "p:medium"]]);
chk("actually two", [["rice", 1, "cup"], ["lentils", 1, "cup"], ["banana", 2, "p:medium"]]);
chk("scratch that", [["rice", 1, "cup"], ["lentils", 1, "cup"]]);
chk("take off the rice", [["lentils", 1, "cup"], ["banana", 1, "p:medium"]]);
chk("double the dal", [["rice", 1, "cup"], ["lentils", 2, "cup"], ["banana", 1, "p:medium"]]);
chk("not the banana, an apple", [["rice", 1, "cup"], ["lentils", 1, "cup"], ["apple", 1, "p:medium"]]);
chk("clear the plate", []);

// --- Healthy Eating Plate shares by volume
const hp = L.hepPlate([{ k: "broccoli", q: 1, unit: "cup" }, { k: "brown-rice", q: 0.5, unit: "cup" }, { k: "salmon", q: 3, unit: "oz" }, { k: "olive-oil", q: 1, unit: "tbsp" }]);
ok(Math.abs(hp.parts.produce.all + hp.parts.grains.all + hp.parts.protein.all - 1) < 1e-9, "shares sum to 1");
ok(hp.parts.produce.all > hp.parts.grains.all && hp.side.length === 1 && hp.estimated, "broccoli biggest; oil beside the plate; salmon volume estimated");
ok(L.hepPlate([{ k: "potato", q: 1, unit: "cup" }]).parts.grains.counts === 0, "potatoes do not count");
const ms = L.macroSplit(L.food("olive-oil"));
ok(ms.fat > 0.99, "oil is fat");

// --- search
ok(L.search("chawal")[0]?.k === "rice", "search alias chawal -> rice");
ok(L.search("tomatoes")[0]?.k === "tomato", "search plural");
ok(L.search("pb")[0]?.k === "peanut-butter", "search pb");

// --- grams + energy against USDA (hand-checked): 1 cup cooked white rice = 158 g, 130 kcal/100 g -> 205 kcal
const rice = L.food("rice");
ok(near(L.gramsOf(rice, 1, "cup"), 158, 0.005), "1 cup rice = 158 g (USDA weighed)");
const t = L.totals([{ k: "rice", q: 1, unit: "cup" }, { k: "olive-oil", q: 1, unit: "tbsp" }]);
// olive oil: 1 tbsp = 13.5 g (USDA), 884 kcal/100 g -> 119 kcal
ok(near(t.energy, 205.4 + 119.3, 0.01), `rice + oil energy ${t.energy.toFixed(1)}`);
ok(near(t.kj, t.energy * 4.184, 0.001), "kJ");
ok(Math.abs(t.share.protein + t.share.carbs + t.share.fat - 1) < 1e-9, "shares sum to 1");

// --- shopping list: 1 cup cooked rice -> dry by energy balance (130/365 x 158 g = 56 g)
const shop = L.shoppingList([{ k: "rice", q: 1, unit: "cup" }], 1);
const line = shop[0].lines[0];
ok(line.name === "White rice (dry)" && near(line.g, 158 * 130 / 365, 0.02), `dry rice ${line.g.toFixed(1)} g`);
const shop4 = L.shoppingList([{ k: "rice", q: 1, unit: "cup" }, { k: "rice", q: 0.5, unit: "cup" }], 4);
ok(shop4[0].lines.length === 1 && near(shop4[0].lines[0].g, 1.5 * 4 * 158 * 130 / 365, 0.02), "merges and scales by serves");

// --- recipe has steps and every ingredient
const r = L.recipe([{ k: "rice", q: 1, unit: "cup" }, { k: "broccoli", q: 0.5, unit: "cup" }, { k: "tomato", q: 1, unit: "p:medium whole" }], 2);
ok(r.ingredients.length === 3 && r.steps.length >= 3, "recipe built");
ok(r.ingredients[0].amount === "2 cups", `scaled amount ${r.ingredients[0].amount}`);

// --- share code round trip
const plate = { name: "Dal | rice night", serves: 3, items: [{ k: "lentils", q: 1, unit: "cup", x: 0.3, y: 0.6 }, { k: "rice", q: 0.75, unit: "cup", x: 0.7, y: 0.4 }] };
const back = L.decodePlate(L.encodePlate(plate));
ok(back && back.serves === 3 && back.items.length === 2 && back.items[1].q === 0.75 && back.items[0].x === 0.3, "share round trip");
ok(L.decodePlate("garbage!!") === null, "bad share code -> null");

// --- every food has an energy value, at least one non-gram unit, and a sourced id
for (const f of L.FOODS) {
  ok(Number.isFinite(f.n.energy), `${f.k} energy`);
  ok(Number.isInteger(f.fdc), `${f.k} fdc id`);
  const d = L.defaultAmount(f);
  ok(L.gramsOf(f, d.q, d.unit) > 0, `${f.k} default amount`);
}

// --- speech robustness: run-together numbers, pauses, words nobody could place
{
  const I = (t, base = [], final = true) => L.interpret(t, base, { final, session: "r" });
  const k = (r) => r.items.map((i) => `${i.k}:${i.q}:${i.unit}`).join(" ");
  let r = I("1923 cups rice");
  ok(k(r) === "rice:1:cup" && r.doubts.length === 1 && r.doubts[0].heard === 1923, "1923 cups rice -> the usual cup, reported");
  r = I("9999 g chicken breast");
  ok(r.items[0]?.q !== 9999 && r.doubts.length === 1, "9999 g chicken -> not used");
  ok(I("200 g chicken breast").doubts.length === 0, "200 g chicken is fine");
  ok(I("12 eggs").doubts.length === 0 && I("12 eggs").items[0].q === 12, "12 eggs is fine");
  r = I("make the rice 500 cups", I("1 cup rice").items);
  ok(r.items[0].q === 1 && r.doubts.length === 1, "an implausible edit is skipped");
  r = I("blah blah blah | one cup rice");
  ok(k(r) === "rice:1:cup" && r.misses.length === 1, "a pause separates nonsense from the next food");
  r = I("blah blah blah one cup rice");
  ok(k(r) === "rice:1:cup" && r.misses.length === 0, "nonsense before an amount + food is skipped");
  ok(k(I("one cup | rice")) === "rice:1:cup", "a pause after a bare amount keeps it with the food");
  ok(k(I("one cup of | rice")) === "rice:1:cup", "a pause after 'of' keeps the phrase");
  ok(k(I("one cup rice | two eggs")) === "rice:1:cup egg:2:p:large", "pause between two foods");
  r = I("one cup rice | two", [], false);
  ok(k(r) === "rice:1:cup" && r.pending === "two", "interim: committed before the pause, open after it");
  ok(k(I("one cup rice | oh no sorry | i meant lentils")) === "lentils:1:cup", "corrections across pauses");
  ok(k(I("two eggs | and toast")) .startsWith("egg:2"), "joiner after a pause");
}
console.log(`${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
