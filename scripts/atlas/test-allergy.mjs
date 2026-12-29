#!/usr/bin/env node
// Allergy hard filter: rule checks, a sweep of every chip over every recipe, "not sure" and cleared answers,
// and the planner's own output (no picked allergen may reach a dish in the plan).
//   node scripts/atlas/test-allergy.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { allergensFor, allergyVerdict, ALLERGY_CHIPS } from "../../src/atlas/planner/allergy.js";
import { computeTargets, buildPlan } from "../../src/atlas/planner/engine.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const D = path.join(ROOT, "src/atlas/data");
const read = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const planner = read("planner.json");
const foods = read("foods.json").foods;
const recipes = fs.readdirSync(D).filter((f) => f.startsWith("recipes-")).flatMap((f) => read(f).recipes);
const annotations = read("annotations.json").recipes || {};
const ann = (r) => annotations[r.id] || {};

let fail = 0, pass = 0;
const check = (name, cond, extra = "") => {
  if (cond) pass++; else { fail++; console.log(`FAIL: ${name} ${extra}`); }
};

// 1. Rule checks on made-up dishes (the words the ingredient list would carry)
const dish = (...as) => ({ id: "t", contains: [], ingredients: as.map((x) => ({ food: "x", grams: 10, as: x })) });
const has = (r, a) => allergensFor(r, {}).has(a);
check("ghee is milk", has(dish("ghee"), "milk"));
check("paneer is milk", has(dish("paneer, cubed"), "milk"));
check("tahini is sesame", has(dish("tahini dressing"), "sesame"));
check("shrimp is shellfish", has(dish("dried shrimp"), "shellfish"));
check("soy sauce is soy", has(dish("soy sauce"), "soy"));
check("plain flour is wheat", has(dish("plain flour"), "wheat"));
check("maida is wheat", has(dish("maida"), "wheat"));
check("rice flour is not wheat", !has(dish("rice flour for puttu"), "wheat"));
check("bajra flour is not wheat", !has(dish("bajra flour"), "wheat"));
check("coconut is not a tree nut", !has(dish("coconut, fresh grated"), "tree-nuts"));
check("nutmeg is not a tree nut", !has(dish("nutmeg"), "tree-nuts"));
check("almond is tree nut", has(dish("ground almonds"), "tree-nuts"));
check("peanut is peanuts", has(dish("roasted peanuts"), "peanuts"));
check("contains dairy maps to milk", allergensFor({ contains: ["dairy"], ingredients: [] }, {}).has("milk"));
check("contains nuts maps to both nut chips", allergensFor({ contains: ["nuts"], ingredients: [] }, {}).has("tree-nuts") && allergensFor({ contains: ["nuts"], ingredients: [] }, {}).has("peanuts"));
check("annotation allergen is read", allergensFor({ contains: [], ingredients: [] }, { allergens: ["egg"] }).has("egg"));
check("poultry is not an allergen chip", !ALLERGY_CHIPS.some(([id]) => id === "poultry"));

// 2. Not sure: no allergen list at all is left out while any allergy is set; clear with none set
const silent = { id: "s", contains: [], ingredients: [{ as: "lentils" }] };
check("silent dish is left out when an allergy is set", !allergyVerdict(silent, {}, ["egg"]).ok);
check("silent dish is kept when nothing is set", allergyVerdict(silent, {}, []).ok);
check("cleared answers keep the dish", allergyVerdict(silent, {}, null).ok);
check("annotation with empty list counts as known (kept)", allergyVerdict(silent, { allergens: [] }, ["egg"]).ok);

// 3. Sweep: every chip against every recipe. A blocked dish must carry that allergen; an allowed dish must not.
for (const [chip] of ALLERGY_CHIPS) {
  for (const r of recipes) {
    const v = allergyVerdict(r, ann(r), [chip]);
    const hasIt = allergensFor(r, ann(r)).has(chip);
    const known = Array.isArray(ann(r).allergens);
    if (v.ok && hasIt) { fail++; console.log(`FAIL: ${r.id} passes ${chip} but carries it`); }
    if (v.ok && !known) { fail++; console.log(`FAIL: ${r.id} passes ${chip} with no allergen data`); }
    pass++;
  }
}

// 4. The planner: for every chip, no dish in the plan may carry it, and the plan still builds
const cases = [
  { name: "vegetarian woman", profile: { sex: "female", age: 32, weightKg: 62, heightCm: 162, goal: "maintain", pattern: "vegetarian", excludes: [], prototypes: [{ id: "strength", sessions: 3, minutes: 60, intensity: "moderate" }] } },
  { name: "omnivore man", profile: { sex: "male", age: 41, weightKg: 78, heightCm: 176, goal: "maintain", pattern: "omnivore", excludes: [], prototypes: [{ id: "shift-worker", sessions: 4, minutes: 600, intensity: "light" }] } },
];
for (const c of cases) {
  const t = computeTargets(planner, c.profile);
  for (const [chip] of ALLERGY_CHIPS) {
    const plan = buildPlan({ recipes, foods, targets: t, profile: c.profile, seed: 1, options: { allergies: [chip], annotations } });
    const got = plan.batches.flatMap((b) => b.dishes).length;
    check(`${c.name}: plan with ${chip} still builds dishes`, got > 0, `got ${got}`);
    for (const b of plan.batches) for (const d of b.dishes) {
      const r = recipes.find((x) => x.id === d.id);
      const v = allergyVerdict(r, ann(r), [chip]);
      check(`${c.name}: plan with ${chip} has ${d.id}`, v.ok, v.why);
    }
  }
  const none = buildPlan({ recipes, foods, targets: t, profile: c.profile, seed: 1, options: { allergies: [], annotations } });
  check(`${c.name}: no allergy keeps a full month`, !none.shortfall, "");
}

// 5. Regressions from the checker's findings
const eggDish = { id: "e", contains: [], ingredients: [{ as: "eggs" }] };
check("S1 a bare string pick is read as a pick", !allergyVerdict(eggDish, { allergens: [] }, "egg").ok);
check("S1 a Set pick is read", !allergyVerdict(eggDish, { allergens: [] }, new Set(["egg"])).ok);
check("S2 bread makes a dish gluten", !allergyVerdict(dish("white bread"), { allergens: [] }, ["gluten"]).ok);
check("S2 bread makes a dish wheat", !allergyVerdict(dish("white bread"), { allergens: [] }, ["wheat"]).ok);
check("S2 soy sauce is gluten", !allergyVerdict(dish("soy sauce"), { allergens: ["soy"] }, ["gluten"]).ok);
check("S2 rolled oats are gluten", !allergyVerdict(dish("rolled oats"), { allergens: [] }, ["gluten"]).ok);
check("S2 semolina is wheat", !allergyVerdict(dish("fine semolina"), { allergens: [] }, ["wheat"]).ok);
check("S2 tapioca flour is not wheat (kept)", allergyVerdict(dish("tapioca flour"), { allergens: [] }, ["wheat"]).ok);
check("S3 dairy annotation maps to milk", !allergyVerdict({ contains: [], ingredients: [] }, { allergens: ["dairy"] }, ["milk"]).ok);
check("S3 capitalised annotation maps", !allergyVerdict({ contains: [], ingredients: [] }, { allergens: ["Egg"] }, ["egg"]).ok);
check("S3 unknown annotation name fails closed", !allergyVerdict({ contains: [], ingredients: [] }, { allergens: ["sulphites"] }, ["egg"]).ok);
check("S3 celery is a chip and blocks", !allergyVerdict({ contains: [], ingredients: [] }, { allergens: ["celery"] }, ["celery"]).ok);
check("S3 celeriac in ingredients blocks celery", !allergyVerdict(dish("celeriac"), { allergens: [] }, ["celery"]).ok);
check("nothing picked keeps an unknown-name dish", allergyVerdict({ contains: [], ingredients: [] }, { allergens: ["sulphites"] }, []).ok);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
