// Things that carry an allergen only in some brands. They are never added to a recipe's `contains` (so they do not
// filter it out); every place that shows or exports the dish says "Check the label: ..." instead. One list, used by
// scripts/articles/build-go-data.mjs, the atlas planner, the meal planners and the shopping-list export.
// Allergen names: dairy egg gluten nuts soy fish shellfish sesame mustard.
const BRAND = [
  [/asafo?etida|\bhing\b|\b(chaat|garam|chole|biryani|pav bhaji|kitchen king) masala\b|curry powder|\bspices\b|spice blend/i, ["gluten", "mustard"], "asafoetida and bought spice blends often have wheat flour, and some have mustard"],
  [/(sambh?ar|saaru|rasam|bisi bele bath) (powder|masala)/i, ["gluten", "mustard", "sesame"], "sambar, saaru and bisi bele bath powders often have wheat, mustard or sesame"],
  [/\bmiso\b/i, ["gluten", "fish"], "some miso is made with barley or wheat, or has fish stock (dashi)"],
  [/soya? sauce|\bshoyu\b/i, ["gluten"], "most soy sauce is brewed with wheat"],
  [/curry paste/i, ["fish", "shellfish"], "curry pastes often have shrimp paste or fish sauce"],
  [/kimchi/i, ["fish", "shellfish"], "kimchi often has fish sauce or shrimp"],
  [/lasagn[ae] (sheets|noodles)/i, ["egg"], "many pasta sheets have egg"],
  [/(canned|tinned) tuna|tuna,? (canned|tinned)/i, ["soy"], "some canned tuna is packed in soy broth"],
  [/\bbread(s|crumbs)?\b|\bpitt?as?\b/i, ["dairy", "egg", "soy", "sesame"], "some breads have milk, egg, soy or sesame"],
  [/corn[ -]tortillas?/i, ["gluten"], "some corn tortillas have wheat flour mixed in"],
  [/parmesan/i, ["egg"], "some hard grating cheeses have lysozyme, an egg protein"],
  [/chocolate/i, ["dairy", "soy"], "chocolate often has milk or soy"],
  [/granola/i, ["sesame"], "some granola has sesame"],
  [/tomato soup/i, ["gluten"], "tinned tomato soup often has wheat flour"],
];

/** The reasons to check a label for these words, skipping a brand risk the dish already lists in `has`. */
export const labelChecks = (words, has = []) => {
  const text = [].concat(words).join(" ");
  return BRAND.filter(([re, al]) => re.test(text) && al.some((a) => !has.includes(a))).map(([, , why]) => why);
};
/** A recipe's own checks, read from its ingredient labels and method. */
export const recipeChecks = (r) => labelChecks([...(r.ingredients || []).map((x) => x.as || ""), ...(r.steps || [])], r.contains || []);
/** The checks for several dishes together (a batch, a shopping list), each said once. */
export const mergeChecks = (dishes) => [...new Set((dishes || []).flatMap((d) => d.check || []))];
/** The one line of plain text, or "" when there is nothing to check. */
export const checkLine = (checks) => (checks?.length ? `Check the label: ${checks.join("; ")}.` : "");
