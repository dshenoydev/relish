// The atlas sections the chat may link to. Shared by the client (to turn [[plate:id|label]] and
// [[nutrient:id|label]] tokens into buttons) and by functions/api/chat.js (to list the allowed ids in
// the system prompt). Plain data, no Vite-only imports, so wrangler's esbuild can bundle it.
//
// PLATES mirrors the CONTENTS array at the top of src/atlas/AtlasPage.jsx; NUTRIENTS mirrors the ids and
// names in src/atlas/data/nutrients-*.json. If either changes, update this file (unknown ids simply
// render as plain text, so a stale list fails safe).

export const PLATES = [
  ["index", "I", "The index of nutrients"],
  ["models", "II", "Your body, other bodies"],
  ["questions", "III", "Questions people actually ask"],
  ["gametime", "IV", "Gametime decisions"],
  ["myths", "V", "Mythbusters"],
  ["plan", "VI", "Build your plan"],
  ["triage", "VII", "When not to listen to a recipe"],
  ["minimum", "VIII", "The bare-minimum three"],
  ["regions", "IX", "Fill the gap where you live"],
  ["timing", "X", "When to eat"],
  ["appetite", "XI", "Hunger, fullness and fasting"],
  ["table", "XII", "The body at the table"],
  ["treats", "XIII", "Treats and thinking traps"],
  ["shorts", "XIV", "It's too good to be true"],
  ["cost", "XV", "Cost, and eating away from home"],
  ["groceries", "XVI", "Where to buy, and who you feed"],
  ["hunger", "XVII", "Hidden hunger"],
  ["world", "XVIII", "The world, and why"],
  ["india", "XIX", "The India lens"],
  ["living", "XX", "Living things"],
  ["experiments", "XXI", "Thought experiments"],
  ["civilizations", "XXII", "Civilizations"],
  ["body", "XXIII", "The body and the lives we lead"],
  ["cells", "XXIV", "The cell atlas"],
  ["chemistry", "XXV", "The chemistry"],
  ["cases", "XXVI", "When illness changes the arithmetic"],
  ["mind", "XXVII", "The mind at the table"],
  ["labels", "XXVIII", "The label and the shelf"],
  ["frontier", "XXIX", "The next protein"],
  ["method", "XXX", "Method and sources"],
];

export const NUTRIENTS = [
  ["water", "Water"], ["fiber", "Dietary fibre"], ["creatine", "Creatine"], ["carnitine", "Carnitine"],
  ["coenzyme-q10", "Coenzyme Q10"], ["alpha-lipoic-acid", "Alpha-lipoic acid"], ["inositol", "Inositol"], ["betaine", "Betaine"],
  ["beta-carotene", "Beta-carotene"], ["lutein-zeaxanthin", "Lutein and zeaxanthin"], ["lycopene", "Lycopene"], ["astaxanthin", "Astaxanthin"],
  ["flavanols", "Flavanols"], ["anthocyanins", "Anthocyanins"], ["curcuminoids", "Curcuminoids"], ["sulforaphane", "Sulforaphane"],
  ["ergothioneine", "Ergothioneine"], ["queuine", "Queuine"], ["pqq", "Pyrroloquinoline quinone"], ["nitrate", "Dietary nitrate"],
  ["polyamines", "Polyamines (spermidine)"], ["linoleic-acid", "Linoleic acid"], ["omega-3-ala", "Alpha-linolenic acid (ALA)"],
  ["omega-3-epa", "Eicosapentaenoic acid (EPA)"], ["omega-3-dha", "Docosahexaenoic acid (DHA)"], ["arachidonic-acid", "Arachidonic acid"],
  ["histidine", "Histidine"], ["isoleucine", "Isoleucine"], ["leucine", "Leucine"], ["lysine", "Lysine"], ["methionine", "Methionine"],
  ["phenylalanine", "Phenylalanine"], ["threonine", "Threonine"], ["tryptophan", "Tryptophan"], ["valine", "Valine"],
  ["arginine", "Arginine"], ["cysteine", "Cysteine"], ["glutamine", "Glutamine"], ["glycine", "Glycine"], ["proline", "Proline"],
  ["tyrosine", "Tyrosine"], ["taurine", "Taurine"], ["calcium", "Calcium"], ["phosphorus", "Phosphorus"], ["magnesium", "Magnesium"],
  ["sodium", "Sodium"], ["potassium", "Potassium"], ["chloride", "Chloride"], ["sulfur", "Sulfur"], ["iron", "Iron"], ["zinc", "Zinc"],
  ["copper", "Copper"], ["manganese", "Manganese"], ["iodine", "Iodine"], ["selenium", "Selenium"], ["molybdenum", "Molybdenum"],
  ["chromium", "Chromium"], ["fluoride", "Fluoride"], ["cobalt", "Cobalt"], ["boron", "Boron"], ["silicon", "Silicon"], ["nickel", "Nickel"],
  ["vanadium", "Vanadium"], ["vitamin-a", "Vitamin A"], ["vitamin-d", "Vitamin D"], ["vitamin-e", "Vitamin E"],
  ["vitamin-k1", "Vitamin K1 (phylloquinone)"], ["vitamin-k2", "Vitamin K2 (menaquinones)"], ["vitamin-c", "Vitamin C"],
  ["thiamin", "Thiamin (vitamin B1)"], ["riboflavin", "Riboflavin (vitamin B2)"], ["niacin", "Niacin (vitamin B3)"],
  ["pantothenic-acid", "Pantothenic acid (vitamin B5)"], ["vitamin-b6", "Vitamin B6"], ["biotin", "Biotin (vitamin B7)"],
  ["folate", "Folate (vitamin B9)"], ["vitamin-b12", "Vitamin B12"], ["choline", "Choline"],
];

export const PLATE_IDS = new Set(PLATES.map(([id]) => id));
export const NUTRIENT_IDS = new Set(NUTRIENTS.map(([id]) => id));
export const plateLabel = (id) => PLATES.find(([p]) => p === id)?.[2] || id;
export const nutrientLabel = (id) => NUTRIENTS.find(([n]) => n === id)?.[1] || id;

/** Link tokens the model writes: [[plate:<id>|label]] or [[nutrient:<id>|label]]. */
export const LINK_RE = /\[\[(plate|nutrient):([a-z0-9-]+)(?:\|([^\]\n]{1,80}))?\]\]/g;

/** Replace link tokens with their label (for exports and plain-text copies). */
export function stripLinks(text) {
  return String(text || "").replace(LINK_RE, (_, kind, id, label) => label || (kind === "plate" ? plateLabel(id) : nutrientLabel(id)));
}
