// Closest-recipe matching for the "Let's go" tools. Pure: no imports, runs in the browser and in node tests.
// Only typed words are matched (a drawing is never read). A match must share a dish word with the recipe's name or
// other names; ingredient words alone can suggest, but are labelled as such. No good match returns none: never forced.

const STOP = new Set(["a", "an", "the", "of", "and", "or", "with", "on", "in", "for", "to", "my", "some", "then", "i", "make", "if", "im", "home",
  "late", "one", "two", "three", "bowl", "plate", "pot", "big", "small", "plain", "simple", "quick", "easy", "fresh", "cooked", "style", "it", "is",
  "something", "filling", "handful", "glass", "cup", "katori", "tonight", "today", "this", "week"]);
// words people use for the same food; every word in a group maps to the first
const SAME = [
  ["curd", "dahi", "yogurt", "yoghurt", "yogurts"], ["egg", "eggs", "anda", "ande"], ["omelette", "omelet", "omlette"],
  ["chana", "chickpea", "chickpeas", "chole", "chhole", "garbanzo"], ["dal", "dhal", "daal", "lentil", "lentils", "parippu", "pappu"],
  ["rice", "chawal", "bhat", "bhaat"], ["roti", "rotis", "chapati", "chapatti", "phulka"], ["rajma", "kidney"], ["paneer", "panir"],
  ["spinach", "palak", "saag"], ["potato", "potatoes", "aloo", "batata"], ["peas", "matar", "mattar", "pea"], ["khichdi", "khichri", "kitchari"],
  ["bhurji", "scrambled", "scramble"], ["moong", "mung"], ["peanut", "peanuts", "groundnut"], ["tomato", "tomatoes", "tamatar"],
  ["onion", "onions", "kanda", "pyaz"], ["sprouts", "sprout", "sprouted"], ["oats", "oat", "oatmeal", "porridge"], ["chicken", "murgh"],
  ["fish", "machli"], ["bean", "beans"], ["boiled", "boil"], ["buttermilk", "chaas", "chhaas"], ["banana", "bananas"], ["bread", "toast"],
];
const CANON = new Map(SAME.flatMap((g) => g.map((w) => [w, g[0]])));
// what each allergen word means on the page
export const ALLERGEN_LABEL = { dairy: "milk", egg: "egg", gluten: "wheat (gluten)", nuts: "nuts or peanuts", soy: "soy", fish: "fish", shellfish: "shellfish",
  sesame: "sesame", mustard: "mustard", poultry: "chicken or other poultry", meat: "meat" };

export const words = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z\s-]/g, " ").split(/[\s-]+/)
  .filter((w) => w.length > 1 && !STOP.has(w)).map((w) => CANON.get(w) || CANON.get(w.replace(/s$/, "")) || w.replace(/(?<=[a-z]{3})s$/, ""));

/** The dish words in a typed card: what follows "then I make / I'll have / I eat", else the whole line. */
export function dishIn(line) {
  const m = /\b(?:then|so)?\s*i(?:'ll| will)?\s+(?:make|have|eat|cook|heat|order|grab)\s+(.+)$/i.exec(String(line || "").replace(/[.!'"’]+$/g, ""));
  return (m ? m[1] : String(line || "")).trim();
}

function score(q, r, raw = []) {
  const name = new Set(words(`${r.name} ${(r.aka || []).join(" ")}`));
  const ing = new Set((r.ing || []).flatMap((x) => words(x[0])));
  const inName = q.filter((w) => name.has(w)), inIng = q.filter((w) => !name.has(w) && ing.has(w));
  const s = (inName.length * 3 + inIng.length) / (q.length * 3);
  // a short recipe name that the words cover well beats a long one that happens to contain them
  const cover = inName.length / Math.max(1, name.size);
  // the reader's own spelling in the name beats a synonym ("dal" prefers a dish called dal over one called pappu)
  const lit = raw.filter((w) => r.name.toLowerCase().includes(w)).length / Math.max(1, raw.length);
  // a checked card wins a tie with an equally good repository recipe (the relish session's checked cards are preferred), never a better match
  const checked = r.source === "card" ? 0.2 : 0;
  return { s: s + cover * 0.25 + lit * 0.2 + checked, inName, inIng };
}

/**
 * matchRecipes("yogurt bowl", recipes) -> { best, others, none }
 *   best / others: { recipe, strength: "name" | "ingredients", why: "…" }; best is null when nothing shares a dish word.
 */
export function matchRecipes(text, recipes, { want = 3 } = {}) {
  const q = [...new Set(words(text))];
  if (!q.length) return { best: null, others: [], none: true, asked: [] };
  const raw = String(text).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !STOP.has(w));
  const ranked = recipes.map((r) => ({ r, ...score(q, r, raw) })).filter((x) => x.inName.length || x.inIng.length)
    .sort((a, b) => b.s - a.s || (a.r.minutes || 99) - (b.r.minutes || 99));
  const show = (x) => ({
    recipe: x.r, strength: x.inName.length ? "name" : "ingredients",
    why: x.inName.length
      ? `Matched on ${list(x.inName)} in the dish's name${x.inIng.length ? `, and ${list(x.inIng)} in what goes into it` : ""}.`
      : `No dish by that name. This one uses ${list(x.inIng)}.`,
  });
  // a close match shares most of the typed dish words with the dish's name: one shared word out of two ("masala") is not close
  const strong = ranked.filter((x) => x.inName.length / q.length >= 0.6);
  const best = strong.length ? show(strong[0]) : null;
  const rest = ranked.filter((x) => x.r !== strong[0]?.r).slice(0, best ? want - 1 : want).map(show);
  return { best, others: rest, none: !best && !rest.length, asked: q };
}
const list = (a) => a.map((w) => `“${w}”`).join(a.length === 2 ? " and " : ", ");

/** Only the recipes with a steps list: the cook-along needs one, so a recipe without steps is never offered for it. */
export const withSteps = (recipes) => (recipes || []).filter((r) => Array.isArray(r.steps) && r.steps.some((s) => typeof s === "string" && s.trim()));

/**
 * cookPick({ dish, text }, recipes) -> { recipe, closest, why } or null
 *   The recipe a Cook step cooks: the dish the step names, when a recipe with steps matches it (closest: false).
 *   Otherwise the closest recipe with steps, found from the step's own words (closest: true, shown as "Closest recipe").
 *   Only ever a recipe that is in `recipes`; null when no recipe shares a word with the step.
 */
export function cookPick({ dish = "", text = "" }, recipes) {
  const pool = withSteps(recipes);
  const named = dish ? matchRecipes(dish, pool).best : null;
  if (named) return { recipe: named.recipe, closest: false, why: named.why };
  const near = matchRecipes(text || dish, pool, { want: 1 });
  const c = near.best || near.others[0];
  return c ? { recipe: c.recipe, closest: true, why: c.why } : null;
}

/** Foods for a chooser slot named in a plan ("a protein", "a plant", "something filling"). Null when the slot names no group. */
const SLOT_GROUPS = [
  [/protein/i, ["protein", "pulse", "dairy"], "Protein"],
  [/\b(plant|vegetable|veg|sabzi|greens?|salad)\b/i, ["veg", "fruit"], "Plant"],
  [/\b(filling|grain|starch|carb|rice or roti)\b/i, ["grain"], "Something filling"],
  [/\bfruit\b/i, ["fruit"], "Fruit"],
  [/\b(nut|seed)s?\b/i, ["nut"], "Nuts and seeds"],
  [/\b(pulse|dal|bean)s?\b/i, ["pulse"], "Dal and beans"],
];
export function slotFoods(label, foods) {
  const hit = SLOT_GROUPS.find(([re]) => re.test(label));
  if (!hit) return null;
  // South Asian staples first: the site's readers are South Asian-first
  const FIRST = /dal|dahi|egg|paneer|chickpea|rice|roti|chapati|poha|spinach|banana|kidney|mung|peanut|oats/i;
  const pool = foods.filter((f) => hit[1].includes(f.g) && !/, dry$/.test(f.name));
  return { title: hit[2], foods: [...pool.filter((f) => FIRST.test(f.name)), ...pool.filter((f) => !FIRST.test(f.name))] };
}

/** The food card for a shopping word ("dal", "frozen peas"): best plate-builder food sharing a word, or null. */
export function foodFor(item, foods) {
  const q = words(item);
  if (!q.length) return null;
  let best = null, top = 0;
  for (const f of foods) {
    const n = new Set(words(`${f.name} ${f.aka.join(" ")}`));
    const s = q.filter((w) => n.has(w)).length / q.length - (/, dry$|canned/i.test(f.name) && !/dry|dried|canned|can\b/i.test(item) ? 0.01 : 0);
    // among equal hits, the food whose own name is shortest is the plain one ("Egg" before "Egg noodles")
    const t = s - n.size * 0.001;
    if (s > 0 && t > top) { top = t; best = f; }
  }
  return top >= 0.45 ? best : null;
}

/** Shopping-list lines for a recipe: [{ name, display }] */
export const recipeItems = (r) => (r?.ing || []).map(([as, g, amt]) => ({ name: String(as).replace(/\s*\([^)]*\d[^)]*\)/g, "").split(",")[0], qty: g || undefined, unit: g ? "g" : undefined, display: `${as}${g ? ` (${g} g)` : amt ? ` (${amt})` : ""}`, grams: g }));
export function recipeText(r, url = "") {
  return [r.name, "", r.serves ? `Amounts for ${r.serves} serving${r.serves > 1 ? "s" : ""}.` : "", r.minutes ? `About ${r.minutes} minutes.` : "", `Contains: ${r.contains.length ? r.contains.map((c) => ALLERGEN_LABEL[c] || c).join(", ") : "none of the listed allergens; check your own labels"}.`, ...(r.check?.length ? [`Check the label: ${r.check.join("; ")}.`] : []), "",
    "You need:", ...r.ing.map(([as, g, amt]) => `- ${as}${g ? ` (${g} g)` : amt ? ` (${amt})` : ""}`), "", "Method:", ...r.steps.map((s, i) => `${i + 1}. ${s}`), "", r.keeps ? `Keeping: ${r.keeps}` : "", url ? `From Relish: ${url}` : ""].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
}

// Which store a shopping word usually needs. "desi": an Indian or other South Asian grocer is the dependable place.
const DESI = /\b(atta|besan|dal|poha|paneer|ghee|hing|jeera|haldi|amchur|amla|curry leaves|methi|makhana|khakhra|chana|rajma|ragi|bajra|jowar|kuttu|rajgira|sattu|sabudana|rava|sooji|idli|sona masoori|matta rice|basmati|jaggery|tamarind|mustard oil|kokum|lauki|karela|bhindi|palak|sev|chikki|chaat masala|saunf|til|moong|soya? chunks|mustard seeds|tulsi|moringa|raw mango|raw banana|ash gourd|chaulai|amaranth|parathas?|halim|urad|masoor|toor|sendha|shakarkandi|dahi|alsi|dry ginger|dried red chillies|mula|curd)\b/i;
const WORLD = /\b(aj[ií]es|ampalaya|calamansi|callaloo|dasheen|egusi|gandules|galunggong|bangus|gungo|kangkong|nopales|scotch bonnet|teff|injera|shiro|ʻuala|poi|kalo|limu|ulu|lūʻau|plantains?|cassava|chayote|culantro|sitaw|labanos|monggo|hominy|hibiscus|fava|gundruk|bitter leaf|kalabasa|escallion|calabacitas|sinigang|misir|green bananas|yam|kasha)\b/i;
export const storeOf = (item) => (WORLD.test(item) ? "world" : DESI.test(item) ? "desi" : "any");
export const STORE_LABEL = { any: "Any supermarket", desi: "Indian or South Asian store", world: "Specialist or international store" };
