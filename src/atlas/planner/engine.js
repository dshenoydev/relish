// Relish plan builder — pure functions, no React. Everything the UI shows is computed here from
// src/atlas/data/planner.json (the evidence behind each knob), recipes-*.json and foods.json.
import { allergyVerdict } from "./allergy.js";

export const NUTRIENTS = [
  // key, label, unit, kind ("target" = aim to reach; "limit" = stay under)
  ["protein", "Protein", "g", "target"],
  ["fiber", "Fibre", "g", "target"],
  ["iron", "Iron", "mg", "target"],
  ["calcium", "Calcium", "mg", "target"],
  ["folate", "Folate", "µg", "target"],
  ["vitaminB12", "Vitamin B12", "µg", "target"],
  ["vitaminC", "Vitamin C", "mg", "target"],
  ["vitaminA", "Vitamin A", "µg", "target"],
  ["magnesium", "Magnesium", "mg", "target"],
  ["potassium", "Potassium", "mg", "target"],
  ["zinc", "Zinc", "mg", "target"],
  ["vitaminD", "Vitamin D", "µg", "target"],
  ["omega3", "Omega-3 (ALA + EPA + DHA)", "g", "target"],
  ["sodium", "Sodium", "mg", "limit"],
];

// Omega-3 has no RDA. We use the US Adequate Intake for ALA as the floor (1.1 g women, 1.6 g men).
export const OMEGA3_AI = { female: 1.1, male: 1.6 };

const DIET_ORDER = ["vegan", "vegetarian", "eggetarian", "pescatarian", "omnivore"];
export function dietAllows(pattern, recipeDiet) {
  const allowed = {
    vegan: ["vegan"],
    vegetarian: ["vegan", "vegetarian"],
    eggetarian: ["vegan", "vegetarian", "eggetarian"],
    pescatarian: ["vegan", "vegetarian", "eggetarian", "pescatarian"],
    omnivore: DIET_ORDER,
  }[pattern] || DIET_ORDER;
  return allowed.includes(recipeDiet);
}

const n = (x) => (typeof x === "number" && Number.isFinite(x) ? x : 0);

/** Nutrients per serving of a recipe, from foods.json per-100 g values. */
export function recipeNutrients(recipe, foods) {
  const out = { energy: 0 };
  for (const ing of recipe.ingredients || []) {
    const f = foods[ing.food];
    if (!f) continue;
    const k = n(ing.grams) / 100;
    for (const [key, val] of Object.entries(f.per100g)) out[key] = n(out[key]) + n(val) * k;
  }
  out.omega3 = n(out.ala) + n(out.epa) + n(out.dha);
  return out;
}

function rdaFor(planner, sex, age) {
  const key = `${sex}_${age >= 51 ? "51_plus" : "19_50"}`;
  return planner?.rda?.[key] || {};
}

/**
 * Compute daily targets and the reasons behind each adjustment.
 * profile: { sex, age, weightKg, heightCm, goal, pattern, prototypes: [{ id, sessions, minutes, intensity }] }
 */
export function computeTargets(planner, profile) {
  const b = planner.baseline || {};
  const { sex, age, weightKg: w, heightCm: h } = profile;
  const reasons = [];
  const bmr = sex === "male" ? 10 * w + 6.25 * h - 5 * age + 5 : 10 * w + 6.25 * h - 5 * age - 161;
  const pal = n(b.pal?.sedentary) || 1.4;
  let exercise = 0;
  let trainingMinutesPerDay = 0;
  let sweatLitres = 0;
  const protos = (profile.prototypes || []).map((p) => ({ ...p, def: (planner.prototypes || []).find((x) => x.id === p.id) })).filter((p) => p.def);
  for (const p of protos) {
    const a = p.def.activity || {};
    const met = { light: a.metLight, moderate: a.metModerate, vigorous: a.metVigorous }[p.intensity] || a.metModerate || 0;
    const hoursPerDay = (n(p.sessions) * n(p.minutes)) / 60 / 7;
    // net of the resting MET already in BMR × PAL; desk and shift work (≤1.8 MET) are already inside the desk-day PAL
    if (met > 1.8 && hoursPerDay > 0) exercise += (met - 1) * w * hoursPerDay;
    if (["strength", "endurance", "heat-labour"].includes(p.id)) trainingMinutesPerDay += hoursPerDay * 60;
    sweatLitres += n(p.def.sweat?.litresPerHour) * hoursPerDay;
  }
  const goal = (b.goals || []).find((g) => g.id === profile.goal) || { energyFactor: 1 };
  const energy = (bmr * pal + exercise) * n(goal.energyFactor || 1);

  // protein: the highest need among the active lives, the age floor, and the goal floor
  let gpk = n(b.proteinGPerKg?.rda) || 0.8;
  let gpkWhy = "Adult RDA";
  if (age >= 65 && n(b.proteinGPerKg?.olderAdult) > gpk) { gpk = b.proteinGPerKg.olderAdult; gpkWhy = "Older adult"; }
  for (const p of protos) {
    const v = n(p.def.proteinGPerKg?.[p.intensity]);
    if (n(p.sessions) > 0 && v > gpk) { gpk = v; gpkWhy = p.def.name; }
  }
  if (n(goal.proteinFloorGPerKg) > gpk) { gpk = goal.proteinFloorGPerKg; gpkWhy = "Leaning out keeps protein high"; }
  const protein = gpk * w;
  reasons.push({ key: "protein", text: `${gpk.toFixed(1)} g per kg of body weight (${gpkWhy})` });

  // carbohydrate by daily training minutes, then fat as the remainder with a floor
  const tiers = b.carbGPerKgByDailyTrainingMinutes || [];
  const tier = tiers.find((t) => trainingMinutesPerDay <= n(t.upTo)) || tiers[tiers.length - 1] || { gPerKg: 3 };
  let carbs = n(tier.gPerKg) * w;
  const fatFloor = ((n(b.fatMinPctEnergy) || 20) / 100) * energy / 9;
  let fat = (energy - protein * 4 - carbs * 4) / 9;
  if (fat < fatFloor) { fat = fatFloor; carbs = Math.max(0, (energy - protein * 4 - fat * 9) / 4); }
  reasons.push({ key: "carbs", text: `About ${Math.round(trainingMinutesPerDay)} training minutes a day on average` });

  const fiber = ((n(b.fiberGPer1000kcal) || 14) * energy) / 1000;
  const water = n(b.waterBaseLitres?.[sex]) + sweatLitres;

  // micronutrients
  const rda = rdaFor(planner, sex, age);
  const t = { protein, fiber, sodium: n(b.sodiumMaxMg) || 2000, omega3: OMEGA3_AI[sex] };
  for (const [k] of NUTRIENTS) if (t[k] == null && rda[k] != null) t[k] = rda[k];
  const bumps = [];
  const pattern = (planner.patterns || []).find((p) => p.id === profile.pattern);
  // When two adjustments raise the same nutrient (vegetarian iron ×1.8, endurance iron ×1.3) no source says
  // to multiply them, so we take the larger one and list both reasons.
  const best = {};
  // Activity multipliers (e.g. endurance iron) are defined for regular intense exercise, so they apply only
  // when that activity is set to "Hard"; diet-pattern multipliers always apply.
  const activityAdj = protos.flatMap((p) => (n(p.sessions) > 0 && p.intensity === "vigorous" ? p.def.adjustments || [] : (p.def.adjustments || []).filter((a) => !a.multiplier)));
  for (const adj of [...(pattern?.adjustments || []), ...activityAdj.filter((a) => a.multiplier)]) {
    if (adj.multiplier && adj.key && t[adj.key] != null) {
      best[adj.key] = Math.max(best[adj.key] || 1, adj.multiplier);
      bumps.push({ key: adj.key, text: adj.text, evidence: adj.evidence, refs: adj.refs });
    }
  }
  for (const [k, m] of Object.entries(best)) t[k] *= m;
  return { energy, bmr, exercise, pal, protein, carbs, fat, fiber, water, targets: t, reasons, bumps, trainingMinutesPerDay, gpk, protos, pattern };
}

// deterministic PRNG so "shuffle" is repeatable
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const COVER = ["protein", "fiber", "iron", "calcium", "folate", "vitaminB12", "vitaminC", "vitaminA", "magnesium", "potassium", "zinc", "vitaminD", "omega3"];

/**
 * Build 8 batches (twice a week for 4 weeks) of 3 unique dishes each, with no dish repeated in the month.
 * Batch days alternate 4 and 3 (e.g. cook Sunday for Sun–Wed, Thursday for Thu–Sat).
 */
/** Price per serving (USD) and the share of the recipe's grams that had a sourced price. */
export function recipeCost(recipe, prices) {
  let cost = 0, priced = 0, total = 0;
  for (const ing of recipe.ingredients || []) {
    const g = n(ing.grams);
    total += g;
    const p = prices?.get(ing.food);
    if (p != null) { cost += p * g; priced += g; }
  }
  return { cost, coverage: total ? priced / total : 0 };
}

/**
 * Prep cadences: how many days each cooking session covers, and how many dishes per slot it makes,
 * keeping roughly 24 unique dishes a month (8 per slot).
 */
export const CADENCES = {
  twice: { label: "Twice a week", days: [4, 3, 4, 3, 4, 3, 4, 3], perSlot: 1, cookDays: ["Sunday", "Thursday"] },
  weekly: { label: "Once a week", days: [7, 7, 7, 7], perSlot: 2, cookDays: ["Sunday"] },
  biweekly: { label: "Every two weeks", days: [14, 14], perSlot: 4, cookDays: ["Sunday"] },
  monthly: { label: "Once a month", days: [28], perSlot: 8, cookDays: ["Sunday"] },
};

export function buildPlan({ recipes, foods, targets, profile, seed = 1, people = 1, options = {} }) {
  const {
    cadence = "twice", annotations = {}, allergies = [], flavors = [], timeCost = 0.5, prices = null, maxActive = null,
  } = options;
  const rand = rng(seed);
  const excl = new Set(profile.excludes || []);
  const ann = (r) => annotations[r.id] || {};
  // Allergies are a hard filter: any allergen found by annotation, tags or ingredient words leaves the dish out.
  const ok = (r) => dietAllows(profile.pattern, r.diet) && !(r.contains || []).some((c) => excl.has(c)) && allergyVerdict(r, ann(r), allergies).ok;
  const pool = recipes.filter(ok).map((r) => {
    const c = recipeCost(r, prices);
    return { r, nut: recipeNutrients(r, foods), jitter: rand(), cost: c.coverage >= 0.8 ? c.cost / Math.max(0.8, c.coverage) : null, active: n(ann(r).activeMinutes) || n(r.prepMinutes) };
  });
  const costs = pool.map((x) => x.cost).filter((x) => x != null).sort((a, b) => a - b);
  const medCost = costs[Math.floor(costs.length / 2)] || 1;
  const cad = CADENCES[cadence] || CADENCES.twice;
  const bySlot = (slot) => pool.filter((x) => x.r.slot === slot);
  const used = new Set();
  const batches = [];
  const t = targets.targets;
  const want = new Set(flavors);
  let lastCuisines = new Set();

  const scoreOf = (c, acc, chosen) => {
    let score = 0;
    for (const k of COVER) {
      const tk = n(t[k]);
      if (!tk) continue;
      const before = Math.min(1, n(acc[k]) / tk);
      const after = Math.min(1, (n(acc[k]) + n(c.nut[k])) / tk);
      score += (after - before) * (k === "protein" || k === "fiber" ? 1.5 : 1);
    }
    if (t.sodium && n(c.nut.sodium) > t.sodium / 2) score -= 0.4;
    if (chosen.some((x) => x.r.cuisine === c.r.cuisine)) score -= 0.35;
    if (lastCuisines.has(c.r.cuisine)) score -= 0.2;
    // flavour preferences
    const fl = ann(c.r).flavors || [];
    if (want.size) score += Math.min(0.6, fl.filter((f) => want.has(f)).length * 0.3);
    // time vs money: timeCost 0 = save time, 1 = save money
    score -= (1 - timeCost) * Math.min(2, c.active / 60) * 0.6;
    if (c.cost != null) score -= timeCost * (c.cost / medCost - 1) * 0.5;
    else score -= timeCost * 0.1;
    score += c.jitter * 0.25;
    return score;
  };

  cad.days.forEach((days, bi) => {
    const chosen = [];
    const bySlotChosen = { morning: [], midday: [], evening: [] };
    const acc = {};
    for (let j = 0; j < cad.perSlot; j++) {
      for (const slot of ["morning", "midday", "evening"]) {
        let cands = bySlot(slot).filter((x) => !used.has(x.r.id));
        if (maxActive) { const quick = cands.filter((x) => x.active <= maxActive); if (quick.length) cands = quick; }
        if (!cands.length) continue;
        let best = null, bestScore = -Infinity;
        for (const c of cands) { const s = scoreOf(c, acc, chosen); if (s > bestScore) { bestScore = s; best = c; } }
        chosen.push(best);
        bySlotChosen[slot].push(best);
        used.add(best.r.id);
        if (j === 0) for (const [k, v] of Object.entries(best.nut)) acc[k] = n(acc[k]) + n(v);
      }
    }
    lastCuisines = new Set(chosen.map((c) => c.r.cuisine));

    // an average day of this batch: one dish per slot, rotating through that slot's dishes
    const avgDay = {};
    for (const slot of Object.keys(bySlotChosen)) {
      const list = bySlotChosen[slot];
      if (!list.length) continue;
      for (const c of list) for (const [k, v] of Object.entries(c.nut)) avgDay[k] = n(avgDay[k]) + n(v) / list.length;
    }
    const dayEnergy = n(avgDay.energy) || 1;
    let scale = Math.min(1.8, Math.max(0.6, targets.energy / dayEnergy));
    const day = {};
    for (const [k, v] of Object.entries(avgDay)) day[k] = n(v) * scale;

    const addonPool = pool.filter((x) => x.r.slot === "addon");
    const addons = [];
    for (let i = 0; i < 3; i++) {
      const gaps = ["protein", "vitaminB12", "calcium", "vitaminC", "fiber", "iron"].map((k) => [k, n(t[k]) ? n(day[k]) / n(t[k]) : 1]).filter(([, r]) => r < 0.9).sort((a, b) => a[1] - b[1]);
      if (!gaps.length) break;
      const [gk] = gaps[0];
      const pick = addonPool.filter((a) => !addons.includes(a)).sort((a, b) => n(b.nut[gk]) - n(a.nut[gk]))[0];
      if (!pick || n(pick.nut[gk]) <= 0) break;
      addons.push(pick);
      const newScale = Math.max(0.6, scale * (1 - n(pick.nut.energy) / Math.max(1, targets.energy)));
      for (const [k, v] of Object.entries(avgDay)) day[k] = n(v) * newScale;
      for (const a of addons) for (const [k, v] of Object.entries(a.nut)) day[k] = n(day[k]) + n(v);
      scale = newScale;
    }

    const shop = new Map();
    const add = (ing, g) => {
      const prev = shop.get(ing.food) || { food: ing.food, as: ing.as, grams: 0 };
      prev.grams += g;
      shop.set(ing.food, prev);
    };
    for (const slot of Object.keys(bySlotChosen)) {
      const list = bySlotChosen[slot];
      for (const c of list) for (const ing of c.r.ingredients || []) add(ing, n(ing.grams) * scale * (days / list.length) * people);
    }
    for (const a of addons) for (const ing of a.r.ingredients || []) add(ing, n(ing.grams) * days * people);
    const batchCost = [...shop.values()].reduce((s, x) => s + (prices?.get(x.food) != null ? prices.get(x.food) * x.grams : 0), 0);
    const pricedShare = [...shop.values()].reduce((s, x) => s + (prices?.get(x.food) != null ? x.grams : 0), 0) / Math.max(1, [...shop.values()].reduce((s, x) => s + x.grams, 0));

    const week = Math.floor(cad.days.slice(0, bi).reduce((s, d) => s + d, 0) / 7) + 1;
    batches.push({
      index: bi, week, cookDay: cad.cookDays[bi % cad.cookDays.length], days,
      dishes: chosen.map((c) => {
        const per = bySlotChosen[c.r.slot]?.length || 1;
        return { ...c.r, nut: c.nut, active: c.active, costPerServing: c.cost, servingsToCook: Math.ceil(scale * (days / per) * people * 2) / 2, eatWindow: days };
      }),
      addons: addons.map((a) => ({ ...a.r, nut: a.nut })),
      scale, day, shop: [...shop.values()].sort((a, b) => b.grams - a.grams),
      cost: batchCost, pricedShare,
    });
  });
  const expected = cad.days.length * cad.perSlot * 3;
  const got = batches.reduce((s, b) => s + b.dishes.length, 0);
  return { batches, poolSize: pool.length, shortfall: got < expected, cadence: cad };
}

/** Coverage ratio per nutrient for one day (1 = target met; for limits, 1 = at the limit). */
export function coverage(day, targets) {
  const out = {};
  for (const [k, , , kind] of NUTRIENTS) {
    const tk = n(targets.targets[k]);
    if (!tk) continue;
    out[k] = { ratio: n(day[k]) / tk, kind };
  }
  return out;
}
