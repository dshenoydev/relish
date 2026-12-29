// The allergy hard filter for the planner. Pure (no React, no storage), so the engine and the tests share one rule.
//
// A dish is LEFT OUT when any allergy the person picked is found in it, by any of three readings:
//   1. the hand-written annotation (annotations.json: allergens), with its names normalised to the chip ids,
//   2. the recipe's `contains` tags (dairy, nuts, gluten, ...), mapped to the same allergen names,
//   3. the words of its ingredient labels (ghee, tahini, shrimp, bread, ...), so a missing tag cannot hide one.
// Fail closed, three ways: a dish with NO allergen data (the annotation has no allergens list) is left out while
// any allergy is set; an annotation name we do not recognise is left out while any allergy is set; and a picked
// value that is not a list (a bare string, say) is read as a picked allergy, never as none.
// With no allergy picked, nothing is filtered.

/** The allergy chips shown on the planner (ids as stored in plan state). */
export const ALLERGY_CHIPS = [
  ["milk", "Milk"], ["egg", "Egg"], ["fish", "Fish"], ["shellfish", "Shellfish"], ["tree-nuts", "Tree nuts"],
  ["peanuts", "Peanuts"], ["wheat", "Wheat"], ["gluten", "Gluten"], ["soy", "Soy"], ["sesame", "Sesame"], ["mustard", "Mustard"],
  ["celery", "Celery"],
];
const CHIP_IDS = new Set(ALLERGY_CHIPS.map(([id]) => id));

// `contains` tags and annotation names that are not chip ids -> the allergen ids they cover.
// "poultry" is not an allergen on the chip list.
const ALIAS = {
  dairy: ["milk"], lactose: ["milk"], milk: ["milk"], eggs: ["egg"], egg: ["egg"],
  nuts: ["tree-nuts", "peanuts"], nut: ["tree-nuts"], "tree nuts": ["tree-nuts"], "tree-nuts": ["tree-nuts"],
  peanut: ["peanuts"], peanuts: ["peanuts"], groundnut: ["peanuts"],
  gluten: ["gluten", "wheat"], wheat: ["wheat", "gluten"], soya: ["soy"], soy: ["soy"],
  sesame: ["sesame"], fish: ["fish"], shellfish: ["shellfish"], mustard: ["mustard"], celery: ["celery"],
};
const norm = (a) => String(a).trim().toLowerCase();

// Ingredient words -> allergen. Word-boundary matches, so "coconut" is not "nut" and "nutmeg" is not "nut".
const WORDS = [
  ["milk", /\b(milk|cream|butter|ghee|yogh?urt|curd|dahi|khoya|paneer|cheese|cheddar|mozzarella|feta|parmesan|ricotta|kefir|whey|casein|dairy|buttermilk|ice cream|custard)\b/],
  ["egg", /\b(eggs?|mayo|mayonnaise|aioli|albumen|meringue)\b/],
  ["wheat", /\b(wheat|atta|maida|semolina|sooji|suji|rava|bread|breadcrumbs|pasta|noodles?|udon|soba|couscous|bulgur|seitan|durum|spelt|kamut|farro|triticale|naan|roti|tortillas?)\b/],
  ["gluten", /\b(barley|rye|malt|oats?|seitan|soy sauce|shoyu|tamari|miso)\b/],
  ["soy", /\b(soy|soya|soybeans?|soymilk|tofu|tempeh|edamame|miso|tamari|shoyu|gochujang)\b/],
  ["peanuts", /\b(peanuts?|groundnuts?|satay)\b/],
  ["tree-nuts", /\b(almonds?|cashews?|walnuts?|pistachios?|hazelnuts?|pecans?|macadamias?|nuts?|chestnuts?)\b/],
  ["sesame", /\b(sesame|tahini|gingelly|halva|halwa)\b/],
  ["fish", /\b(fish|salmon|cod|tuna|sardines?|anchov(y|ies)|mackerel|tilapia|hilsa|pomfret|trout|herring|halibut|bonito|dashi|surimi|fish sauce|nam pla)\b/],
  ["shellfish", /\b(shrimps?|prawns?|crabs?|lobsters?|langoustines?|crayfish|mussels?|clams?|oysters?|scallops?|squid|octopus)\b/],
  ["mustard", /\b(mustard|dijon)\b/],
  ["celery", /\b(celery|celeriac)\b/],
];
// "flour" is wheat only when it is not one of the flours that are not wheat.
const NOT_WHEAT_FLOUR = /\b(rice|bajra|besan|chickpea|corn|maize|millet|teff|buckwheat|sorghum|jowar|ragi|coconut|almond|soy|tapioca|potato)\s+flour\b/;
// Wheat implies gluten (the chip for it), so a dish with bread or pasta is left out by either chip.
const IMPLIES = { wheat: ["gluten"], gluten: ["wheat"] };

/** The allergen ids a dish carries, with the reason each was found. Unknown annotation names come back as "unknown:<name>". */
export function allergensFor(recipe, annotation = {}) {
  const found = new Map(); // allergen -> reason string
  const add = (a, why) => {
    if (found.has(a)) return;
    found.set(a, why);
    for (const b of IMPLIES[a] || []) if (!found.has(b)) found.set(b, `${why} (implies ${b})`);
  };
  for (const a of annotation?.allergens || []) {
    const key = norm(a);
    const ids = ALIAS[key] || (CHIP_IDS.has(key) ? [key] : null);
    if (!ids) { add(`unknown:${key}`, "annotation name not recognised"); continue; }
    for (const id of ids) add(id, "annotation");
  }
  for (const c of recipe?.contains || []) {
    const ids = ALIAS[norm(c)] || [];
    for (const id of ids) add(id, `tagged ${c}`);
  }
  for (const ing of recipe?.ingredients || []) {
    const label = String(ing?.as || "").toLowerCase();
    for (const [a, re] of WORDS) if (re.test(label)) add(a, `ingredient "${ing.as}"`);
    if (/\bflour\b/.test(label) && !NOT_WHEAT_FLOUR.test(label)) add("wheat", `ingredient "${ing.as}"`);
  }
  return found;
}

/** The picked allergies as a list: an array, a Set, or a single value (read as one picked allergy, never as none). */
function pickedList(allergies) {
  if (allergies == null) return [];
  if (typeof allergies === "string") return allergies.trim() ? [norm(allergies)] : [];
  try { return [...new Set([...allergies].map(norm).filter(Boolean))]; } catch { return ["unreadable-allergy-value"]; }
}

/**
 * Whether a dish may be shown for these allergies.
 * @returns {{ ok: boolean, why: string }} ok=false means left out; `why` says what caught it (or why it is silent).
 */
export function allergyVerdict(recipe, annotation, allergies) {
  const picked = pickedList(allergies);
  if (!picked.length) return { ok: true, why: "" };
  const known = annotation && Array.isArray(annotation.allergens);
  const found = allergensFor(recipe, annotation);
  for (const a of picked) if (found.has(a)) return { ok: false, why: `${a}: ${found.get(a)}` };
  for (const [a, why] of found) if (a.startsWith("unknown:")) return { ok: false, why: `${why}: ${a.slice(8)}` };
  if (!known) return { ok: false, why: "no allergen data for this dish (left out while an allergy is set)" };
  return { ok: true, why: "" };
}
