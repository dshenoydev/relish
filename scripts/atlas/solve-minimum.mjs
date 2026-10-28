#!/usr/bin/env node
// "The bare-minimum three": for each profile in src/atlas/data/minimum.json, try every
// breakfast × lunch × dinner template combination allowed by the diet, and solve a linear program
// for the gram amounts that meet protein and every micronutrient target with the smallest shortfall,
// inside each component's realistic min/max grams, near the energy target, and under upper limits.
// A second pass ("budget") re-solves the best-covering combinations for the lowest cost, using only
// sourced prices from src/atlas/data/cost.json.  Writes src/atlas/data/minimum-solved.json.
//   node scripts/atlas/solve-minimum.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import { computeTargets, dietAllows } from "../../src/atlas/planner/engine.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const D = path.join(ROOT, "src/atlas/data");
const read = (f) => (fs.existsSync(path.join(D, f)) ? JSON.parse(fs.readFileSync(path.join(D, f), "utf8")) : null);

const planner = read("planner.json");
const minimum = read("minimum.json");
const foods = read("foods.json").foods;
const cost = read("cost.json");
if (!minimum) { console.error("minimum.json not found"); process.exit(1); }

// price per gram, USD only (one currency per solve)
// cost.json first, then groceries.json fills foods it lacks
const pricePerG = new Map();
for (const f of [cost, read("groceries.json")]) for (const p of f?.prices || []) if (p.currency === "USD" && p.pricePer100g > 0 && !pricePerG.has(p.food)) pricePerG.set(p.food, p.pricePer100g / 100);
// unpriced foods are costed at the median price so the budget pass neither favours nor avoids them
const MEDIAN_PG = [...pricePerG.values()].sort((a, b) => a - b)[Math.floor(pricePerG.size / 2)] || 0.01;
const MIN_PRICED = 0.8; // share of the day's grams that must carry a real price for a cost estimate

// Nutrients to cover: engine targets plus three the engine does not track day to day.
const EXTRA = ["vitaminK", "choline", "vitaminB6"];
// Upper limits (US Tolerable Upper Intake Levels for adults from supplements+food where food is relevant).
const UPPER = { iron: 45, zinc: 40, calcium: 2500, sodium: 2300 };

function targetsFor(profile) {
  const t = computeTargets(planner, profile);
  const band = `${profile.sex}_${profile.age >= 51 ? "51_plus" : "19_50"}`;
  const rda = planner.rda?.[band] || {};
  const T = { ...t.targets };
  delete T.sodium;
  for (const k of EXTRA) if (rda[k] != null) T[k] = rda[k];
  return { t, T };
}

// The actual LP solve runs in a worker thread (scripts/atlas/solve-worker.mjs). javascript-lp-solver
// can spin into a non-terminating, memory-growing cycle on certain degenerate tableaus (observed:
// heap exhaustion after hours on one combination); running it off-thread lets us kill and skip a
// stuck solve instead of losing the whole batch to an OOM crash.
const SOLVE_TIMEOUT_MS = 5000;
const WORKER_PATH = fileURLToPath(new URL("./solve-worker.mjs", import.meta.url));

let worker, nextId, pending;
function spawnWorker() {
  worker = new Worker(WORKER_PATH, { workerData: { foods, prices: [...pricePerG.entries()], MEDIAN_PG, MIN_PRICED, UPPER } });
  nextId = 1;
  pending = new Map();
  worker.on("message", ({ id, result }) => {
    const p = pending.get(id);
    if (p) { pending.delete(id); p(result); }
  });
  worker.on("error", (err) => {
    console.error("  ! solver worker crashed:", err.message);
    for (const resolve of pending.values()) resolve(null);
    pending.clear();
  });
}
spawnWorker();

async function solveTriple(triple, T, energy, mode) {
  const id = nextId++;
  const resultPromise = new Promise((resolve) => pending.set(id, resolve));
  worker.postMessage({ id, triple, T, energy, mode });
  const timeout = new Promise((resolve) => setTimeout(() => resolve(Symbol("timeout")), SOLVE_TIMEOUT_MS));
  const result = await Promise.race([resultPromise, timeout]);
  if (typeof result === "symbol") {
    pending.delete(id);
    console.error(`  ! solver stalled on ${triple.map((t) => t.id).join(" + ")} (${mode}) — skipping and restarting worker`);
    await worker.terminate();
    spawnWorker();
    return null;
  }
  return result;
}

const out = { generated: new Date().toISOString().slice(0, 10), solutions: [] };
for (const profile of minimum.profiles || []) {
  const { t, T } = targetsFor(profile);
  const bySlot = (slot) => (minimum.templates || []).filter((x) => x.slot === slot && dietAllows(profile.pattern, x.diet));
  const B = bySlot("breakfast"), L = bySlot("lunch"), Dn = bySlot("dinner");
  const results = [];
  for (const b of B) for (const l of L) for (const d of Dn) {
    const r = await solveTriple([b, l, d], T, t.energy, "complete");
    if (r) results.push({ ids: [b.id, l.id, d.id], triple: [b, l, d], ...r });
  }
  results.sort((a, b) => a.shortfall - b.shortfall || a.totals.sodium - b.totals.sodium);
  const best = results[0];
  // budget: among combinations within 0.25 total shortfall of the best, re-solve for lowest cost
  let budget = null;
  for (const r of results.filter((x) => x.shortfall <= (best?.shortfall ?? 0) + 0.25).slice(0, 25)) {
    const s = await solveTriple(r.triple, T, t.energy, "budget");
    if (s && s.costPerDay != null && (!budget || s.costPerDay < budget.costPerDay)) budget = { ids: r.ids, triple: r.triple, ...s };
  }
  const pack = (r) => r && {
    meals: r.triple.map((tpl, i) => ({ id: tpl.id, slot: tpl.slot, name: tpl.name, cuisine: tpl.cuisine, method: tpl.method, keeps: tpl.keeps, items: r.grams.filter((g) => g.tplIndex === i && g.grams > 0).map(({ tplIndex, ...g }) => g) })),
    totals: Object.fromEntries(Object.entries(r.totals).map(([k, v]) => [k, Math.round(v * 100) / 100])),
    coverage: Object.fromEntries(Object.keys(T).map((k) => [k, Math.round((r.totals[k] / T[k]) * 100)])),
    costPerDayUSD: r.costPerDay != null ? Math.round(r.costPerDay * 100) / 100 : undefined,
    pricedShare: r.pricedShare != null ? Math.round(r.pricedShare * 100) / 100 : undefined,
    unpriced: r.grams.some((g) => g.grams > 0 && !pricePerG.has(g.food)) ? r.grams.filter((g) => g.grams > 0 && !pricePerG.has(g.food)).map((g) => g.as || g.food) : undefined,
  };
  out.solutions.push({
    profile: profile.id, label: profile.label, targets: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Math.round(v * 100) / 100])),
    energy: Math.round(t.energy), proteinGPerKg: t.gpk, combinationsTried: results.length,
    complete: pack(best) || undefined, budget: pack(budget) || undefined,
  });
  const cov = best ? Object.entries(pack(best).coverage).filter(([, v]) => v < 100).map(([k, v]) => `${k} ${v}%`).join(", ") : "no feasible combination";
  console.log(`${profile.id}: ${results.length} combinations · best ${best?.ids.join(" + ")} · short: ${cov || "none"}${budget ? ` · budget ${budget.costPerDay.toFixed(2)}/day (${Math.round(budget.pricedShare * 100)}% priced)` : " · no combination priced well enough (≥80% of grams)"}`);
}
fs.writeFileSync(path.join(D, "minimum-solved.json"), JSON.stringify(out, null, 1));
console.log("wrote src/atlas/data/minimum-solved.json");
await worker.terminate();
