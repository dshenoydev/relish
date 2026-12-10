// The 4-week insights engine (docs/plate-builder.md "Insights"): how much of each nutrient a plan's home-cooked
// meals carry, which foods carry it, and placed suggestions ("in Day B · Lunch, swap chickpeas → edamame") that fix
// the lowest ones. Pure functions; every number is a food-table value (USDA SR Legacy for the core foods) times an
// amount the reader set. Energy is never summed here (CLAUDE.md: no calorie counters).
import { FOODS, food, gramsOf, defaultAmount, describe, unitsFor, freeSpot, spotFor, uid } from "./lib.js";
import { WEEKS, MEAL_LABEL, weekPlates, weekSlots, dayById, applyChange } from "./plan.js";

// [key, label, unit, kind] — the nutrients the food table carries that also have a sourced reference amount
export const NUTRIENTS = [
  ["protein", "Protein", "g", "target"], ["fiber", "Fibre", "g", "target"], ["iron", "Iron", "mg", "target"],
  ["calcium", "Calcium", "mg", "target"], ["folate", "Folate", "µg", "target"], ["vitaminB12", "Vitamin B12", "µg", "target"],
  ["vitaminC", "Vitamin C", "mg", "target"], ["vitaminA", "Vitamin A", "µg", "target"], ["magnesium", "Magnesium", "mg", "target"],
  ["potassium", "Potassium", "mg", "target"], ["zinc", "Zinc", "mg", "target"], ["vitaminD", "Vitamin D", "µg", "target"],
  ["sodium", "Sodium", "mg", "limit"],
];
export const MACROS = [["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"], ["fiber", "Fibre"]];
const LABEL = Object.fromEntries(NUTRIENTS.map(([k, l]) => [k, l]));
const UNIT = Object.fromEntries(NUTRIENTS.map(([k, , u]) => [k, u]));
const KIND = Object.fromEntries(NUTRIENTS.map(([k, , , kind]) => [k, kind]));
export const nutrientLabel = (k) => LABEL[k] || k;
export const nutrientUnit = (k) => UNIT[k] || "";

const amountOf = (k, it) => { const f = food(it.k); return f && f.n[k] != null ? (f.n[k] * gramsOf(f, it.q, it.unit)) / 100 : 0; };

// ---------- what the plan holds ----------
/** weeks: array of week indexes (0-based). Plates eaten in those weeks with how many times each. */
export const platesIn = (plan, weeks) => weeks.flatMap((w) => weekPlates(plan, w).map((p) => ({ ...p, week: w })));
/** Days eaten at home in those weeks (eating-out days hold no planned food, so they are not compared). */
export const homeDays = (plan, weeks) => weeks.reduce((a, w) => a + weekSlots(plan, w).filter((s) => !s.out && s.day).length, 0);
export const outDays = (plan, weeks) => weeks.reduce((a, w) => a + weekSlots(plan, w).filter((s) => s.out).length, 0);

/** Per nutrient: total in those weeks, and each food's part. { [key]: { total, foods: [{ k, amount, share }] } } */
export function contributions(plan, weeks, keys = NUTRIENTS.map(([k]) => k)) {
  const out = Object.fromEntries(keys.map((k) => [k, { total: 0, by: new Map() }]));
  for (const { plate, times } of platesIn(plan, weeks)) {
    for (const it of plate.items) {
      for (const k of keys) {
        const a = amountOf(k, it) * times;
        if (!a) continue;
        out[k].total += a;
        out[k].by.set(it.k, (out[k].by.get(it.k) || 0) + a);
      }
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, {
    total: v.total,
    foods: [...v.by].map(([fk, amount]) => ({ k: fk, amount, share: v.total ? amount / v.total : 0 })).sort((a, b) => b.amount - a.amount),
  }]));
}

/** Macros (grams, no energy) for each week: [{ week, days, protein, carbs, fat, fiber }] */
export function macrosByWeek(plan) {
  return Array.from({ length: WEEKS }, (_, w) => {
    const c = contributions(plan, [w], MACROS.map(([k]) => k));
    return { week: w, days: homeDays(plan, [w]), ...Object.fromEntries(MACROS.map(([k]) => [k, c[k].total])) };
  });
}

/**
 * Adequacy: each nutrient's total over the chosen weeks against the daily reference x home days.
 * daily = { protein: g, iron: mg, … } (sourced; from the atlas planner's computeTargets). Missing reference -> pct null.
 */
export function adequacy(plan, weeks, daily) {
  const days = homeDays(plan, weeks);
  const c = contributions(plan, weeks);
  return NUTRIENTS.map(([k, label, unit, kind]) => {
    const ref = daily?.[k] != null && days ? daily[k] * days : null;
    const total = c[k].total;
    return { k, label, unit, kind, total, ref, pct: ref ? total / ref : null, foods: c[k].foods, days };
  });
}
/** The lowest targets first (limits and nutrients with no reference go last). */
export const lowestFirst = (rows) => [...rows].sort((a, b) => rank(a) - rank(b));
const rank = (r) => (r.kind === "limit" || r.pct == null ? 9 + (r.kind === "limit" ? 1 : 0) : r.pct);

// ---------- foods: diet, role, usual portion ----------
const MEAT = new Set(["chicken-breast", "chicken-thigh", "beef-mince", "lamb-mince", "bacon"]);
const FISH = new Set(["salmon", "cod", "tilapia", "tuna", "sardines", "shrimp"]);
const EGG = new Set(["egg", "boiled-egg", "scrambled-egg", "mayonnaise", "noodles"]);   // noodles = egg noodles
const DAIRY_EXTRA = new Set(["butter", "ghee", "cream", "ice-cream", "pizza", "honey"]);
/** What eating a food requires: "plant" | "dairy" | "egg" | "fish" | "meat" */
export function dietOf(f) {
  if (MEAT.has(f.k)) return "meat";
  if (FISH.has(f.k)) return "fish";
  if (EGG.has(f.k)) return "egg";
  if ((f.g === "dairy" && f.k !== "soy-milk") || DAIRY_EXTRA.has(f.k)) return "dairy";
  return "plant";
}
const PATTERN_ALLOWS = {
  vegan: ["plant"], vegetarian: ["plant", "dairy"], eggetarian: ["plant", "dairy", "egg"],
  pescatarian: ["plant", "dairy", "egg", "fish"], omnivore: ["plant", "dairy", "egg", "fish", "meat"],
};
/** The kinds of food this person eats: their stated pattern plus anything already in the plan. */
export function allowedDiets(plan, pattern) {
  const set = new Set(PATTERN_ALLOWS[pattern] || PATTERN_ALLOWS.omnivore);
  for (let w = 0; w < WEEKS; w++) for (const { plate } of weekPlates(plan, w)) for (const it of plate.items) { const f = food(it.k); if (f) set.add(dietOf(f)); }
  return set;
}
/** What a food does on the plate, for like-for-like swaps. Null = not swapped (sauces, sweets, drinks). */
export function roleOf(f) {
  if (!f) return null;
  if (["processed", "sugary", "mixed", "extra", "drink", "juice"].includes(f.hep)) return null;
  if (f.g === "grain") return "grain";
  if (f.g === "pulse" || f.g === "protein") return "protein";
  if (f.g === "nut") return "nut";
  if (f.g === "dairy") return "dairy";
  if (f.hep === "veg") return ["garlic", "ginger", "coriander"].includes(f.k) ? null : "veg";
  if (f.hep === "fruit") return "fruit";
  if (f.hep === "oil") return "oil";
  return null;
}
// Healthy Eating Plate groups we never swap INTO: "limit red meat and cheese", "avoid bacon", "limit butter"
const NOT_INTO = new Set(["processed", "sugary", "mixed", "extra", "butter", "red", "drink", "juice"]);

/** A usual portion: the food's default amount, but never a whole pineapple or melon (over 250 g -> 1 cup or 150 g). */
export function usualPortion(f) {
  // cheese: a slice or wedge USDA weighed, else 1 oz, never "1 cup feta"
  if (f.g === "dairy" && f.hep === "red") {
    const piece = f.p.find(([l]) => /^(slice|wedge)/.test(l));
    return piece ? { q: 1, unit: "p:" + piece[0] } : { q: 1, unit: "oz" };
  }
  const d = defaultAmount(f);
  if (gramsOf(f, d.q, d.unit) <= 250) return d;
  return f.ml ? { q: 1, unit: "cup" } : { q: 150, unit: "g" };
}
/** Foods that carry a nutrient, by amount in a usual portion: [{ k, amount, q, unit, grams }] */
export function typicalSources(k, { limit = 8, allow } = {}) {
  return FOODS.filter((f) => f.n[k] > 0 && (!allow || allow.has(dietOf(f))) && !["sugary", "processed"].includes(f.hep))
    .map((f) => { const d = usualPortion(f); const grams = gramsOf(f, d.q, d.unit); return { k: f.k, amount: (f.n[k] * grams) / 100, grams, ...d }; })
    .sort((a, b) => b.amount - a.amount).slice(0, limit);
}

// where an added food fits
const FITS = {
  breakfast: ["nut", "dairy", "fruit", "grain"], lunch: ["veg", "protein", "grain", "fruit"], dinner: ["veg", "protein", "grain"],
  snack: ["nut", "fruit", "dairy"], drink: ["dairy"], dessert: ["fruit", "dairy"],
};

// ---------- suggestions ----------
const SIDE = ["iron", "calcium", "folate", "vitaminB12", "vitaminC", "vitaminA", "magnesium", "potassium", "zinc", "vitaminD", "fiber", "protein"];
/**
 * Placed suggestions that raise nutrient `k`, looking at the meals eaten in week `week` (0-based).
 * daily: sourced daily references; pattern: the person's eating pattern. Returns up to `limit`, best first:
 * { id, type: "swap"|"add", dayId, dayName, meal, times, itemId?, from?, to, gain (per week, in k's unit),
 *   gainPct (of the week's reference), side: [{ k, delta }], score }
 */
export function suggest(plan, k, { week = 0, daily = {}, pattern = "omnivore", limit = 4 } = {}) {
  const allow = allowedDiets(plan, pattern);
  const plates = weekPlates(plan, week);
  if (!plates.length) return [];
  const days = Math.max(1, homeDays(plan, [week]));
  const refWeek = (key) => (daily[key] ? daily[key] * days : null);
  const now = adequacy(plan, [week], daily);
  const short = new Set(now.filter((r) => r.kind === "target" && r.pct != null && r.pct < 1).map((r) => r.k));
  const sodiumRef = refWeek("sodium");
  const kRef = refWeek(k);
  const per100 = (f, key) => (f.n[key] != null ? f.n[key] : 0);

  // score: gain in k (as a share of its weekly reference), plus small credit for other short nutrients, minus
  // losses in short nutrients and any rise in sodium (vs the limit) or saturated fat
  const delta = (key, fFrom, gFrom, fTo, gTo, times) => ((fTo ? per100(fTo, key) * gTo : 0) - (fFrom ? per100(fFrom, key) * gFrom : 0)) / 100 * times;
  const evaluate = (fFrom, gFrom, fTo, gTo, times) => {
    const gain = delta(k, fFrom, gFrom, fTo, gTo, times);
    if (gain <= 0) return null;
    const gainPct = kRef ? gain / kRef : null;
    let score = gainPct ?? gain / 100;
    const side = [];
    for (const key of SIDE) {
      if (key === k) continue;
      const dd = delta(key, fFrom, gFrom, fTo, gTo, times);
      if (Math.abs(dd) < 1e-9) continue;
      const ref = refWeek(key);
      const pct = ref ? dd / ref : 0;
      if (short.has(key)) score += pct * 0.35;       // helps (or hurts) another low nutrient
      if (ref && Math.abs(pct) >= 0.03) side.push({ k: key, delta: dd, pct });
    }
    const na = delta("sodium", fFrom, gFrom, fTo, gTo, times);
    if (na > 0 && sodiumRef) { score -= (na / sodiumRef) * 0.8; if (na / sodiumRef >= 0.03) side.push({ k: "sodium", delta: na, pct: na / sodiumRef }); }
    const sat = delta("satfat", fFrom, gFrom, fTo, gTo, times);
    if (sat > 0) score -= sat / (days * 20) * 0.5;   // gentle: grams of saturated fat per day added, per 20 g
    side.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
    return { gain, gainPct, score, side: side.slice(0, 3) };
  };

  const out = [];
  // 1) SWAP a food already in a meal for one in the same role that carries much more of k
  for (const { dayId, meal, plate, times } of plates) {
    const day = dayById(plan, dayId);
    for (const it of plate.items) {
      const fFrom = food(it.k);
      const role = roleOf(fFrom);
      if (!role) continue;
      const gFrom = gramsOf(fFrom, it.q, it.unit);
      if (gFrom < 5) continue;
      for (const fTo of FOODS) {
        if (fTo.k === fFrom.k || roleOf(fTo) !== role || NOT_INTO.has(fTo.hep) || !allow.has(dietOf(fTo))) continue;
        if (plate.items.some((x) => x.k === fTo.k)) continue;
        if (per100(fTo, k) <= per100(fFrom, k) * 1.25) continue;      // must carry clearly more
        const to = sameAmount(fFrom, it, fTo);
        const gTo = gramsOf(fTo, to.q, to.unit);
        // one serving of the swap must move the nutrient by at least 10% of a day's reference
        if (daily[k] && ((per100(fTo, k) * gTo - per100(fFrom, k) * gFrom) / 100) < daily[k] * 0.1) continue;
        const ev = evaluate(fFrom, gFrom, fTo, gTo, times);
        if (!ev) continue;
        out.push({ id: uid(), type: "swap", dayId, dayName: day?.name || "", meal, times, itemId: it.id, from: { k: fFrom.k, q: it.q, unit: it.unit }, to: { k: fTo.k, ...to }, ...ev });
      }
    }
  }
  // 2) ADD a usual portion of a good source to the meal it fits, choosing the meal eaten most often
  for (const src of typicalSources(k, { limit: 14, allow })) {
    const fTo = food(src.k);
    if (daily[k] && src.amount < daily[k] * 0.1) continue;            // a portion must bring at least 10% of a day's reference
    const role = roleOf(fTo);
    if (!role || NOT_INTO.has(fTo.hep)) continue;
    const spots = plates.filter(({ meal, plate }) => (FITS[meal] || []).includes(role) && !plate.items.some((x) => x.k === fTo.k))
      .sort((a, b) => b.times - a.times);
    const spot = spots[0];
    if (!spot) continue;
    const ev = evaluate(null, 0, fTo, src.grams, spot.times);
    if (!ev) continue;
    ev.score *= 0.85;                                                 // a swap changes less than an addition
    out.push({ id: uid(), type: "add", dayId: spot.dayId, dayName: dayById(plan, spot.dayId)?.name || "", meal: spot.meal, times: spot.times, to: { k: fTo.k, q: src.q, unit: src.unit }, ...ev });
  }
  // best first, one suggestion per target food and at most two per meal
  out.sort((a, b) => b.score - a.score);
  const seen = new Set(), perMeal = new Map(), pick = [];
  for (const s of out) {
    const mealKey = s.dayId + s.meal;
    if (seen.has(s.to.k) || (perMeal.get(mealKey) || 0) >= 2) continue;
    if (s.gainPct != null && s.gainPct < 0.02) continue;              // too small to matter
    seen.add(s.to.k); perMeal.set(mealKey, (perMeal.get(mealKey) || 0) + 1);
    pick.push(s);
    if (pick.length >= limit) break;
  }
  return pick;
}

/** The same amount of a different food: same cups/spoons when both were weighed by volume, otherwise the same grams. */
export function sameAmount(fFrom, it, fTo) {
  const vol = ["cup", "tbsp", "tsp"].includes(it.unit);
  if (vol && fTo.ml) return { q: it.q, unit: it.unit };
  const g = gramsOf(fFrom, it.q, it.unit);
  // leafy or airy foods (under 0.3 g/ml) swap by space on the plate, not by weight: 1 tomato -> about 1 cup spinach
  if (fFrom.ml && fTo.ml && Math.min(fFrom.ml, fTo.ml) < 0.3) {
    const cups = g / (fFrom.ml * 236.588);
    return { q: Math.max(0.25, Math.round(cups * 4) / 4), unit: "cup" };
  }
  // a named piece of the new food if one is close (within 25%) to the same weight
  const piece = unitsFor(fTo).find((u) => u.id.startsWith("p:") && Math.abs(u.g - g) / g < 0.25);
  if (piece) return { q: 1, unit: piece.id };
  if (fTo.ml) {
    const cups = g / (fTo.ml * 236.588);
    const q = Math.max(0.25, Math.round(cups * 4) / 4);
    return { q, unit: "cup" };
  }
  return { q: Math.max(5, Math.round(g / 5) * 5), unit: "g" };
}

/** Words for a suggestion: "In Day B · Lunch (3× a week), swap 1 cup chickpeas → 1 cup edamame". */
export function describeSuggestion(s) {
  const where = `${s.dayName} · ${MEAL_LABEL[s.meal] || s.meal}${s.times > 1 ? ` (${s.times}× a week)` : ""}`;
  const to = food(s.to.k);
  if (s.type === "swap") {
    const from = food(s.from.k);
    return { where, what: `swap ${describe(from, s.from)} ${from.name.toLowerCase()} → ${describe(to, s.to)} ${to.name.toLowerCase()}` };
  }
  return { where, what: `add ${describe(to, s.to)} ${to.name.toLowerCase()}` };
}

/** Apply a suggestion from week `fromWeek` (0-based) on; earlier weeks keep their meals (plan.applyChange). */
export function applySuggestion(plan, s, fromWeek) {
  return applyChange(plan, {
    dayId: s.dayId, meal: s.meal, fromWeek,
    edit: (plate) => {
      if (s.type === "swap") return { ...plate, items: plate.items.map((it) => (it.id === s.itemId ? { ...it, id: uid(), k: s.to.k, q: s.to.q, unit: s.to.unit } : it)) };
      return { ...plate, items: [...plate.items, { id: uid(), k: s.to.k, q: s.to.q, unit: s.to.unit, ...spotFor(plate.items, food(s.to.k)) }] };
    },
  });
}

export const kindOf = (k) => KIND[k];
