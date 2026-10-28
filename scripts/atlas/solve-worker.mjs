#!/usr/bin/env node
// Worker side of the three-meal LP solve. Runs in its own thread so that a single
// degenerate combination (javascript-lp-solver can spin into a non-terminating,
// memory-growing cycle on certain tableaus) can be killed and skipped by the parent
// without taking down the whole batch or exhausting the process heap.
import { parentPort, workerData } from "node:worker_threads";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const solver = require("javascript-lp-solver");

const { foods, prices, MEDIAN_PG, MIN_PRICED, UPPER } = workerData;
const pricePerG = new Map(prices);

const per = (food, k) => {
  const f = foods[food];
  if (!f) return 0;
  if (k === "omega3") return ((f.per100g.ala || 0) + (f.per100g.epa || 0) + (f.per100g.dha || 0)) / 100;
  return (f.per100g[k] || 0) / 100;
};

function solveTriple(triple, T, energy, mode) {
  const model = { optimize: "obj", opType: "min", constraints: {}, variables: {} };
  const comps = triple.flatMap((tpl, ti) => tpl.components.map((c, ci) => ({ ...c, v: `x${ti}_${ci}` })));
  const W = 1000; // weight on shortfalls
  for (const k of Object.keys(T)) model.constraints[`n_${k}`] = { min: T[k] };
  model.constraints.energyLo = { min: energy * 0.92 };
  model.constraints.energyHi = { max: energy * 1.08 };
  for (const [k, u] of Object.entries(UPPER)) model.constraints[`u_${k}`] = { max: u };
  for (const c of comps) {
    const v = { obj: mode === "budget" ? (pricePerG.get(c.food) ?? MEDIAN_PG) : 0.0005, [`b_${c.v}`]: 1 };
    for (const k of Object.keys(T)) v[`n_${k}`] = per(c.food, k);
    v.energyLo = v.energyHi = per(c.food, "energy");
    for (const k of Object.keys(UPPER)) v[`u_${k}`] = per(c.food, k);
    model.variables[c.v] = v;
    model.constraints[`b_${c.v}`] = { min: c.min ?? 0, max: c.max ?? 500 };
  }
  // shortfall (slack) variables, normalised so a 10% miss costs the same for every nutrient
  for (const k of Object.keys(T)) model.variables[`s_${k}`] = { obj: W / Math.max(T[k], 1e-6), [`n_${k}`]: 1 };
  const r = solver.Solve(model);
  if (!r.feasible) return null;
  // round to 5 g, but keep small items (salt, seeds, oil) to the gram so they are not dropped
  const grams = comps.map((c) => ({ food: c.food, as: c.as, grams: (r[c.v] || 0) < 10 ? Math.round(r[c.v] || 0) : Math.round((r[c.v] || 0) / 5) * 5, tplIndex: Number(c.v.slice(1).split("_")[0]) }));
  const totals = {};
  for (const g of grams) for (const k of [...Object.keys(T), "energy", "sodium", "fat", "carbs"]) totals[k] = (totals[k] || 0) + per(g.food, k) * g.grams;
  const shortfall = Object.keys(T).reduce((s, k) => s + Math.max(0, 1 - totals[k] / T[k]), 0);
  const all = grams.reduce((s, g) => s + g.grams, 0);
  const pricedG = grams.reduce((s, g) => s + (pricePerG.has(g.food) ? g.grams : 0), 0);
  const pricedShare = all ? pricedG / all : 0;
  const costPerDay = pricedShare >= MIN_PRICED ? grams.reduce((s, g) => s + (pricePerG.get(g.food) ?? MEDIAN_PG) * g.grams, 0) : null;
  return { grams, totals, shortfall, costPerDay, pricedShare };
}

parentPort.on("message", ({ id, triple, T, energy, mode }) => {
  let result = null;
  try {
    result = solveTriple(triple, T, energy, mode);
  } catch {
    result = null;
  }
  parentPort.postMessage({ id, result });
});
