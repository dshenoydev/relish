#!/usr/bin/env node
// Tests the 4-week plan model (src/plate/build/plan.js): scheduling in prep batches with eating-out days, week
// totals, batch shopping items, copy-on-write changes for later weeks, and the pure edit helpers.
//   node scripts/plate/test-plan-model.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
// plan.js imports uid from lib.js, which imports foods.json the Vite way: load both into temp modules Node can run.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "relish-plan-"));
fs.writeFileSync(path.join(dir, "lib.js"), fs.readFileSync(path.join(ROOT, "src/plate/build/lib.js"), "utf8")
  .replace(/import DATA from "\.\/foods\.json";/, `const DATA = ${fs.readFileSync(path.join(ROOT, "src/plate/build/foods.json"), "utf8")};`));
fs.writeFileSync(path.join(dir, "plan.mjs"), fs.readFileSync(path.join(ROOT, "src/plate/build/plan.js"), "utf8").replace('from "./lib.js"', 'from "./lib.js"'));
fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}');
const P = await import(pathToFileURL(path.join(dir, "plan.mjs")).href);
fs.rmSync(dir, { recursive: true, force: true });

let fail = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.log("FAIL", msg); } };

// --- empty plan
let plan = P.emptyPlan();
ok(plan.slots.length === 28 && plan.days.length === 1, "empty plan: 28 slots, one day");
ok(P.MEALS.every((m) => plan.days[0].meals[m]), "day has breakfast, lunch, dinner");

// --- two prep days, batch 3, one eating-out day per week -> A A A B B B out, then B? no: weeks rotate
let { next, day: dB } = P.addDay(plan);
plan = next;
const A = plan.days[0].id, B = dB.id;
const w1 = plan.slots.slice(0, 7).map((s) => (s.out ? "out" : s.day === A ? "A" : "B")).join(" ");
ok(w1 === "A A A B B B out", `week 1 layout: ${w1}`);
const w2 = plan.slots.slice(7, 14).map((s) => (s.out ? "out" : s.day === A ? "A" : "B")).join(" ");
ok(w2 === "A A A B B B out", `week 2 layout: ${w2}`);
ok(plan.slots.filter((s) => s.out).length === 4, "one eating-out day per week");

// --- batches
const bs = P.batches(plan);
ok(bs.length === 8 && bs[0].days === 3 && bs[0].dayId === A && bs[1].dayId === B, `8 batches of 3 (${bs.length})`);
ok(P.batchLabel(bs[0]) === "Mon–Wed, week 1", `batch label ${P.batchLabel(bs[0])}`);

// --- settings
const p2 = P.setBatching(plan, { batch: 2, outPerWeek: 0 });
ok(p2.slots.slice(0, 7).map((s) => (s.day === A ? "A" : "B")).join("") === "AABBAAB", `batch 2, no eating out: ${p2.slots.slice(0, 7).map((s) => (s.day === A ? "A" : "B")).join("")}`);
ok(P.setBatching(plan, { outPerWeek: 9 }).outPerWeek === 7, "eating-out days clamp to 7");

// --- fill meals and count the week
plan = P.setMeal(plan, A, "lunch", { id: "l", name: "Lunch", serves: 1, items: [{ id: "i1", k: "rice", q: 1, unit: "cup", x: 0.5, y: 0.5 }] });
plan = P.setMeal(plan, B, "dinner", { id: "d", name: "Dinner", serves: 1, items: [{ id: "i2", k: "lentils", q: 1, unit: "cup", x: 0.5, y: 0.5 }] });
const wp = P.weekPlates(plan, 0);
ok(wp.length === 2 && wp.find((x) => x.dayId === A).times === 3, "week 1: two plates, rice lunch eaten 3 times");
const wi = P.weekItems(plan, 0);
ok(wi.find((x) => x.k === "rice").q === 3 && wi.find((x) => x.k === "lentils").q === 3, "week items scale by days");
ok(P.batchItems(plan, bs[0]).find((x) => x.k === "rice").q === 3, "batch items x days");
ok(P.batchPlates(plan, bs[0]) === 3, "batch makes 3 plates");
ok(P.monthItems(plan).filter((x) => x.k === "rice").reduce((a, x) => a + x.q, 0) === 12, "month: rice lunch 12 times");

// --- extras
plan = P.addExtra(plan, A, "snack");
ok(P.mealsOf(P.dayById(plan, A)).join() === "breakfast,lunch,dinner,snack", "snack slot added");
ok(P.mealsOf(P.dayById(P.removeExtra(plan, A, "snack"), A)).length === 3, "snack slot removed");
ok(P.removeExtra(plan, A, "lunch") === plan, "core meals cannot be removed");

// --- copy-on-write change from week 3
const changed = P.applyChange(plan, { dayId: A, meal: "lunch", fromWeek: 2, edit: (p) => ({ ...p, items: [...p.items, { id: "x", k: "spinach", q: 1, unit: "cup", x: 0.3, y: 0.3 }] }) });
ok(changed.days.length === plan.days.length + 1, "day cloned for later weeks");
ok(P.weekItems(changed, 0).every((x) => x.k !== "spinach"), "week 1 untouched");
ok(P.weekItems(changed, 2).some((x) => x.k === "spinach"), "week 3 has the change");
const all = P.applyChange(plan, { dayId: A, meal: "lunch", fromWeek: 0, edit: (p) => ({ ...p, name: "New" }) });
ok(all.days.length === plan.days.length && P.dayById(all, A).meals.lunch.name === "New", "change from week 1 edits in place");

// --- slots
const s3 = P.setSlot(plan, 6, { day: A });
ok(s3.slots[6].day === A && !s3.slots[6].out, "eating-out day turned into a cooking day");
ok(P.setSlot(plan, 0, { out: true }).slots[0].out, "slot set to eating out");
ok(P.removeDay(plan, B).slots.every((s) => s.out || s.day === A), "removing a day reschedules");
ok(P.slotLabel(9) === "Wed, week 2", "slot label");

console.log(`${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
