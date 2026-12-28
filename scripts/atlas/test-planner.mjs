#!/usr/bin/env node
// Smoke test for the plan builder engine against the real data files.
//   node scripts/atlas/test-planner.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { computeTargets, buildPlan, coverage, NUTRIENTS } from "../../src/atlas/planner/engine.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const D = path.join(ROOT, "src/atlas/data");
const read = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const planner = read("planner.json");
const foods = read("foods.json").foods;
const recipes = fs.readdirSync(D).filter((f) => f.startsWith("recipes-")).flatMap((f) => read(f).recipes);

const cases = [
  { name: "Weightlifting thinker, vegetarian woman", profile: { sex: "female", age: 32, weightKg: 62, heightCm: 162, goal: "maintain", pattern: "vegetarian", excludes: [], prototypes: [{ id: "strength", sessions: 3, minutes: 60, intensity: "moderate" }, { id: "thinker", sessions: 5, minutes: 480, intensity: "light" }] } },
  { name: "Night-shift runner, omnivore man", profile: { sex: "male", age: 41, weightKg: 78, heightCm: 176, goal: "maintain", pattern: "omnivore", excludes: [], prototypes: [{ id: "shift-worker", sessions: 4, minutes: 600, intensity: "light" }, { id: "endurance", sessions: 3, minutes: 45, intensity: "moderate" }] } },
  { name: "Vegan, no gluten, leaning out", profile: { sex: "female", age: 27, weightKg: 70, heightCm: 168, goal: "lean", pattern: "vegan", excludes: ["gluten"], prototypes: [{ id: "walker", sessions: 7, minutes: 50, intensity: "moderate" }] } },
  { name: "Heat labour, eggetarian man, 55", profile: { sex: "male", age: 55, weightKg: 70, heightCm: 170, goal: "maintain", pattern: "eggetarian", excludes: [], prototypes: [{ id: "heat-labour", sessions: 6, minutes: 420, intensity: "moderate" }] } },
];

let fail = 0;
for (const c of cases) {
  const t = computeTargets(planner, c.profile);
  const plan = buildPlan({ recipes, foods, targets: t, profile: c.profile, seed: 1, people: 1 });
  const ids = plan.batches.flatMap((b) => b.dishes.map((d) => d.id));
  const unique = new Set(ids).size;
  const avg = {}; let days = 0;
  for (const b of plan.batches) { days += b.days; for (const [k, v] of Object.entries(b.day)) avg[k] = (avg[k] || 0) + v * b.days; }
  for (const k of Object.keys(avg)) avg[k] /= days;
  const cov = coverage(avg, t);
  console.log(`\n${c.name}`);
  console.log(`  energy ${Math.round(t.energy)} kcal · protein ${Math.round(t.protein)} g (${t.gpk} g/kg) · carbs ${Math.round(t.carbs)} g · fat ${Math.round(t.fat)} g · fibre ${Math.round(t.fiber)} g · water ${t.water.toFixed(1)} L`);
  console.log(`  pool ${plan.poolSize} recipes · batches ${plan.batches.length} · dishes ${ids.length} · unique ${unique} · shortfall ${plan.shortfall}`);
  console.log(`  portion scale range ${Math.min(...plan.batches.map((b) => b.scale)).toFixed(2)}–${Math.max(...plan.batches.map((b) => b.scale)).toFixed(2)} · add-ons used ${plan.batches.reduce((s, b) => s + b.addons.length, 0)}`);
  console.log("  month average coverage: " + NUTRIENTS.filter(([k]) => cov[k]).map(([k, l]) => `${l} ${Math.round(cov[k].ratio * 100)}%`).join(", "));
  if (unique !== ids.length) { console.log("  FAIL: repeated dish"); fail++; }
  if (!plan.shortfall && ids.length !== 24) { console.log("  FAIL: not 24 dishes"); fail++; }
  for (const b of plan.batches) for (const d of b.dishes) {
    if (c.profile.pattern === "vegan" && d.diet !== "vegan") { console.log(`  FAIL: non-vegan dish ${d.id}`); fail++; }
    if (c.profile.excludes.some((x) => (d.contains || []).includes(x))) { console.log(`  FAIL: excluded ingredient in ${d.id}`); fail++; }
  }
}
// cadences: every cadence must give unique dishes and cover 28 days
{
  const c = cases[0];
  const t = computeTargets(planner, c.profile);
  for (const cadence of ["twice", "weekly", "biweekly", "monthly"]) {
    const plan = buildPlan({ recipes, foods, targets: t, profile: c.profile, seed: 3, options: { cadence, flavors: ["spicy"], timeCost: 0.8, allergies: ["peanuts"], annotations: read("annotations.json").recipes } });
    const ids = plan.batches.flatMap((b) => b.dishes.map((d) => d.id));
    const days = plan.batches.reduce((s, b) => s + b.days, 0);
    console.log(`cadence ${cadence}: batches ${plan.batches.length} · dishes ${ids.length} · unique ${new Set(ids).size} · days ${days} · shortfall ${plan.shortfall}`);
    if (new Set(ids).size !== ids.length) { console.log("  FAIL: repeated dish"); fail++; }
    if (days !== 28) { console.log("  FAIL: not 28 days"); fail++; }
  }
}
console.log(fail ? `\n${fail} FAILURES` : "\nall checks passed");
process.exit(fail ? 1 : 0);
