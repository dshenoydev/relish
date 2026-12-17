// Dishes from recipes (docs/plate-builder.md "Recipes and dishes"). A pasted or uploaded recipe — or an AI-suggested
// ingredient list for a dish the tables don't have — becomes ONE food on the plate whose numbers are the sum of its
// sourced ingredients (core USDA, USDA FNDDS, IFCT 2017), divided per serving. No number is invented: a line that
// can't be matched, or has no weighable amount, is shown as such and counts as nothing until the reader fixes it.
//
//   const parsed = await parseRecipe(text);            // { name, serves, lines: [...], unmatched, notes }
//   const dish = makeDish(parsed);                     // registered food { k: "dish:…", n per 100 g, p: [["serving", g]] }
//   plate item: { k: dish.k, q: 1, unit: "p:serving" }
//   const code = encodeDish(dish); await decodeDish(code)  // for share links
//   await ensurePlateFoods(keys)                       // world + dish keys of a saved plate, before rendering it
import { food, parse, gramsOf, unitsFor, registerFoods, setDishEncoder } from "./lib.js";
import { buildDish, DISH_STORE_KEY } from "./combos.js";
import { bestWorld, ensureFoods } from "./world.js";

const DISH_STORE = DISH_STORE_KEY;
const MAX_TEXT = 50_000;

// ---------- reading a recipe ----------
const BULLET = /^\s*(?:[-*•·▪◦–—]+|\(?\d{1,2}[.)]|\[\s?[x ]?\s?\])\s+/i;
const HEAD_ING = /^\s*(ingredients?|you(?:'ll)? need|shopping)\b\s*:?\s*$/i;
const HEAD_STOP = /^\s*(method|directions?|instructions?|steps?|preparation|prep|how to (?:make|cook)|to serve|notes?)\b\s*:?/i;
const SERVES = /\b(?:serves|servings?|portions?|makes|yields?|feeds|for)\s*:?\s*(\d{1,2})(?:\s*(?:-|–|to)\s*(\d{1,2}))?\b/i;
const SERVES_AFTER = /\b(\d{1,2})(?:\s*(?:-|–|to)\s*(\d{1,2}))?\s*(?:servings?|portions?|people|plates?)\b/i;
const NOT_COUNTED = /\b(to taste|as needed|as required|for garnish|to garnish|for serving|optional|for frying|for greasing)\b/i;
const PINCH = /\b(a pinch|pinch of|a dash|dash of|a sprinkle|sprinkle of|few drops)\b/i;
const NUM = "(?:\\d+(?:\\.\\d+)?|\\d+\\/\\d+|[½¼¾⅓⅔⅛])";
const RANGE = new RegExp(`(${NUM}(?:\\s*[½¼¾⅓⅔⅛])?)\\s*(?:-|–|to)\\s*(${NUM})`, "i");
const GRAMS_PAREN = /\((?:about\s*|approx\.?\s*)?(\d+(?:\.\d+)?)\s*(g|grams?|kg|ml)\)/i;
const UNI = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
const numOf = (s) => {
  s = String(s).trim();
  if (s in UNI) return UNI[s];
  const m = /^(\d+)\s*([½¼¾⅓⅔⅛])$/.exec(s);
  if (m) return +m[1] + UNI[m[2]];
  if (/^\d+\/\d+$/.test(s)) { const [a, b] = s.split("/").map(Number); return b ? a / b : NaN; }
  return Number(s);
};

/** One ingredient line, cleaned: { text, note, skip } */
function cleanLine(raw) {
  let s = raw.replace(BULLET, "").replace(/\s+/g, " ").trim();
  const notes = [];
  if (!s) return { text: "", skip: true };
  if (NOT_COUNTED.test(s) && !/^\s*[\d½¼¾⅓⅔⅛]/.test(s)) return { text: s, skip: true, note: "Not counted (to taste or optional)." };
  if (PINCH.test(s)) return { text: s, skip: true, note: "A pinch or a dash: too small to count." };
  const r = RANGE.exec(s);
  if (r) {
    const a = numOf(r[1]), b = numOf(r[2]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      const mid = +((a + b) / 2).toFixed(3);
      s = s.replace(r[0], String(mid));
      notes.push(`A range (${r[1]}–${r[2]}): used the middle, ${mid}.`);
    }
  }
  // "1 can (400 g) chickpeas": the weight on the label beats the can
  const gp = GRAMS_PAREN.exec(s);
  let grams = null;
  if (gp) { grams = gp[2].toLowerCase() === "kg" ? +gp[1] * 1000 : +gp[1]; if (gp[2].toLowerCase() !== "ml") notes.push(`Used the ${gp[0].replace(/[()]/g, "")} given.`); else grams = null; }
  s = s.replace(/\(.*?\)/g, " ");
  // "1 onion, finely chopped" -> "1 onion"; "salt and pepper" stays whole
  const comma = s.indexOf(",");
  if (comma > 0) s = s.slice(0, comma);
  s = s.replace(/\b(finely|roughly|thinly|freshly|chopped|diced|sliced|minced|grated|crushed|peeled|soaked|rinsed|drained|heaped|level|packed|large handful)\b/gi, " ")
    .replace(/\s+/g, " ").trim();
  return { text: s, grams, note: notes.join(" ") };
}

const UNIT_WORD = /^(cups?|c|tablespoons?|tbsps?|tbs|tbl|teaspoons?|tsps?|grams?|g|gm|gms|kilograms?|kg|kilos?|ounces?|oz|pounds?|lbs?|lb|millilitres?|milliliters?|ml|litres?|liters?|l)$/i;
/** Read "<amount> <unit> <name>" without lib (for world foods): { q, unit, name } */
function readAmount(text) {
  const w = text.toLowerCase().replace(/(\d)(g|kg|ml|oz|lb)\b/g, "$1 $2").split(/\s+/).filter(Boolean);
  let q = null, i = 0;
  const words = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5 };
  if (w[0] && Number.isFinite(numOf(w[0]))) { q = numOf(w[0]); i = 1; if (w[1] && /^\d+\/\d+$/.test(w[1])) { q += numOf(w[1]); i = 2; } }
  else if (w[0] in words) { q = words[w[0]]; i = 1; }
  let unit = null;
  if (w[i] && UNIT_WORD.test(w[i])) { unit = w[i]; i++; }
  if (w[i] === "of") i++;
  return { q, unit, name: w.slice(i).join(" ") };
}
/** Turn a read amount into a plate amount for food f: { q, unit } or { error } */
function amountFor(f, { q, unit }, grams) {
  if (grams != null) return { q: grams, unit: "g" };
  const u = (unit || "").toLowerCase();
  const has = (id) => unitsFor(f).some((x) => x.id === id);
  if (/^(g|gm|gms|grams?)$/.test(u)) return { q: q ?? 0, unit: "g" };
  if (/^(kg|kilos?|kilograms?)$/.test(u)) return { q: (q ?? 0) * 1000, unit: "g" };
  if (/^(oz|ounces?)$/.test(u)) return { q: q ?? 1, unit: "oz" };
  if (/^(lbs?|pounds?)$/.test(u)) return { q: (q ?? 1) * 16, unit: "oz" };
  if (/^(cups?|c)$/.test(u)) return has("cup") ? { q: q ?? 1, unit: "cup" } : { error: "No cup weight in the food table for this; enter grams." };
  if (/^(tablespoons?|tbsps?|tbs|tbl)$/.test(u)) return has("tbsp") ? { q: q ?? 1, unit: "tbsp" } : { error: "No spoon weight in the food table for this; enter grams." };
  if (/^(teaspoons?|tsps?)$/.test(u)) return has("tsp") ? { q: q ?? 1, unit: "tsp" } : { error: "No spoon weight in the food table for this; enter grams." };
  if (/^(ml|millilitres?|milliliters?)$/.test(u)) return has("tsp") ? { q: (q ?? 0) / 4.929, unit: "tsp" } : { error: "No volume weight in the food table for this; enter grams." };
  if (/^(l|litres?|liters?)$/.test(u)) return has("cup") ? { q: ((q ?? 1) * 1000) / 236.588, unit: "cup" } : { error: "No volume weight in the food table for this; enter grams." };
  // a count ("2 medium onions", "3 idli"): the food's own piece
  if (f.p.length) return { q: q ?? 1, unit: "p:" + f.p[0][0] };
  return { error: q != null ? "No piece weight in the food table for this; enter grams." : "How much? Enter an amount." };
}

/**
 * Read a recipe. Returns { name, serves, servesNote, lines: [{ id, raw, text, match, q, unit, grams, note, skip }], unmatched }.
 * Lines are matched to core USDA foods first (lib.parse), then the world pantry (FNDDS, IFCT).
 */
export async function parseRecipe(text, { world = true } = {}) {
  const src = String(text || "").slice(0, MAX_TEXT).replace(/\r/g, "");
  const rows = src.split("\n");
  let name = "", serves = 1, servesNote = "";
  // serves: the first line that says so
  for (const r of rows) {
    const m = SERVES.exec(r) || SERVES_AFTER.exec(r);
    if (m) {
      serves = m[2] ? (Number(m[1]) + Number(m[2])) / 2 : Number(m[1]);
      if (m[2]) servesNote = `Serves ${m[1]}–${m[2]}: used ${serves}.`;
      serves = Math.min(24, Math.max(1, serves));
      break;
    }
  }
  const hasIngHead = rows.some((r) => HEAD_ING.test(r));
  let inIng = !hasIngHead;
  const lines = [];
  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i].trim();
    if (!raw) continue;
    if (HEAD_ING.test(raw)) { inIng = true; continue; }
    if (HEAD_STOP.test(raw)) { if (lines.length || hasIngHead) inIng = false; continue; }
    if (!inIng) { if (!name && !hasIngHead) name = raw; else if (!name && !lines.length) name = raw; continue; }
    if (SERVES.test(raw) && raw.split(/\s+/).length <= 6 && !/\d\s*(cups?|tbsp|tsp|g)\b/i.test(raw)) continue;
    // the first line is the title when it carries no amount and the recipe goes on
    if (!name && !lines.length && !/^\s*([-*•·]|\d|[½¼¾⅓⅔⅛]|a |an |one |two )/i.test(raw) && rows.slice(i + 1).some((r) => r.trim())) { name = raw.replace(/^#+\s*/, ""); continue; }
    // a long sentence without a number is method text, not an ingredient
    if (raw.split(/\s+/).length > 14 && !/\d/.test(raw)) continue;
    lines.push(await readLine(raw, { world }));
  }
  const unmatched = lines.filter((l) => !l.skip && (!l.match || !l.grams)).length;
  return { name: name.replace(/^#+\s*/, "").slice(0, 60) || "My recipe", serves, servesNote, lines, unmatched };
}

let lineSeq = 0;
/** Match one ingredient line (also used when the reader edits a line). */
export async function readLine(raw, { world = true } = {}) {
  const c = cleanLine(raw);
  const base = { id: "l" + ++lineSeq, raw, text: c.text, match: null, q: null, unit: null, grams: 0, note: c.note || "", skip: !!c.skip };
  if (c.skip) return base;
  // core USDA foods via the plate's own parser
  const { items } = parse(c.text);
  if (items.length) {
    const it = items[0];
    let f = food(it.k);
    // recipes list rice, dal, pasta and beans before cooking: use the dry record unless the line says cooked.
    // Toor/arhar dal is pigeon peas; other dals are lentils.
    let dryNote = "";
    if (!/\b(cooked|boiled|steamed|leftover|tinned|canned)\b/i.test(c.text)) {
      const dry = /\b(toor|tuvar|arhar)\b/i.test(c.text) && f.k === "lentils" ? food("pigeon-peas-dry") : food(f.k + "-dry");
      if (dry && unitsFor(dry).some((u) => u.id === it.unit)) { f = dry; dryNote = " Read as dry (before cooking); write “cooked” if it isn't."; }
    }
    let amt = { q: it.q, unit: it.unit };
    if (c.grams != null) amt = { q: c.grams, unit: "g" };
    const g = gramsOf(f, amt.q, amt.unit);
    const extra = items.length > 1 ? " Only the first food on this line was used; put others on their own lines." : "";
    return { ...base, match: f, ...amt, grams: g, note: (base.note + extra + dryNote).trim() };
  }
  if (!world) return { ...base, note: (base.note + " Not found in the food tables.").trim() };
  const a = readAmount(c.text);
  const hit = a.name ? await bestWorld(a.name) : null;
  if (!hit || hit.score < 60) return { ...base, note: (base.note + " Not found in the food tables. Try a simpler name.").trim() };
  registerFoods([hit.f]);
  const amt = amountFor(hit.f, a, c.grams);
  if (amt.error) return { ...base, match: hit.f, note: (base.note + " " + amt.error).trim() };
  return { ...base, match: hit.f, ...amt, grams: gramsOf(hit.f, amt.q, amt.unit) };
}
/** Recompute a line after the reader changes its amount or unit. */
export const withAmount = (line, q, unit) => ({ ...line, q, unit, grams: line.match ? gramsOf(line.match, q, unit) : 0 });

// ---------- the dish as a food (combos.js builds it, so dishes made on the plate share the format) ----------
/** Build (and register, and remember on this device) a dish food from a parsed recipe. */
export function makeDish(parsed, { estimated = false } = {}) {
  const ing = parsed.lines.filter((l) => !l.skip && l.match && l.grams > 0).map((l) => ({ k: l.match.k, q: +(+l.q).toFixed(3), unit: l.unit, grams: l.grams }));
  return buildDish({ name: parsed.name || "My recipe", serves: parsed.serves || 1, est: estimated, ing, recipe: true });
}
async function rebuild(def) {
  await ensureFoods(def.ing.map(([k]) => k));
  const ing = def.ing.filter(([k]) => food(k)).map(([k, q, unit]) => ({ k, q, unit, grams: gramsOf(food(k), q, unit) }));
  return buildDish({ name: def.name, serves: def.serves, est: def.est, ing });
}

// ---------- share codes: "<name>^<serves>^<0|1>^k*q*unit,k*q*unit" in base64url ----------
const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
export function encodeDish(rec) {
  const d = rec?.dish;
  if (!d) return "";
  return b64([rec.name.replace(/\^/g, " ").slice(0, 60), d.serves, d.estimated ? 1 : 0, d.ingredients.map((x) => `${x.k}*${x.q}*${x.unit}`).join(",")].join("^"));
}
setDishEncoder(encodeDish);
export async function decodeDish(code) {
  try {
    const [name, serves, est, list] = unb64(code).split("^");
    const ing = (list || "").split(",").filter(Boolean).slice(0, 40).map((s) => { const [k, q, unit] = s.split("*"); return [k, Math.min(+q || 0, 10000), unit]; })
      .filter(([k, q]) => k && q > 0 && /^([a-z0-9-]+|fndds:\d+|sr:\d+|rel:[a-z0-9-]+|ifct:[A-Z]\d+)$/.test(k));
    if (!ing.length) return null;
    return await rebuild({ name: name || "Shared recipe", serves: Math.min(24, Math.max(1, +serves || 1)), est: est === "1", ing });
  } catch { return null; }
}

/** Before showing a saved or shared plate: load world foods and rebuild remembered dishes it uses. */
export async function ensurePlateFoods(keys) {
  const list = [...new Set(keys)].filter((k) => k && !food(k));
  await ensureFoods(list.filter((k) => /^(fndds|ifct|sr|rel):/.test(k)));
  const dishes = list.filter((k) => k.startsWith("dish:"));
  if (!dishes.length) return;
  let all = {};
  try { all = JSON.parse(localStorage.getItem(DISH_STORE) || "{}"); } catch { /* none */ }
  for (const k of dishes) if (all[k]) await rebuild(all[k]);
}

// ---------- "Estimate the recipe" for a dish name the tables don't have ----------
/** Ask /api/dish for a typical ingredient list, then read it like a pasted recipe. Returns parsed (estimated) or { error }. */
export async function estimateRecipe(name) {
  let res;
  try {
    res = await fetch("/api/dish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) });
  } catch { return { error: "Couldn't reach the recipe helper. Paste the recipe instead." }; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.error || "The recipe helper is busy. Paste the recipe instead." };
  if (data.unknown) return { error: data.reason === "off" ? "The recipe helper is off on this preview. Paste the recipe instead." : "I don't know that dish well enough to guess. Paste the recipe instead." };
  const parsed = await parseRecipe([...data.ingredients].join("\n"));
  return { ...parsed, name: data.dish || name, serves: data.serves || 1, estimated: true };
}
