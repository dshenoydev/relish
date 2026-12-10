#!/usr/bin/env node
// Tests combining plate foods into dishes and splitting them back (src/plate/build/combos.js + interpret()).
//   node scripts/plate/test-combos.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const B = path.join(ROOT, "src/plate/build");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relish-combos-"));
fs.writeFileSync(path.join(tmp, "foods.json"), fs.readFileSync(path.join(B, "foods.json")));
fs.writeFileSync(path.join(tmp, "lib.js"), fs.readFileSync(path.join(B, "lib.js"), "utf8").replace(/import DATA from "\.\/foods\.json";/,
  `const DATA = JSON.parse((await import("node:fs")).readFileSync(new URL("./foods.json", import.meta.url), "utf8"));`));
fs.writeFileSync(path.join(tmp, "combos.js"), fs.readFileSync(path.join(B, "combos.js"), "utf8"));
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const L = await import(pathToFileURL(path.join(tmp, "lib.js")).href);
const C = await import(pathToFileURL(path.join(tmp, "combos.js")).href);

let fail = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.log("FAIL", msg); } };
const keys = (items) => items.map((i) => i.k);
const run = (text, base = []) => L.interpret(text, base, { final: true, session: "s" });

// --- the table: every food and unit exists, no name collides with a plate food's own name or alias
const foodNames = new Set(L.FOODS.flatMap((f) => [f.name, ...f.aka]).map((s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()));
for (const c of C.COMBOS) {
  for (const g of c.need) for (const k of g.split("|")) ok(L.food(k), `${c.id}: need food ${k}`);
  for (const k of (c.also || "").split("|").filter(Boolean)) ok(L.food(k), `${c.id}: also food ${k}`);
  for (const [k, , unit] of c.split) {
    ok(L.food(k), `${c.id}: split food ${k}`);
    if (L.food(k) && unit) ok(L.unitsFor(L.food(k)).some((u) => u.id === unit), `${c.id}: ${k} measured in ${unit}`);
  }
  // its own split makes the dish
  const its = C.comboItems(c).map((x, i) => ({ id: "i" + i, ...x, x: 0.5, y: 0.5 }));
  ok(C.combosOn(its).some((m) => m.combo.id === c.id) || C.combosOn(its).some((m) => C.COMBOS.find((o) => o.id === m.combo.id) && m.ids.length >= its.length),
    `${c.id}: its own ingredients make it`);
  for (const a of [c.name, ...c.aka]) ok(!foodNames.has(a.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()), `${c.id}: "${a}" is a food's own name`);
}

// --- matching
const plate = (...ks) => ks.map((k, i) => ({ id: "p" + i, k, ...L.defaultAmount(L.food(k)), x: 0.3 + i * 0.1, y: 0.5 }));
{
  const p = plate("rice", "lentils", "ghee", "broccoli");
  const m = C.combosOn(p);
  ok(m[0]?.combo.id === "dal-chawal", "rice + lentils + ghee → dal chawal");
  ok(m[0]?.ids.length === 3 && !m[0].ids.includes("p3"), "ghee joins, broccoli doesn't");
}
ok(!C.combosOn(plate("rice", "broccoli")).length, "rice + broccoli: nothing");
ok(C.combosOn(plate("milk", "oats")).some((m) => m.combo.id === "porridge"), "glass of milk + oatmeal → porridge");
ok(C.combosOn(plate("tomato", "cucumber", "feta", "lettuce")).every((m) => m.combo.id !== "green-salad"), "greek salad swallows the green salad on the same foods");
ok(C.combosOn(plate("apple", "banana")).some((m) => m.combo.id === "fruit-salad"), "two different fruits → fruit salad");
ok(!C.combosOn(plate("apple")).length, "one fruit: nothing");
ok(C.combosOn(plate("egg", "tomato", "onion")).length >= 2, "egg + tomato + onion: more than one dish (each its own colour)");
ok(new Set(C.combosOn(plate("egg", "tomato", "onion")).map((m) => m.color)).size === C.combosOn(plate("egg", "tomato", "onion")).length, "distinct colours");

// --- combine keeps the plate's own amounts
{
  const p = plate("rice", "lentils", "ghee");
  p[0].q = 2; p[0].unit = "cup";
  const before = L.totals(p);
  const m = C.combosOn(p)[0];
  const r = C.combine(p, m);
  ok(r.items.length === 1 && r.items[0].k.startsWith("dish:"), "combine → one dish item");
  ok(L.food(r.items[0].k).name === "Dal chawal" && L.food(r.items[0].k).e === "🍛", "dish name and emoji");
  const after = L.totals(r.items);
  ok(Math.abs(after.energy - before.energy) < 0.5 && Math.abs(after.protein - before.protein) < 0.05 && Math.abs(after.fiber - before.fiber) < 0.05, "same energy, protein and fibre after combining");
  ok(Math.abs(L.hepPlate(r.items).parts.grains.all - L.hepPlate(p).parts.grains.all) < 1e-6, "healthy plate view reads the dish's ingredients");
  // split back
  const s = C.splitDish(r.items, r.items[0].id);
  ok(s && keys(s.items).join() === "rice,lentils,ghee", "split → the same foods");
  ok(Math.abs(s.items[0].q - 2) < 1e-6 && s.items[0].unit === "cup", "split keeps 2 cups of rice");
  // half a serving on the plate splits to half amounts
  const half = C.splitDish([{ ...r.items[0], q: 0.5 }], r.items[0].id);
  ok(Math.abs(half.items[0].q - 1) < 1e-6, "half the dish → 1 cup rice");
  // shopping list lists the ingredients, not the dish
  const shop = L.shoppingList(r.items).flatMap((g) => g.lines.map((l) => l.name));
  ok(shop.some((x) => /rice/i.test(x)) && shop.some((x) => /lentil/i.test(x)) && !shop.some((x) => /dal chawal/i.test(x)), "shopping list = ingredients");
}

// --- speech: a dish name lands as ingredients
{
  const r = run("dal chawal");
  ok(keys(r.items).join() === "rice,lentils,ghee", "\"dal chawal\" → rice, lentils, ghee");
  ok(r.done[0]?.kind === "dish", "reported as a dish");
  ok(r.items.every((i) => i.from === "dal-chawal"), "items remember the dish");
  const r2 = run("make the rice two cups", r.items);
  ok(r2.items.find((i) => i.k === "rice").q === 2, "then: make the rice two cups");
}
ok(keys(run("two plates of shakshuka").items).filter((k) => k === "egg").length === 1 && run("two plates of shakshuka").items.find((i) => i.k === "egg").q === 4, "two plates of shakshuka → 4 eggs");
ok(keys(run("rice and beans").items).join() === "rice,black-beans,onion,salsa", "\"rice and beans\" stays one dish");
ok(keys(run("mac and cheese, a banana").items).join() === "pasta,cheddar,milk,butter,banana", "mac and cheese, then a banana");
ok(keys(run("1 cup rice and 1 cup black beans").items).join() === "rice,black-beans", "\"1 cup rice and 1 cup black beans\" is two foods");
ok(keys(run("a greek salad").items).join() === "tomato,cucumber,feta,onion,olive-oil", "a greek salad");
ok(keys(run("one cup of oatmeal one glass of milk").items).join() === "oats,milk", "oatmeal + milk stay foods (they can combine)");
{
  const r = run("shakshuka, oh no sorry, I meant an omelette");
  ok(keys(r.items).join() === "egg,onion,spinach,butter", "correcting a spoken dish swaps the whole dish");
  ok(keys(run("dal chawal, scratch that").items).length === 0, "scratch that removes the whole dish");
  ok(keys(run("dal chawal, no sorry, I meant broccoli").items).join() === "broccoli", "a food can replace a spoken dish");
}

// --- speech: combine and split
{
  const base = run("1 cup rice, 1 cup lentils, 1 tsp ghee").items;
  const r = run("combine them", base);
  ok(r.items.length === 1 && L.food(r.items[0].k)?.name === "Dal chawal", "\"combine them\" → dal chawal");
  ok(r.done[0]?.kind === "combine", "reported as combine");
  const s = run("split it", r.items);
  ok(keys(s.items).join() === "rice,lentils,ghee", "\"split it\" → back to foods");
  const t = run("make it a dish", base);
  ok(t.items.length === 1, "\"make it a dish\"");
  const e = run("make it a cup", base);
  ok(e.items.find((i) => i.k === "ghee").unit === "cup" || e.items.length === 3, "\"make it a cup\" is still an amount edit");
  ok(run("make that 2", base).items.length === 3, "\"make that 2\" is still an edit");
}
{
  const base = run("2 eggs, 1 tomato, half an onion").items;
  const r = run("turn them into shakshuka", base);
  ok(L.food(r.items[0]?.k)?.name === "Shakshuka", "\"turn them into shakshuka\" picks that dish");
}
ok(run("combine them", run("1 cup rice, 1 cup broccoli").items).misses.length === 1, "nothing to combine → a miss");
{
  const base = run("1 cup tomato soup").items;
  const r = run("break it down", base);
  ok(r.done[0]?.kind === "split-ask", "splitting a food with no ingredient list asks for an estimate");
}

console.log(`${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
