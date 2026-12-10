// Pure helpers for POST /api/dish (functions/api/dish.js), tested by scripts/plate/test-dish.mjs without a server.
// "LLM proposes, code disposes": the model may only suggest an ingredient list (words and household amounts) for a
// typical home version of a dish. It never returns nutrient numbers; the browser maps each line to a USDA/IFCT record.

export const MAX_NAME = 80;
export const MAX_LINES = 20;

/** Clean the dish name a reader typed. Returns { name } or { error }. */
export function parseDishRequest(body) {
  const raw = typeof body?.name === "string" ? body.name : "";
  // strip control characters and markup-ish characters, collapse spaces
  const name = raw.replace(/[\u0000-\u001f\u007f<>{}`\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
  if (name.length < 2) return { error: "Tell me the dish's name." };
  if (!/[\p{L}]/u.test(name)) return { error: "That doesn't look like a dish name." };
  return { name };
}

export function systemPrompt() {
  return `You write the ingredient list for a typical home-cooked version of a dish, for a nutrition site that looks every ingredient up in USDA and Indian food tables itself.
Return ONLY JSON, no prose, in exactly this shape:
{"dish": "<the dish name as commonly written>", "serves": <integer 1-12>, "ingredients": ["<amount> <unit> <ingredient>", ...], "unknown": false}
RULES, never break them:
- 3 to ${MAX_LINES} ingredients, each one plain everyday words with a household amount: cups, tablespoons (tbsp), teaspoons (tsp), grams (g), or a count ("2 eggs", "1 medium onion"). Name the ingredient as it is bought (e.g. "1 cup dry red lentils", "2 tbsp ghee", "1 medium tomato").
- Never write calories, nutrients, grams of protein, health claims, brands, or anything except the list.
- Skip water and salt-to-taste; spices only if they are a main part of the dish.
- If you do not know the dish, or it is not food, return {"dish": "", "serves": 1, "ingredients": [], "unknown": true}.`;
}

const AMOUNT_LINE = /^[\s\d½¼¾⅓⅔⅛./-]*[a-z½¼¾⅓⅔⅛\d]/i;

/** Validate the model's reply. Returns { dish, serves, ingredients } or { unknown: true } — never anything else. */
export function parseDishReply(text) {
  if (typeof text !== "string") return { unknown: true };
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return { unknown: true };
  let j;
  try { j = JSON.parse(m[0]); } catch { return { unknown: true }; }
  if (!j || j.unknown === true || !Array.isArray(j.ingredients)) return { unknown: true };
  const ingredients = j.ingredients
    .filter((s) => typeof s === "string")
    .map((s) => s.replace(/[\u0000-\u001f\u007f<>{}`\\]/g, " ").replace(/\s+/g, " ").trim())
    // a line that mentions calories or nutrients is not an ingredient: drop it rather than pass a number on
    .filter((s) => s && s.length <= 80 && AMOUNT_LINE.test(s) && !/\b(kcal|calorie|protein|carb|fat\b|vitamin|mineral|nutrient)/i.test(s))
    .slice(0, MAX_LINES);
  if (ingredients.length < 2) return { unknown: true };
  const serves = Math.min(12, Math.max(1, Math.round(Number(j.serves)) || 1));
  const dish = typeof j.dish === "string" ? j.dish.replace(/[\u0000-\u001f\u007f<>{}`\\]/g, " ").trim().slice(0, MAX_NAME) : "";
  return { dish, serves, ingredients };
}
