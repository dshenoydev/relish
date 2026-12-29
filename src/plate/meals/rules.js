// Allergens, eating patterns and daily-value shares for the meal engine. Everything is COMPUTED from a dish's ingredient
// list, so a left-out food is caught wherever it hides (soy sauce, miso, ghee, granola). The map errs on the side of
// leaving a dish out: wheat-free is never assumed for oats, soba, miso or soy sauce.
import { food } from "../build/lib.js";
import { labelChecks } from "../../lib/labelCheck.js";

const A = {
  egg: "egg boiled-egg scrambled-egg mayonnaise noodles",
  milk: "milk milk-2 yogurt greek-yogurt kefir cottage-cheese cheddar mozzarella feta parmesan ricotta cream butter ghee ice-cream dark-chocolate pizza scrambled-egg naan",
  gluten: "pasta pasta-dry noodles soba couscous couscous-dry bulgur bulgur-dry wholewheat-bread white-bread roti wholewheat-roti naan flour-tortilla soy-sauce granola oats miso pizza minestrone",
  soy: "tofu tempeh edamame soy-milk soy-sauce miso dark-chocolate",
  peanut: "peanut-butter peanuts",
  treenut: "almonds walnuts cashews pistachios granola",
  sesame: "sesame tahini hummus",
  fish: "salmon cod tilapia tuna sardines",
  shellfish: "shrimp",
  mustard: "mayonnaise",
  pork: "bacon",
  beef: "beef-mince",
};
const OF = {};
for (const [al, keys] of Object.entries(A)) for (const k of keys.split(" ")) (OF[k] ||= new Set()).add(al);
export const ALLERGENS = [
  ["egg", "Egg"], ["milk", "Milk and dairy"], ["gluten", "Wheat and gluten"], ["soy", "Soy"], ["peanut", "Peanut"],
  ["treenut", "Tree nuts"], ["sesame", "Sesame"], ["fish", "Fish"], ["shellfish", "Shellfish"], ["mustard", "Mustard"],
];
const MEAT = new Set("chicken-breast chicken-thigh bacon beef-mince lamb-mince".split(" "));
const baseKey = (k) => String(k).replace(/-dry$/, "");

// Foods from the world tables have no hand-checked entry: their name can raise a flag, but never clear one.
const NAMED = {
  egg: /\b(eggs?|omelet\w*|mayonnaise)\b/i, milk: /\b(milk|cheese|yogurt|curd|butter|cream|paneer|ghee|lasagn\w*)\b/i,
  gluten: /\b(wheat|bread|pasta|noodles?|lasagn\w*|naan|roti|couscous)\b/i, soy: /\b(soy\w*|tofu)\b/i, peanut: /\b(peanuts?|groundnuts?|satay)\b/i,
  treenut: /\b(almonds?|walnuts?|cashews?|pistachios?)\b/i, sesame: /\b(sesame|tahini)\b/i, fish: /\b(fish|tuna|salmon|sardines?|anchov\w*)\b/i,
  shellfish: /\b(shrimps?|prawns?|crab|lobster)\b/i, mustard: /\b(mustard|sarson)\b/i,
};
/** The plain ingredient keys behind a key: a dish built on the plate is opened into what went into it. */
function parts(k, seen = new Set()) {
  const sub = food(k)?.dish?.ingredients;
  if (!sub?.length || seen.has(k)) return [k];
  seen.add(k);
  return sub.flatMap((x) => parts(x.k, seen));
}
const listed = (k) => OF[k] || OF[baseKey(k)] || (String(k).includes(":") ? Object.keys(NAMED).filter((a) => NAMED[a].test(food(k)?.name || "")) : []);
/** True when a food (or anything inside it) comes from a table nobody has checked for allergens. */
export const unchecked = (k) => parts(k).some((x) => String(x).includes(":"));

/** Every allergen in a dish, with the ingredient that brings it. */
export function allergensOf(dish) {
  const out = {};
  for (const [k] of dish.ing) for (const p of parts(k)) for (const a of listed(p)) (out[a] ||= []).push(k);
  return out;
}
const AS_LABEL = { milk: "dairy", peanut: "nuts", treenut: "nuts" };
/** Brand-dependent allergens to check on the label. `items` are the foods of an edited meal. A dish named for a
 *  masala, curry or sambar is usually made with a bought powder, so its name counts too. */
export function checksOf(dish, items, name) {
  const ing = items?.length ? items.map((i) => [i.k]) : dish.ing;
  const title = name || dish.name;
  // a dish built on the plate is opened into its foods too, so bread or miso inside it is still seen
  const words = ing.flatMap(([k]) => [...new Set([k, ...parts(k)])]).map((k) => `${k.replace(/-/g, " ")} ${food(k)?.name || ""}`);
  if (/\b(masala|tikka|curry)\b/i.test(title)) words.push("spice blend");
  if (/\bsambar\b/i.test(title)) words.push("sambar powder");
  return labelChecks(words, Object.keys(allergensOf({ ing })).map((a) => AS_LABEL[a] || a));
}
export const hasMeat = (dish) => dish.ing.some(([k]) => MEAT.has(k));
export const hasFish = (dish) => dish.ing.some(([k]) => OF[k]?.has("fish") || OF[k]?.has("shellfish"));
export const hasEgg = (dish) => dish.ing.some(([k]) => OF[k]?.has("egg"));
export const hasMilk = (dish) => dish.ing.some(([k]) => OF[k]?.has("milk"));
export const hasHoney = (dish) => dish.ing.some(([k]) => k === "honey");

export const PATTERNS = [
  ["any", "I eat everything"], ["pescatarian", "Fish, no meat"], ["eggetarian", "Vegetarian with eggs"],
  ["vegetarian", "Vegetarian, no eggs"], ["vegan", "Vegan"],
];
export function patternOk(dish, pattern) {
  if (pattern === "any" || !pattern) return true;
  if (hasMeat(dish)) return false;
  if (pattern === "pescatarian") return true;
  if (hasFish(dish)) return false;
  if (pattern === "eggetarian") return true;
  if (hasEgg(dish) && pattern !== "eggetarian") return false;
  if (pattern === "vegetarian") return true;
  return !hasMilk(dish) && !hasHoney(dish);
}
/** Foods or allergens left out: `out` = { allergens: [ids], foods: [keys], noPork, noBeef } -> the reason a dish is barred, or "". */
export function barred(dish, out = {}) {
  const al = allergensOf(dish);
  for (const a of out.allergens || []) if (al[a]) return a;
  for (const [k] of dish.ing) if ((out.foods || []).includes(k) || (out.foods || []).includes(baseKey(k))) return k;
  if (out.noPork && al.pork) return "pork";
  if (out.noBeef && al.beef) return "beef";
  return "";
}

// Daily values: the U.S. FDA's adult Daily Values (21 CFR 101.9, 2016 label rule), the reference the Nutrition Facts label
// uses. A share of one is a way to read a number, not something anyone is told to reach.
export const DV = {
  protein: { v: 50, u: "g", label: "Protein" }, fiber: { v: 28, u: "g", label: "Fibre" },
  iron: { v: 18, u: "mg", label: "Iron" }, calcium: { v: 1300, u: "mg", label: "Calcium" }, magnesium: { v: 420, u: "mg", label: "Magnesium" },
  zinc: { v: 11, u: "mg", label: "Zinc" }, potassium: { v: 4700, u: "mg", label: "Potassium" },
  vitaminC: { v: 90, u: "mg", label: "Vitamin C" }, folate: { v: 400, u: "µg", label: "Folate" }, vitaminA: { v: 900, u: "µg", label: "Vitamin A" },
  vitaminB12: { v: 2.4, u: "µg", label: "Vitamin B12" }, vitaminD: { v: 20, u: "µg", label: "Vitamin D" },
};
export const DV_SOURCE = { label: "FDA Daily Values for adults", url: "https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels" };
export const MACROS = [["protein", "Protein"], ["carbs", "Carbs"], ["fat", "Fat"], ["fiber", "Fibre"]];

/** Items for a dish: grams of each plate food. */
export const itemsOf = (dish) => dish.ing.map(([k, g], i) => ({ id: `${dish.id}-${i}`, k, q: g, unit: "g" })).filter((it) => food(it.k));
