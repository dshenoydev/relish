// The plan builder's own data, separate from the 2.8 MB atlas model (src/atlas/data.js), so a light page such as
// /plate can build a plan without downloading every nutrient, species and map. vite.config.js puts this module and
// the JSON it reads in their own "planner-data" chunk; data.js re-exports these values for the atlas.
// Also holds the small helpers the quick start, the plan builder and /plate share (no React, no atlas UI).
import plannerJson from "../data/planner.json";
import recipesGlobal from "../data/recipes-global.json";
import recipesSouthAsian from "../data/recipes-south-asian.json";
import foodsJson from "../data/foods.json";
import annotationsJson from "../data/annotations.json";
import householdJson from "../data/household.json";
import shortsJson from "../data/shorts.json";
import costJson from "../data/cost.json";
import groceriesJson from "../data/groceries.json";
import { recipeChecks } from "../../lib/labelCheck.js";

export const planner = plannerJson || null;
export const foodTable = foodsJson?.foods || {};
/** Relish is whole-food only: creator treats built on protein powder are shown, labelled, but not planned. */
const POWDER = /whey|protein powder|casein|isolate|pea protein/i;
export const usesPowder = (s) => (s.ingredients || []).some((i) => POWDER.test(`${i.as || ""} ${foodTable[i.food]?.name || ""}`));
export const recipes = [
  ...[recipesGlobal, recipesSouthAsian].flatMap((f) => f?.recipes || []),
  // creator treats from short-form video: stored per batch, converted to per serving
  ...(shortsJson?.shorts || []).filter((x) => x.id && Array.isArray(x.ingredients) && !usesPowder(x)).map((x) => ({
    ...x, isShort: true, slot: x.slot || "addon", name: x.title, prepMinutes: x.prepMinutes || 25,
    ingredients: x.ingredients.map((g) => ({ ...g, grams: (Number(g.grams) || 0) / Math.max(1, Number(x.servings) || 1) })),
  })),
].map((r) => ({ ...r, check: recipeChecks(r) })); // brand-dependent allergens, shown wherever the dish is
export const annotations = annotationsJson?.recipes || {};
export const householdData = householdJson || null;
/** USD price per gram, merged from cost.json and groceries.json (first sourced price wins). */
export const pricePerGram = (() => {
  const m = new Map();
  for (const f of [costJson, groceriesJson]) {
    for (const p of f?.prices || []) if (p.currency === "USD" && p.pricePer100g > 0 && !m.has(p.food)) m.set(p.food, p.pricePer100g / 100);
  }
  return m;
})();

/** Sources cited by the planner and the recipes, by id. */
export const plannerRefs = (() => {
  const m = new Map();
  for (const f of [plannerJson, recipesGlobal, recipesSouthAsian, householdJson]) for (const r of f?.refs || []) if (r && r.id && r.url && !m.has(r.id)) m.set(r.id, r);
  return m;
})();
export const resolvePlannerRefs = (ids) => [...new Set((ids || []).map((id) => plannerRefs.get(id)).filter(Boolean))];

/* ---- shared helpers (were in PlanBuilder.jsx / KitchenPlan.jsx; those files re-export them) ---- */
export const PATTERNS = [["omnivore", "Everything"], ["pescatarian", "Pescatarian"], ["eggetarian", "Eggetarian"], ["vegetarian", "Vegetarian"], ["vegan", "Vegan"]];
export const GOALS = [["maintain", "Hold steady"], ["lean", "Lean out slowly"], ["gain", "Build"]];

// Map the planner's camelCase nutrient keys to the atlas nutrient ids used in adjustments.
const ADJ_ID = { vitaminD: "vitamin-d", vitaminB12: "vitamin-b12", omega3: "omega-3-dha", vitaminA: "vitamin-a", vitaminC: "vitamin-c" };
/** The evidence notes (from planner.json) that apply to nutrient key `k` for these targets' pattern and lives. */
export function gapNotes(t, k) {
  const id = ADJ_ID[k] || k;
  const adjs = [...(t.pattern?.adjustments || []), ...t.protos.filter((p) => p.sessions > 0).flatMap((p) => p.def.adjustments || [])];
  return adjs.filter((a) => a.nutrient === id || a.key === k);
}

/** Household portion multiplier: each member's energy need relative to the planner's person. */
export function householdMultiplier(members, userEnergy, userSex) {
  const bands = householdData?.energyByAge || [];
  const find = (age, sex) => bands.find((b) => age >= b.ageFrom && age <= (b.ageTo ?? 200) && (b.sex === "any" || b.sex === sex)) || bands.find((b) => age >= b.ageFrom && age <= (b.ageTo ?? 200));
  let total = 1;
  for (const m of members || []) {
    const b = find(Number(m.age) || 30, m.sex || userSex);
    total += b?.kcal ? b.kcal / Math.max(1, userEnergy) : 1;
  }
  return Math.round(total * 10) / 10;
}

// Ayurvedic lean is offered only as a flavour preference; doshas are not a validated scientific construct.
export const AYUR = { "": null, vata: ["savory", "creamy", "sweet", "mild"], pitta: ["mild", "herby", "creamy"], kapha: ["spicy", "tangy", "herby"] };
export function ayurFlavors(dosha) { return AYUR[dosha || ""] || []; }
