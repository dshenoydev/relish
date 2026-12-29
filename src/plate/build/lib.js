// The plate builder's engine (docs/plate-builder.md): food search, the "1 cup rice, 2 tbsp black beans" parser (typed or
// spoken), unit -> grams, plate totals, recipe, shopping list, and the share code. Every number comes from foods.json
// (USDA FoodData Central SR Legacy, built by scripts/plate/build-builder-foods.mjs); nothing here invents a value.
import DATA from "./foods.json";

export const FOODS = DATA.foods;
export const NUTRIENTS = DATA.nutrients;
export const SOURCE = DATA.source;
const BY_KEY = new Map(FOODS.map((f) => [f.k, f]));
export const food = (k) => BY_KEY.get(k);
export const fdcUrl = (fdc) => SOURCE.food.replace("{fdc}", fdc);
/** Where a food's numbers come from: { label, url }. Core foods are USDA records; registered foods carry their own
 *  `cite` (another food table, or "Your recipe" / "Estimated recipe" for a dish built from sourced ingredients). */
export const citeOf = (f) => (f?.cite ? f.cite : f?.fdc ? { label: `USDA ${f.fdc}`, url: fdcUrl(f.fdc) } : null);

// ---------- the registry: foods beyond the core 138 (world tables, dishes from recipes) ----------
// A registered food has the same shape as a foods.json entry: { k, name, e, g, hep, aka, n (per 100 g), ml, p, cite,
// dish? }. Keys are namespaced ("ifct:…", "fndds:…", "dish:…"). Registering is idempotent; subscribers re-render.
const regSubs = new Set();
let regVersion = 0;
export function registerFoods(list) {
  let changed = false;
  for (const f of list) {
    if (!f?.k || !f.n || !Number.isFinite(f.n.energy)) continue;
    if (BY_KEY.get(f.k) === f) continue;
    const isNew = !BY_KEY.has(f.k);
    BY_KEY.set(f.k, f);
    if (isNew) SEARCH.push({ f, names: [norm(f.name), ...(f.aka || []).map(norm)], extra: true });
    else { const row = SEARCH.find((r) => r.f.k === f.k); if (row) { row.f = f; row.names = [norm(f.name), ...(f.aka || []).map(norm)]; } }
    changed = true;
  }
  if (changed) { regVersion++; regSubs.forEach((fn) => fn(regVersion)); }
}
export const onRegister = (fn) => { regSubs.add(fn); return () => regSubs.delete(fn); };
export const registryVersion = () => regVersion;

// Energy shares use the general Atwater factors: 4 kcal/g protein, 4 kcal/g carbohydrate, 9 kcal/g fat.
export const ATWATER = {
  protein: 4, carbs: 4, fat: 9,
  ref: { title: "Food energy – methods of analysis and conversion factors (FAO Food and Nutrition Paper 77), ch. 3", publisher: "FAO", year: 2003, url: "https://www.fao.org/4/y5022e/y5022e04.htm" },
};
export const KJ_PER_KCAL = 4.184;

// ---------- units ----------
const VOLUME = { cup: "cup", tbsp: "tbsp", tsp: "tsp" };
const UNIT_WORDS = [
  [/^(cups?|c)$/, "cup"], [/^(tablespoons?|tbsps?|tbs|tbl|tblsp|tbsp\.)$/, "tbsp"], [/^(teaspoons?|tsps?|tsp\.)$/, "tsp"],
  [/^(grams?|grammes?|g|gm|gms)$/, "g"], [/^(ounces?|oz)$/, "oz"], [/^(kilograms?|kilos?|kg)$/, "kg"], [/^(millilitres?|milliliters?|ml)$/, "ml"],
];
const PORTION_WORDS = /^(pieces?|slices?|small|medium|large|extra large|whole|fruits?|cloves?|eggs?|cans?|containers?|pots?|tortillas?|pods?|stalks?|leaf|leaves|dates?|wedges?|fillets?|patty|patties|rotis?|chapatis?|naans?|bars?|ears?)$/;

/** The units a food can be measured in: always g and oz; cup/tbsp/tsp when USDA weighed a volume; its own pieces. */
export function unitsFor(f) {
  if (!f) return [{ id: "g", label: "g", g: 1 }];   // not loaded yet
  const u = [];
  for (const [label, g] of f.p) u.push({ id: "p:" + label, label, g });
  if (f.ml) for (const v of ["cup", "tbsp", "tsp"]) u.push({ id: v, label: v, g: f.ml * DATA.ml[v] });
  u.push({ id: "g", label: "g", g: 1 }, { id: "oz", label: "oz", g: 28.35 });
  return u;
}
export const gramsOf = (f, q, unit) => {
  const u = unitsFor(f).find((x) => x.id === unit) || { g: 1 };
  return Math.max(0, q) * u.g;
};
/** A sensible first amount when a food is dropped without one. */
export function defaultAmount(f) {
  // dishes and world-table foods: one of their own pieces ("item", "serving"), else a cup, else 100 g
  if (f.hep === "mixed" || f.k.includes(":")) {
    const own = f.p.find(([l]) => !/inch|cubic|\boz\b|whole recipe/.test(l));
    if (own) return { q: 1, unit: "p:" + own[0] };
    if (f.ml) return { q: f.g === "fat" ? 1 : 1, unit: f.g === "fat" ? "tbsp" : "cup" };
    return { q: 100, unit: "g" };
  }
  // the usual single piece, in order of preference (eggs: USDA's standard is the large egg)
  const ORDER = /egg/.test(f.k) ? ["large", "medium"] : ["medium", "piece", "slice", "tortilla", "fruit", "container", "can", "patty", "date, pitted", "clove", "large"];
  const piece = ORDER.map((l) => f.p.find(([x]) => x === l || x.startsWith(l + " "))).find(Boolean) || (f.g === "fruit" || f.g === "protein" ? f.p[0] : null);
  if (piece && !/^(grape|berry|raisin|almond|peanut|kernel|pod|floweret|slice, thin)$/.test(piece[0])) return { q: 1, unit: "p:" + piece[0] };
  if (f.ml) {
    if (/soup|minestrone/.test(f.k)) return { q: 1, unit: "cup" };
    if (f.g === "fat" || f.g === "extra" && !/cola|tea|coffee|ice-cream|^water$/.test(f.k)) return { q: 1, unit: "tbsp" };
    if (f.g === "nut") return { q: 2, unit: "tbsp" };
    if (/milk|juice|cola|tea|coffee|kefir/.test(f.k)) return { q: 1, unit: "cup" };
    if (f.g === "veg") return { q: 0.5, unit: "cup" };
    return { q: 1, unit: "cup" };
  }
  return { q: f.g === "protein" ? 100 : 30, unit: "g" };
}
export function unitLabel(f, unit, q = 1) {
  if (unit === "g" || unit === "oz") return unit;
  const label = unit.startsWith("p:") ? unit.slice(2) : unit;
  if (q <= 1 || unit === "tbsp" || unit === "tsp") return label;
  if (unit === "cup") return "cups";
  // "slice, large" -> "slices, large"; "medium" stays "medium"
  return label.replace(/^(item|serving|slice|piece|clove|tortilla|container|can|patty|wedge|fillet|pod|floweret|date|ear|leaf|bar|grape|kernel|almond|peanut)\b/, (w) => (w === "leaf" ? "leaves" : w === "patty" ? "patties" : w + "s"));
}
const FRAC = [[0.125, "⅛"], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"]];
export function fmtQty(q) {
  const whole = Math.floor(q + 1e-6), rest = q - whole;
  if (rest < 0.04) return String(whole);
  const f = FRAC.find(([v]) => Math.abs(v - rest) < 0.04);
  if (f) return (whole ? whole : "") + f[1];
  return String(+q.toFixed(q < 10 ? 1 : 0));
}
export const describe = (f, it) => {
  const u = it.unit;
  if (u === "g") return `${Math.round(it.q)} g`;
  if (u === "oz") return `${fmtQty(it.q)} oz`;
  const label = unitLabel(f, u, it.q);
  return /^(small|medium|large|extra large|jumbo|extra small)$/.test(label) ? `${fmtQty(it.q)} ${label}` : `${fmtQty(it.q)} ${label}`;
};

// ---------- search ----------
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9% ]+/g, " ").replace(/\s+/g, " ").trim();
// the parser keeps digits, "/", "." and vulgar fractions that norm() would strip
const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9%./½¼¾⅓⅔⅛ ]+/g, " ").replace(/\s+/g, " ").trim();
const singular = (w) => w.replace(/ies$/, "y").replace(/(oes|ches|shes)$/, (m) => m.slice(0, -2)).replace(/([^s])s$/, "$1");
const SEARCH = FOODS.map((f) => ({ f, names: [norm(f.name), ...f.aka.map(norm)] }));   // registerFoods appends

/** Foods matching free text, best first. Exact name/alias > alias starts with > every word found. */
export function search(text, limit = 6) {
  const q = norm(text);
  if (!q) return [];
  const qs = q.split(" ").map(singular);
  const scored = [];
  for (const { f, names } of SEARCH) {
    let best = 0;
    for (const n of names) {
      const ns = n.split(" ").map(singular).join(" ");
      if (n === q || ns === qs.join(" ")) best = Math.max(best, 100 - n.length / 100);
      else if (n.startsWith(q) || ns.startsWith(qs.join(" "))) best = Math.max(best, 80 - n.length / 10);
      else if (qs.every((w) => ns.split(" ").some((x) => x.startsWith(w)))) best = Math.max(best, 60 - n.length / 10);
      else if (q.length > 3 && ns.includes(qs.join(" "))) best = Math.max(best, 40);
    }
    if (best) scored.push([best, f]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, f]) => f);
}

// ---------- "1 cup rice, 2 tbsp black beans and a banana" ----------
const NUM_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, couple: 2, few: 3, half: 0.5, quarter: 0.25, third: 1 / 3, dozen: 12 };
const UNI = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
function readNumber(words) {
  // returns [value, wordsUsed]
  let i = 0, v = null;
  const w0 = words[0];
  if (w0 == null) return [null, 0];
  const m = /^(\d+(?:\.\d+)?)?([½¼¾⅓⅔⅛])?$/.exec(w0);
  if (m && (m[1] || m[2])) { v = (m[1] ? +m[1] : 0) + (m[2] ? UNI[m[2]] : 0); i = 1; }
  else if (/^\d+\/\d+$/.test(w0)) { const [a, b] = w0.split("/").map(Number); v = b ? a / b : null; i = 1; }
  else if (w0 in NUM_WORDS) {
    v = NUM_WORDS[w0]; i = 1;
    if (w0 === "half" && (words[1] === "a" || words[1] === "an")) i = 2;                       // half a cup
    if ((w0 === "a" || w0 === "an") && words[1] in NUM_WORDS && NUM_WORDS[words[1]] < 1) { v = NUM_WORDS[words[1]]; i = 2; } // a half cup
    if ((w0 === "a" || w0 === "an") && (words[1] === "couple" || words[1] === "few")) { v = NUM_WORDS[words[1]]; i = 2; }
  }
  if (v == null) return [null, 0];
  // "1 1/2", "one and a half", "2 and a half"
  if (/^\d+\/\d+$/.test(words[i] || "")) { const [a, b] = words[i].split("/").map(Number); v += a / b; i++; }
  else if (words[i] === "and" && (words[i + 1] === "a" || words[i + 1] === "an") && words[i + 2] in NUM_WORDS && NUM_WORDS[words[i + 2]] < 1) { v += NUM_WORDS[words[i + 2]]; i += 3; }
  else if (words[i] in UNI) { v += UNI[words[i]]; i++; }
  if (words[i] === "of") i++;
  return [v, i];
}
function readUnit(words) {
  for (let n = 2; n >= 1; n--) {
    const w = words.slice(0, n).join(" ");
    if (n === 1) for (const [re, id] of UNIT_WORDS) if (re.test(w)) return [id, 1];
    if (PORTION_WORDS.test(w)) return ["portion:" + singular(w), n];
  }
  return [null, 0];
}
function resolveUnit(f, unit, q) {
  if (!unit) return defaultAmount(f).unit === "g" && q != null && q < 10 ? { unit: defaultAmount(f).unit, q: null } : { unit: null, q };
  if (unit === "kg") return { unit: "g", q: q * 1000 };
  if (unit === "ml") return f.ml ? { unit: "tsp", q: q / DATA.ml.tsp } : { unit: "g", q };
  if (VOLUME[unit]) return f.ml ? { unit, q } : { unit: null, q: null };
  if (unit === "g" || unit === "oz") return { unit, q };
  const word = unit.slice(8);
  const p = f.p.find(([l]) => l === word || l.startsWith(word) || (word === "piece" && f.p.length === 1));
  return p ? { unit: "p:" + p[0], q } : { unit: null, q };
}

/** Read "[amount] [unit] [of] food" from words. Returns { f, q, unit, times, name } (f null when no food matched). */
function readAmountFood(words, { strict = false } = {}) {
  words = [...words];
  while (words.length && FILLER_RE.test(words[0])) words.shift();
  let [q, used] = readNumber(words);
  let rest = words.slice(used);
  let [unit, uUsed] = readUnit(rest);
  rest = rest.slice(uUsed);
  if (rest[0] === "of") rest = rest.slice(1);
  // "a bowl of dal", "two glasses of milk": no weighed measure, so the food's usual amount, times the count
  let times = 1;
  if (!unit && VAGUE_RE.test(rest[0] || "")) {
    rest = rest.slice(rest[1] === "of" ? 2 : 1);
    times = q ?? 1; q = null;
  }
  if (!unit && q == null) { [unit, uUsed] = readUnit(rest); }
  // "2 eggs", "two rotis": the portion word was the food
  if (!rest.length && unit?.startsWith("portion:")) { rest = words.slice(used); unit = null; }
  while (rest.length && /^(the|my|some|of)$/.test(rest[0])) rest = rest.slice(1);
  const name = rest.join(" ");
  const f = name ? bestFood(name, strict) : null;
  return { f, q, unit, times, name, hasAmount: q != null || !!unit || times !== 1 };
}
const FILLER_RE = /^(i|had|have|ate|add|put|want|some|please|like|and|also|then|about|around|roughly|maybe|um|uh|er|so|okay|ok|let's|lets|gonna|going|to|get|give|me|go)$/;
const VAGUE_RE = /^(bowls?|plates?|servings?|portions?|helpings?|glass|glasses|katoris?|handfuls?|scoops?|mugs?|bits?|pieces?)$/;
/** The best food for a phrase; strict = the phrase must name the food (every word matches), used to decide splits. */
function bestFood(name, strict) {
  const hit = search(name, 1)[0];
  if (!hit || !strict) return hit || null;
  const ws = norm(name).split(" ").map(singular);
  const names = [norm(hit.name), ...(hit.aka || []).map(norm)].map((n) => n.split(" ").map(singular));
  return names.some((n) => ws.every((w) => n.some((x) => x.startsWith(w)))) ? hit : null;
}
const NOT_A_PIECE = /^(slice|ring|leaf|stalk|spear|surface inch|cubic|wedge|kernel|grape|berry|raisin|almond|peanut|pod|floweret|whole recipe)/;
/** An amount nobody puts on one plate: more than 3 kg of one food, or more than 40 pieces/cups/spoons. */
const implausible = (f, a) => !Number.isFinite(a.q) || a.q <= 0 || a.q > (a.unit === "g" ? 3000 : a.unit === "oz" ? 100 : 40) || gramsOf(f, a.q, a.unit) > 3000;
function amountFor(f, r) {
  const a = amountForRaw(f, r);
  if (!implausible(f, a)) return a;
  return { ...defaultAmount(f), doubt: r.q ?? a.q };
}
function amountForRaw(f, r) {
  if (r.q != null && !r.unit && r.times === 1 && f.p.length) {
    const d = defaultAmount(f);
    const piece = d.unit.startsWith("p:") ? d.unit.slice(2)
      : (f.p.find(([l]) => /^medium/.test(l)) || f.p.find(([l]) => !NOT_A_PIECE.test(l)) || [])[0];
    if (piece) return { q: r.q, unit: "p:" + piece };
  }
  const u = resolveUnit(f, r.unit, r.q);
  const d = defaultAmount(f);
  const amount = u.q ?? (u.unit ? 1 : (r.q != null && !r.unit && d.unit.startsWith("p:") ? r.q : d.q));
  return { q: amount * r.times, unit: u.unit || d.unit };
}

// ---------- dishes made of plate foods (combos.js registers these; interpret works without them) ----------
let combo = null;
export const setComboHooks = (h) => { combo = h; };

// ---------- speech and typing, phrase by phrase ----------
const NUMBER_START = /^(\d+(\.\d+)?|\d+\/\d+|[½¼¾⅓⅔⅛]|\d+[½¼¾⅓⅔⅛]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half|a|an|couple|few|dozen)$/;
const JOINERS = new Set(["and", "with", "plus", "then", "also", "next"]);
// words that open a correction or a command; each starts a new phrase
const OPENERS = [
  "oh no", "no wait", "scratch that", "never mind", "nevermind", "forget that", "forget it", "take that off", "take it off", "take off", "take out",
  "get rid of", "i meant", "i mean", "make that", "change that", "start over", "clear the plate", "empty the plate",
  "no", "nope", "sorry", "oops", "wait", "actually", "not", "undo", "remove", "delete", "drop", "make", "change", "set", "double", "halve", "clear",
];
const SOFT = new Set(["oh", "no", "nope", "sorry", "oops", "wait", "um", "uh", "hmm", "actually", "i", "mean", "meant", "so", "okay", "ok", "well"]);
const EDIT_START = /^(make|change|set|double|halve)$/;

function toWords(text) {
  return String(text || "").toLowerCase()
    .replace(/(\d)\s*(g|gm|ml|oz|kg)\b/g, "$1 $2")
    .replace(/[½¼¾⅓⅔⅛]/g, (m) => " " + m + " ")
    .replace(/[,;!?\n+&]|\.(?!\d)/g, " , ")
    .replace(/\|/g, " | ")
    .replace(/[^a-z0-9%./½¼¾⅓⅔⅛,| ]+/g, " ")
    .split(/\s+/).filter(Boolean)
    .reduce((a, w) => (a.length && /^\d+$/.test(a[a.length - 1]) && /^[½¼¾⅓⅔⅛]$/.test(w) ? (a[a.length - 1] += w, a) : (a.push(w), a)), []);
}
const openerAt = (ws, i) => OPENERS.find((o) => { const p = o.split(" "); return p.every((w, j) => ws[i + j] === w); });
/** Does this phrase already name a food after its amount? (then a new number starts a new phrase) */
const namesFood = (cur) => {
  if (!cur.length || EDIT_START.test(cur[0]) || cur.some((w) => w === "to" || w === "be" || w === "into")) return false;
  const words = cur.filter((w) => !SOFT.has(w));
  return !!readAmountFood(words, { strict: true }).f;
};

/** Split speech/typing into phrases: commas and joiners, correction openers, and a new amount after a named food
 *  ("one cup rice one bowl of tomato soup"). Returns [{ words, text, closed }]; the last phrase is open while speaking. */
export function phrases(text) {
  const ws = toWords(text);
  const out = [];
  let cur = [];
  const flush = (closed = true) => { if (cur.length) out.push({ words: cur, text: cur.join(" "), closed }); cur = []; };
  const inName = (i) => (combo?.joined || []).some((n) => {
    const p = n.split(" "), j = p.indexOf(ws[i]);
    if (j < 1) return false;
    return p.every((x, k) => ws[i - j + k] === x);
  });
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    if (w === ",") { flush(); continue; }
    if (w === "|") {
      const r = cur.length ? readAmountFood(cur.filter((x) => !SOFT.has(x))) : null;
      if (cur.length && !(r.hasAmount && !r.name) && !/^(of|a|an|and|with|the|to|be|into)$/.test(cur[cur.length - 1])) flush();
      continue;
    }
    if (JOINERS.has(w) && inName(i)) { cur.push(w); continue; }
    if (JOINERS.has(w) && !(w === "and" && (ws[i + 1] === "a" || ws[i + 1] === "an") && /^(half|quarter|third)$/.test(ws[i + 2] || "")) && !(w === "and" && /^(half|quarter|third)$/.test(ws[i + 1] || ""))) {
      // "one and a half cups": keep together when the phrase has a number but no food yet
      if (w === "and" && (ws[i + 1] === "a" || ws[i + 1] === "an") && /^(half|quarter|third)$/.test(ws[i + 2] || "")) { cur.push(w); continue; }
      flush(); continue;
    }
    const op = openerAt(ws, i);
    if (op && cur.length && !cur.every((x) => SOFT.has(x)) && !(op === "not" && cur.length && /^(oh|no|sorry|nope|oops|wait|actually)$/.test(cur[cur.length - 1]))) flush();
    else if (NUMBER_START.test(w) && cur.length && !/^(be|to|into|that|it|and|of|a|an)$/.test(cur[cur.length - 1]) && namesFood(cur)) {
      // "a" only starts a phrase when an amount word or a food follows ("a banana", "a cup of")
      if (!((w === "a" || w === "an") && !ws[i + 1])) flush();
    }
    cur.push(w);
  }
  flush(false);
  if (out.length) out[out.length - 1].closed = /[,;.!?\n]\s*$/.test(String(text || ""));
  return out;
}

/**
 * Turn what someone said or typed into plate changes, applied in order to `base` (the plate items before this
 * utterance). Handles adding ("one cup rice"), corrections ("oh no sorry, not tomato soup, I meant lentil soup",
 * "scratch that", "actually two cups"), edits ("make the rice two cups", "double the dal"), removals ("take off the
 * rice") and "clear the plate". `session` makes the ids of items added by this utterance stable, so re-running on a
 * longer transcript keeps the same items (and only real changes animate). With final=false the last, still-open
 * phrase is left out and returned as `pending`.
 * Returns { items, pending, done: [{ text, kind }], misses: [text] }.
 */
export function interpret(text, base = [], { final = true, session = "t" } = {}) {
  const ps = phrases(text);
  const open = !final && ps.length && !ps[ps.length - 1].closed ? ps.pop() : null;
  let items = base.map((it) => ({ ...it }));
  let n = 0;
  let last = items.length ? items[items.length - 1].id : null;   // the item a bare "actually…" refers to
  let gap = null;                                                // a slot left by "not X", for "I meant Y"
  const done = [], misses = [], doubts = [];
  let carryCorrection = false;   // "no sorry," on its own makes the next phrase a correction
  const nextId = (k) => `${session}-${n++}-${k}`;
  const findItem = (name) => {
    if (!name || /^(that|it|this|them|those|the last one)$/.test(name)) return items.find((i) => i.id === last) || items[items.length - 1] || null;
    const f = bestFood(name, false);
    if (!f) return null;
    return [...items].reverse().find((i) => i.k === f.k) || [...items].reverse().find((i) => food(i.k)?.g === f.g && norm(food(i.k).name).includes(norm(name))) || null;
  };
  const place = (f) => spotFor(items, f);
  const addFood = (f, amt, slot) => {
    const pos = slot ? { x: slot.x, y: slot.y } : place(f);
    const it = { id: nextId(f.k), k: f.k, q: amt.q, unit: amt.unit, ...pos };
    items.push(it); last = it.id;
    if (amt.doubt != null) doubts.push({ name: f.name, heard: amt.doubt, used: describe(f, it) });
    return it;
  };
  const remove = (it) => { items = items.filter((i) => i !== it); if (last === it.id) last = items.length ? items[items.length - 1].id : null; };
  // a spoken dish arrives as several foods; correcting or scratching it takes them all ("shakshuka… no, an omelette")
  const dropLast = () => {
    const it = items.find((i) => i.id === last);
    if (!it) return null;
    const slot = { x: it.x, y: it.y, q: it.q, unit: it.unit, k: it.k };
    if (it.grp) { const all = items.filter((i) => i.grp === it.grp); Object.assign(slot, { x: all[0].x, y: all[0].y, grp: true }); all.forEach(remove); } else remove(it);
    return slot;
  };
  // keep the old amount when the new food can be measured the same way ("not 1 cup tomato soup, lentil soup")
  const carry = (f, old) => (old && unitsFor(f).some((u) => u.id === old.unit) ? { q: old.q, unit: old.unit } : amountFor(f, { q: null, unit: null, times: 1 }));

  for (const p of ps) {
    let w = [...p.words];
    const said = p.text;
    // ---- clear
    if (/^(clear|empty|start over|reset)( the)?( plate| everything| it)?$/.test(w.join(" ")) || /^start over/.test(w.join(" "))) {
      items = []; last = null; gap = null; done.push({ text: said, kind: "clear" }); continue;
    }
    // ---- strip leading soft words, remembering whether this is a correction
    let correction = false;
    while (w.length) {
      const two = w.slice(0, 2).join(" ");
      if (["i meant", "i mean", "no wait", "oh no"].includes(two)) { w = w.slice(2); correction = true; continue; }
      if (/^(oh|no|nope|sorry|oops|wait|actually|instead|rather|um|uh|hmm|well|so|okay|ok)$/.test(w[0])) { if (w[0] !== "um" && w[0] !== "uh" && w[0] !== "so" && w[0] !== "well" && w[0] !== "okay" && w[0] !== "ok") correction = true; w = w.slice(1); continue; }
      break;
    }
    if (w[w.length - 1] === "instead") { w = w.slice(0, -1); correction = true; }
    if (correction && !w.length) { carryCorrection = true; continue; }
    if (carryCorrection) { correction = true; carryCorrection = false; }
    const joined = w.join(" ");
    // ---- undo the last thing
    if (/^(scratch that|undo( that)?|never ?mind|forget (that|it)|remove (that|it)|delete (that|it)|take (that|it) off|not that( one)?)$/.test(joined) || (correction && !w.length && /^(scratch|undo)/.test(said))) {
      const s = dropLast();
      if (s) { gap = s.grp ? { x: s.x, y: s.y } : s; done.push({ text: said, kind: "undo" }); }
      continue;
    }
    // ---- remove X
    let m = /^(?:remove|delete|drop|take off|take out|get rid of|no more|without)(?: the)? (.+)$/.exec(joined);
    if (m) {
      const it = findItem(m[1]);
      if (it) { gap = { x: it.x, y: it.y, q: it.q, unit: it.unit }; remove(it); done.push({ text: said, kind: "remove" }); } else misses.push(said);
      continue;
    }
    // ---- "not X [but Y]"
    m = /^not (.+?)(?: but (.+))?$/.exec(joined);
    if (m) {
      const it = findItem(readAmountFood(m[1].split(" ")).name || m[1]);
      if (it) { gap = { x: it.x, y: it.y, q: it.q, unit: it.unit, k: it.k }; remove(it); done.push({ text: said, kind: "remove" }); }
      if (m[2]) {
        const r = readAmountFood(m[2].split(" "));
        if (r.f) { addFood(r.f, r.hasAmount ? amountFor(r.f, r) : carry(r.f, gap), gap); gap = null; done.push({ text: said, kind: "swap" }); }
        else misses.push(m[2]);
      }
      continue;
    }
    // ---- combine: "combine them", "mix it all", "make it a dish", "turn them into dal chawal"
    m = /^(?:combine|mix|merge|cook|put together|join)(?: (?:them|it|those|these|everything|it all|all|all of it|the lot)| up)*(?: (?:together|up))?(?: (?:into|to make|as) (?:a |an )?(.+))?$/.exec(joined)
      || /^(?:make|turn)(?: (?:it|them|this|that|these|those|everything|it all))? (?:into |a |an )+(.+)$/.exec(joined);
    if (m && combo && (m[0].startsWith("combine") || m[0].startsWith("mix") || m[0].startsWith("merge") || m[0].startsWith("put together") || m[0].startsWith("join") || m[0].startsWith("cook") || /^(dish|meal|one dish|a dish)$/.test(m[1] || "") || combo.named(m[1] || ""))) {
      const want = m[1] && !/^(dish|meal|one dish|a dish)$/.test(m[1]) ? combo.named(m[1]) : null;
      const matches = combo.on(items);
      const pick = want ? matches.find((x) => x.combo.id === want.id) : matches[0];
      const r = pick && combo.combine(items, pick, { id: nextId("dish") });
      if (r) { items = r.items; last = r.id; done.push({ text: said, kind: "combine", dish: pick.combo.name }); } else misses.push(said);
      continue;
    }
    // ---- split: "split it", "break down the dal chawal", "separate the burrito"
    m = /^(?:split|break(?: it| that| them)? (?:up|down|apart)|separate|unmix|pull apart|take apart)(?: up| apart| down)?(?: the)? ?(.*)$/.exec(joined);
    if (m && combo) {
      const name = m[1].replace(/^(it|that|this|them)( up| down| apart)?$/, "").trim();
      const target = name ? [...items].reverse().find((i) => food(i.k)?.dish && norm(food(i.k).name).includes(norm(name))) : items.find((i) => i.id === last && food(i.k)?.dish) || [...items].reverse().find((i) => food(i.k)?.dish);
      let s = 0;
      const r = target && combo.split(items, target.id, { idOf: (k) => nextId(k + "-" + s++) });
      if (r) { items = r.items; last = r.ids[r.ids.length - 1]; done.push({ text: said, kind: "split" }); }
      else { const w2 = target || (name ? findItem(name) : items.find((i) => i.id === last)); if (w2) done.push({ text: said, kind: "split-ask", id: w2.id }); else misses.push(said); }
      continue;
    }
    // ---- double / halve
    m = /^(double|halve) (?:the )?(.+)$/.exec(joined) || /^(half) (?:of )?the (.+)$/.exec(joined);
    if (m) {
      const it = findItem(m[2]);
      if (it) { it.q = +(it.q * (m[1] === "double" ? 2 : 0.5)).toFixed(3); last = it.id; done.push({ text: said, kind: "edit" }); } else misses.push(said);
      continue;
    }
    // ---- make/change X (to) amount;  X should be amount;  make that amount
    m = /^(?:make|change|set|update|turn)(?: the)? (.+?)(?: to| into| be)? ((?:\d|one|two|three|four|five|six|seven|eight|nine|ten|half|a |an |quarter|third|[½¼¾⅓⅔⅛]).*)$/.exec(joined)
      || /^(?:the )?(.+?) should be (.+)$/.exec(joined);
    if (m) {
      const it = findItem(m[1].replace(/^(that|it)$/, "that"));
      const r = readAmountFood(m[2].split(" "));
      if (it) {
        const f = r.f && r.f.k !== it.k ? r.f : food(it.k);
        if (f.k !== it.k) { const slot = { x: it.x, y: it.y }; remove(it); addFood(f, amountFor(f, r), slot); done.push({ text: said, kind: "swap" }); }
        else {
          const sameUnit = !r.unit && r.q != null && r.times === 1;
          const a = sameUnit ? { q: r.q, unit: it.unit } : amountFor(f, r);
          if (a.doubt != null || implausible(f, a)) { doubts.push({ name: f.name, heard: r.q, used: describe(f, it) }); continue; }
          it.q = a.q; it.unit = a.unit; last = it.id; done.push({ text: said, kind: "edit" });
        }
      } else misses.push(said);
      continue;
    }
    // ---- the rest: food (add, or replace after a correction) or a bare amount ("actually two cups")
    if (!w.length) continue;
    let r = readAmountFood(w);
    if (!r.f && r.name && !(combo && combo.named(r.name))) {
      for (let j = 1; j < w.length; j++) {
        if (!NUMBER_START.test(w[j]) || w[j] === "a" || w[j] === "an") continue;
        const r2 = readAmountFood(w.slice(j), { strict: true });
        if (r2.f) { done.push({ text: w.slice(0, j).join(" "), kind: "skip" }); w = w.slice(j); r = r2; break; }
      }
    }
    const dish = combo && r.name ? combo.named(r.name) : null;
    if (dish && !(r.f && !r.f.dish && [r.f.name, ...(r.f.aka || [])].some((n) => norm(n) === norm(r.name)))) {
      const times = r.q != null && !r.unit ? r.q * r.times : r.times;
      const list = combo.items(dish, times);
      let slot = gap;
      if (!slot && correction && last) slot = dropLast();
      gap = null;
      const grp = `${session}-g${n}`;
      list.forEach((x, i) => {
        const f = food(x.k);
        const it = addFood(f, { q: x.q, unit: x.unit }, i === 0 ? slot : null);
        it.from = dish.id; it.grp = grp;
      });
      done.push({ text: said, kind: "dish", dish: dish.name });
      continue;
    }
    if (r.f) {
      if (gap) { addFood(r.f, r.hasAmount ? amountFor(r.f, r) : carry(r.f, gap), gap); gap = null; done.push({ text: said, kind: "swap" }); continue; }
      if (correction && last) {
        const it = items.find((i) => i.id === last);
        if (it && it.k === r.f.k && r.hasAmount) { const a = amountFor(r.f, r); it.q = a.q; it.unit = a.unit; done.push({ text: said, kind: "edit" }); continue; }
        if (it?.grp) { const slot = dropLast(); addFood(r.f, amountFor(r.f, r), slot); done.push({ text: said, kind: "swap" }); continue; }
        if (it) { const slot = { x: it.x, y: it.y }; const old = { q: it.q, unit: it.unit }; remove(it); addFood(r.f, r.hasAmount ? amountFor(r.f, r) : carry(r.f, old), slot); done.push({ text: said, kind: "swap" }); continue; }
      }
      addFood(r.f, amountFor(r.f, r)); done.push({ text: said, kind: "add" });
      continue;
    }
    if (!r.name && r.hasAmount && last) {   // "actually two cups", "make that 2"
      const it = items.find((i) => i.id === last);
      const f = it && food(it.k);
      if (f) { const a = r.unit ? amountFor(f, r) : { q: (r.q ?? 1) * r.times, unit: it.unit }; it.q = a.q; it.unit = a.unit; done.push({ text: said, kind: "edit" }); }
      continue;
    }
    if (r.name) misses.push(said);
  }
  return { items, pending: open ? open.text : "", done, misses, doubts };
}

/** The food words of a phrase ("one bowl of sambar" -> "sambar"), for looking it up elsewhere. */
export const phraseName = (text) => readAmountFood(toWords(text).filter((w) => w !== ",")).name;

/** Parse free text into new plate items (no corrections against an existing plate). { items: [{k, q, unit, said}], misses } */
export function parse(text) {
  const r = interpret(text, [], { final: true, session: "p" });
  return { items: r.items.map((it) => ({ k: it.k, q: it.q, unit: it.unit })), misses: r.misses };
}

// ---------- the Healthy Eating Plate (Harvard T.H. Chan School of Public Health) ----------
// The guide: ½ vegetables and fruits, ¼ whole grains, ¼ healthy protein; potatoes don't count as vegetables; limit
// refined grains, red meat and cheese; avoid processed meat; oils, dairy and drinks sit beside the plate. It sets
// proportions of the plate, not amounts or calories. Evidence: cohort studies of diets scored against it (no trial of
// the plate itself). Source + studies are in HEP_REF.
export const HEP_REF = {
  guide: { title: "Healthy Eating Plate", publisher: "The Nutrition Source, Harvard T.H. Chan School of Public Health", reviewed: "January 2023", url: "https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/" },
  studies: [
    { cite: "McCullough et al. 2002, Am J Clin Nutr 76:1261–71", title: "Diet quality and major chronic disease risk in men and women: moving toward improved dietary guidance", url: "https://doi.org/10.1093/ajcn/76.6.1261" },
    { cite: "Akbaraly et al. 2011, Am J Clin Nutr 94:247–53", title: "Alternative Healthy Eating Index and mortality over 18 y of follow-up: results from the Whitehall II cohort", url: "https://doi.org/10.3945/ajcn.111.013128" },
    { cite: "Belin et al. 2011, Am J Clin Nutr 94:49–57", title: "Diet quality and the risk of cardiovascular disease: the Women's Health Initiative (WHI)", url: "https://doi.org/10.3945/ajcn.110.011221" },
  ],
};
// where each group sits: a quarter of the plate, or beside it
export const HEP_GROUPS = {
  veg: { part: "produce", label: "Vegetables", counts: true },
  fruit: { part: "produce", label: "Fruits", counts: true },
  whole: { part: "grains", label: "Whole grains", counts: true },
  refined: { part: "grains", label: "Refined grains", counts: false, note: "limit" },
  potato: { part: "grains", label: "Potatoes", counts: false, note: "don't count as vegetables" },
  protein: { part: "protein", label: "Healthy protein", counts: true },
  red: { part: "protein", label: "Red meat and cheese", counts: false, note: "limit" },
  processed: { part: "protein", label: "Processed meat", counts: false, note: "avoid" },
  mixed: { part: "mixed", label: "Mixed dishes", counts: false, note: "not sorted" },
  dairy: { part: "side", label: "Dairy", note: "1–2 servings a day" },
  oil: { part: "side", label: "Healthy oils" }, butter: { part: "side", label: "Butter", note: "limit" }, fat: { part: "side", label: "Other fats" },
  drink: { part: "side", label: "Water, tea, coffee" }, juice: { part: "side", label: "Juice", note: "a small glass" },
  sugary: { part: "side", label: "Sugary drinks", note: "avoid" }, extra: { part: "side", label: "Sweets and sauces" },
};
export const HEP_GUIDE = { produce: 0.5, grains: 0.25, protein: 0.25 };

// a food's volume on the plate: its own USDA cup weight when there is one, else the median density of its plate group
// (marked as estimated)
let MEDIAN = null;
function medianDensity(hep) {
  if (!MEDIAN) {
    MEDIAN = {};
    const by = {};
    for (const f of FOODS) if (f.ml) (by[f.hep] = by[f.hep] || []).push(f.ml);
    const all = FOODS.filter((f) => f.ml).map((f) => f.ml).sort((a, b) => a - b);
    for (const [k, v] of Object.entries(by)) { v.sort((a, b) => a - b); MEDIAN[k] = v[Math.floor(v.length / 2)]; }
    MEDIAN._all = all[Math.floor(all.length / 2)];
  }
  return MEDIAN[hep] || MEDIAN._all;
}
/** The plate measured the Healthy Eating Plate way: share of the plate by volume. */
/** Dish items replaced by their ingredients (scaled), for views that sort foods: [{ ...it, k, q, unit, of }]. */
export function expandDishes(items) {
  const out = [];
  for (const it of items) {
    const f = food(it.k);
    const ing = f?.dish?.ingredients;
    if (!ing?.length) { out.push(it); continue; }
    const total = ing.reduce((a, x) => a + x.grams, 0);
    const share = total ? gramsOf(f, it.q, it.unit) / total : 0;
    ing.forEach((x, i) => { if (food(x.k)) out.push({ ...it, id: it.id + "~" + i, k: x.k, q: x.q * share, unit: x.unit, of: it.id }); });
  }
  return out;
}
export function hepPlate(items) {
  items = expandDishes(items);
  const vol = {}, side = [], foods = [];
  let estimated = false;
  for (const it of items) {
    const f = food(it.k);
    if (!f) continue;
    const hep = f.hep || "mixed";
    const g = gramsOf(f, it.q, it.unit);
    const grp = HEP_GROUPS[hep] || HEP_GROUPS.mixed;
    if (grp.part === "side") { side.push({ it, f, hep }); continue; }
    const dens = f.ml || medianDensity(hep);
    if (!f.ml) estimated = true;
    const ml = g / dens;
    vol[hep] = (vol[hep] || 0) + ml;
    foods.push({ it, f, hep, ml });
  }
  const total = Object.values(vol).reduce((a, b) => a + b, 0);
  const share = Object.fromEntries(Object.entries(vol).map(([k, v]) => [k, total ? v / total : 0]));
  const part = (p, onlyCounts) => Object.entries(share).filter(([k]) => HEP_GROUPS[k]?.part === p && (!onlyCounts || HEP_GROUPS[k].counts)).reduce((a, [, v]) => a + v, 0);
  return {
    total, share, side, foods, estimated,
    parts: {
      produce: { all: part("produce"), counts: part("produce", true), veg: share.veg || 0, fruit: share.fruit || 0 },
      grains: { all: part("grains"), counts: part("grains", true) },
      protein: { all: part("protein"), counts: part("protein", true) },
      mixed: share.mixed || 0,
    },
  };
}

/** Each food's own energy split (per 100 g, general Atwater factors): { carbs, protein, fat } summing to 1, or null. */
export function macroSplit(f) {
  const c = (f.n.carbs || 0) * ATWATER.carbs, p = (f.n.protein || 0) * ATWATER.protein, x = (f.n.fat || 0) * ATWATER.fat, s = c + p + x;
  return s > 1 ? { carbs: c / s, protein: p / s, fat: x / s } : null;
}

// ---------- totals ----------
export function totals(items) {
  const t = Object.fromEntries(Object.keys(NUTRIENTS).map((k) => [k, 0]));
  const known = Object.fromEntries(Object.keys(NUTRIENTS).map((k) => [k, true]));
  let grams = 0;
  for (const it of items) {
    const f = food(it.k);
    if (!f) continue;
    const g = gramsOf(f, it.q, it.unit);
    grams += g;
    for (const k of Object.keys(NUTRIENTS)) {
      if (f.n[k] == null) { if (g > 0) known[k] = false; continue; }
      t[k] += (f.n[k] * g) / 100;
    }
  }
  const kp = t.protein * ATWATER.protein, kc = t.carbs * ATWATER.carbs, kf = t.fat * ATWATER.fat, sum = kp + kc + kf;
  return { ...t, grams, known, kj: t.energy * KJ_PER_KCAL, share: sum ? { protein: kp / sum, carbs: kc / sum, fat: kf / sum } : { protein: 0, carbs: 0, fat: 0 } };
}
export const itemEnergy = (it) => { const f = food(it.k); return f ? (f.n.energy * gramsOf(f, it.q, it.unit)) / 100 : 0; };

// ---------- recipe + shopping list ----------
const AISLE = { grain: "Grains, bread and starches", pulse: "Beans, lentils and soy", protein: "Eggs, meat and fish", dairy: "Dairy and alternatives", veg: "Vegetables and herbs", fruit: "Fruit", nut: "Nuts and seeds", fat: "Oils, butter and ghee", extra: "Sauces, sweet things and drinks" };
const AISLE_ORDER = Object.keys(AISLE);
const niceGrams = (g) => (g >= 1000 ? `${(g / 1000).toFixed(g >= 10000 ? 0 : 1)} kg` : g >= 20 ? `${Math.round(g / 5) * 5} g` : `${Math.max(1, Math.round(g))} g`);
export { niceGrams };

/** Shopping list for `serves` copies of the plate: one line per thing to buy, cooked foods converted to what you buy dry. */
export function shoppingList(items, serves = 1) {
  items = expandDishes(items);
  const lines = new Map();
  for (const it of items) {
    const f = food(it.k);
    if (!f) continue;
    const g = gramsOf(f, it.q, it.unit) * serves;
    const key = f.buy ? "buy:" + f.buy.fdc : f.k;
    const name = f.buy ? f.buy.name : f.name;
    const buyG = f.buy ? g * f.buy.ratio : g;
    const l = lines.get(key) || { key, name, aisle: f.g, g: 0, approx: !!f.buy, from: [] };
    l.g += buyG;
    l.from.push({ f, it });
    lines.set(key, l);
  }
  // one piece-measured food keeps its household amount: "2 medium (about 240 g)"
  const out = [...lines.values()].map((l) => {
    const one = l.from.length === 1 && !l.approx && l.from[0].it.unit.startsWith("p:") ? l.from[0] : null;
    return { ...l, label: one ? `${describe(one.f, { ...one.it, q: one.it.q * serves })} (${niceGrams(l.g)})` : `${l.approx ? "about " : ""}${niceGrams(l.g)}` };
  });
  const groups = AISLE_ORDER.map((a) => ({ aisle: a, title: AISLE[a], lines: out.filter((l) => l.aisle === a) })).filter((x) => x.lines.length);
  return groups;
}

/** A plain method for the plate. Steps only say what the data supports (USDA's form of the food); no invented timings. */
export function recipe(items, serves = 1) {
  const ing = items.map((it) => {
    const f = food(it.k);
    if (!f) return null;
    const scaled = { ...it, q: it.q * serves };
    return { k: f.k, name: f.name, amount: describe(f, scaled), grams: gramsOf(f, it.q, it.unit) * serves };
  }).filter(Boolean);
  const steps = [];
  const cooked = items.map((it) => food(it.k)).filter((f) => f?.buy);
  for (const f of cooked) {
    const it = items.find((x) => x.k === f.k);
    const g = gramsOf(f, it.q, it.unit) * serves;
    steps.push(`Cook about ${niceGrams(g * f.buy.ratio)} ${f.buy.name.toLowerCase().replace(/ \(dry\)$/, "")} as the packet says; it makes about ${niceGrams(g)} cooked.`);
  }
  const by = (re) => items.map((it) => food(it.k)).filter((f) => f && !f.buy && re(f));
  const boiled = by((f) => /cooked, boiled|boiled, drained|cooked, boiled, drained/i.test(f.usda) && f.g !== "pulse");
  if (boiled.length) steps.push(`Boil or steam the ${listNames(boiled)} until tender, then drain.`);
  const pulses = by((f) => f.g === "pulse" && /cooked|boiled/i.test(f.usda));
  if (pulses.length) steps.push(`Warm the ${listNames(pulses)} (tinned and drained, or cooked from dry).`);
  const roasted = by((f) => /roasted|broiled|dry heat|pan-broiled|baked|scrambled/i.test(f.usda) && f.g !== "nut");
  if (roasted.length) steps.push(`Cook the ${listNames(roasted)} through.`);
  const fresh = by((f) => (f.g === "veg" || f.g === "fruit") && /raw/i.test(f.usda) && !/juice/i.test(f.usda));
  if (fresh.length) steps.push(`Wash and cut the ${listNames(fresh)}.`);
  const fats = by((f) => f.g === "fat");
  if (fats.length) steps.push(`Use the ${listNames(fats)} to cook with or to dress the plate.`);
  const top = by((f) => f.g === "nut" || f.g === "extra" || f.g === "dairy");
  if (top.length) steps.push(`Add the ${listNames(top)} last.`);
  if (ing.length) steps.push(serves > 1 ? `Share it across ${serves} plates.` : "Plate it up.");
  return { ingredients: ing, steps };
}
const listNames = (fs) => {
  const n = fs.map((f) => f.name.replace(/, (cooked|raw|roasted|boiled|baked|canned.*)$/i, "").toLowerCase());
  return n.length < 2 ? n[0] : n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
};

// ---------- share code (a recipe, never personal data; kept in the URL hash, which never reaches a server) ----------
const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
// dishes travel inside the link as their ingredient list (dish.js registers its encoder when it loads)
let dishEncoder = null;
export const setDishEncoder = (fn) => { dishEncoder = fn; };
const FOREIGN = /^(fndds:\d+|sr:\d+|rel:[a-z0-9-]+|ifct:[A-Z]\d+|dish:[a-z0-9]+)$/;
export function encodePlate(p) {
  const items = p.items.map((it) => [it.k, +(+it.q).toFixed(3), it.unit, Math.round((it.x ?? 0.5) * 100), Math.round((it.y ?? 0.5) * 100)].join("~")).join("!");
  const dishes = [...new Set(p.items.map((it) => it.k).filter((k) => k.startsWith("dish:")))]
    .map((k) => { const code = dishEncoder && food(k) ? dishEncoder(food(k)) : ""; return code ? `${k}~${code}` : ""; }).filter(Boolean).join("!");
  return b64(`${dishes ? 2 : 1}|${(p.name || "").slice(0, 60).replace(/\|/g, "/")}|${p.serves || 1}|${items}${dishes ? "|" + dishes : ""}`);
}
export function decodePlate(code) {
  try {
    const [v, name, serves, items, dishPart] = unb64(code).split("|");
    if (v !== "1" && v !== "2") return null;
    // world foods and dishes may not be loaded yet: keep their keys (dish.js ensurePlateFoods loads them)
    const list = (items || "").split("!").filter(Boolean).map((s) => {
      const [k, q, unit, x, y] = s.split("~");
      return (food(k) || FOREIGN.test(k)) && Number.isFinite(+q) ? { id: uid(), k, q: Math.min(+q, 5000), unit, x: clamp01(+x / 100), y: clamp01(+y / 100) } : null;
    }).filter(Boolean).slice(0, 40);
    const dishes = Object.fromEntries((dishPart || "").split("!").filter(Boolean).map((s) => s.split("~")).filter(([k, c]) => FOREIGN.test(k) && c).slice(0, 12));
    return { name: name || "", serves: Math.min(12, Math.max(1, +serves || 1)), items: list, dishes };
  } catch { return null; }
}
const clamp01 = (v) => (Number.isFinite(v) ? Math.min(0.92, Math.max(0.08, v)) : 0.5);
export const uid = () => Math.random().toString(36).slice(2, 9);

// ---------- saved plates (localStorage; synced to the account when signed in, src/account/sync.js) ----------
export const STORE_KEY = "relish-plates-v1";
/** A saved plate made safe to draw. World foods and dishes ("fndds:…", "dish:…") load later, so keep their keys; drop only
 *  what could never be a food. Before 2026-12-16 one saved world food blanked the page on every later visit. */
export function cleanPlate(p) {
  if (!p || typeof p !== "object") return null;
  const items = (Array.isArray(p.items) ? p.items : []).filter((i) => i && typeof i.k === "string" && (food(i.k) || FOREIGN.test(i.k)))
    .map((i) => ({ ...i, id: i.id || uid(), q: Number.isFinite(+i.q) && +i.q > 0 ? +i.q : 1, unit: i.unit || "g", x: clamp01(+i.x), y: clamp01(+i.y) }));
  return { ...p, id: p.id || uid(), name: typeof p.name === "string" ? p.name : "", serves: Math.min(12, Math.max(1, +p.serves || 1)), items };
}
export function loadStore() {
  try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s && Array.isArray(s.saved)) return { ...s, draft: cleanPlate(s.draft), saved: s.saved.map(cleanPlate).filter(Boolean) }; } catch { /* private mode */ }
  return { draft: null, saved: [] };
}
export function saveStore(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* full or blocked */ }
}

/** A free spot on the plate for an item added without a drop point: a loose ring around the centre. */
export function freeSpot(items) {
  const n = items.length;
  if (!n) return { x: 0.5, y: 0.5 };
  const ring = n < 7 ? 0.24 : 0.33, a = (n * 137.5 * Math.PI) / 180;
  return { x: clamp01(0.5 + ring * Math.cos(a)), y: clamp01(0.5 + ring * Math.sin(a)) };
}

// ---------- the plate laid out like the Healthy Eating Plate graphic ----------
// Harvard's drawing: whole grains top right (¼), healthy protein bottom right (¼), vegetables and fruits the left half
// (vegetables the larger part; the guide itself only says "½ of your plate" for both), healthy oils and water beside
// the plate. Angles run clockwise from 12 o'clock.
export const PLATE_ZONES = {
  grains: { a0: 0, a1: 90, label: "Whole grains" },
  protein: { a0: 90, a1: 180, label: "Healthy protein" },
  fruit: { a0: 180, a1: 225, label: "Fruits" },
  veg: { a0: 225, a1: 360, label: "Vegetables" },
};
// beside the plate (the box's corners, outside the circle)
export const PLATE_SIDES = {
  oil: { spots: [[0.08, 0.08], [0.2, 0.08], [0.08, 0.2]], label: "Healthy oils" },
  drink: { spots: [[0.92, 0.08], [0.8, 0.08], [0.92, 0.2]], label: "Water" },
  dairy: { spots: [[0.92, 0.92], [0.8, 0.92], [0.92, 0.8]], label: "Dairy" },
  extra: { spots: [[0.08, 0.92], [0.2, 0.92], [0.08, 0.8]], label: "Extras" },
};
const ZONE_OF = { veg: "veg", fruit: "fruit", whole: "grains", refined: "grains", potato: "grains", protein: "protein", red: "protein", processed: "protein",
  oil: "oil", butter: "oil", fat: "oil", drink: "drink", juice: "drink", sugary: "drink", dairy: "dairy", extra: "extra", mixed: "center" };
export const zoneOf = (f) => ZONE_OF[f?.hep] || "center";
// The plate cue: a section has "enough" when it holds at least 4/5 of the share the Healthy Eating Plate drawing gives it
// (its slice of the circle: vegetables 3/8, fruit 1/8, grains 1/4, protein 1/4, by volume) and at least 60 ml (about a quarter cup).
// The whole plate "unlocks" when every section not set aside has enough and the plate holds at least 300 ml. It is a picture of
// proportions, not a prescription: no amount is advised and nothing here says what a person should eat.
export const ZONE_TARGET = { veg: 3 / 8, fruit: 1 / 8, grains: 1 / 4, protein: 1 / 4 };
// `scale` is the portion (portion.js): a bigger portion needs more food in each section to count as enough.
// `levels` runs 0 to 1 per section: how far its share has got toward its drawn share (capped at 1), so a slab can
// settle a little more with each food, not only at the end.
export function zoneFill(items, scale = 1) {
  const ml = {}; let total = 0;
  for (const x of hepPlate(items).foods) { const z = ZONE_OF[x.hep]; if (ZONE_TARGET[z]) { ml[z] = (ml[z] || 0) + x.ml; total += x.ml; } }
  const enough = {}, levels = {};
  for (const z of Object.keys(ZONE_TARGET)) {
    const share = total > 0 ? (ml[z] || 0) / total : 0;
    levels[z] = Math.min(1, share / ZONE_TARGET[z]);
    enough[z] = (ml[z] || 0) >= 60 * scale && total > 0 && share >= 0.8 * ZONE_TARGET[z];
  }
  return { ml, total, enough, levels, roomy: total >= 300 * scale };
}
// What stands beside the plate. The Healthy Eating Plate puts healthy oils, dairy and water, tea or coffee there and
// gives no amount for one plate (dairy's "1–2 servings a day" is a day's figure, not a plate's). So a side counts as
// enough at one ordinary serving (the food's usual amount, never more than a cup, or a spoon of oil) of a food that
// fits: a liquid oil, not butter or a solid fat; water, tea or coffee, not juice or a sweet drink; milk, yogurt or
// kefir, not a sweetened one. Anything else of that group still weighs its stone down. Extras have no stone.
export const SIDE_STONES = ["dairy", "oil", "drink"];
const SWEET = /(^|[^n])sweetened|with sugar|chocolate|mocha|flavou?red|whipped|frozen|condensed/i;
const FITS = {
  oil: (f) => f.hep === "oil" && !/coconut|palm|cocoa|shea|babassu|hydrogenat/i.test(f.name),
  drink: (f) => f.hep === "drink" && !SWEET.test(f.name),
  dairy: (f) => f.hep === "dairy" && /milk|yog(h)?urt|kefir|curd|dahi|lassi/i.test(f.name) && !SWEET.test(f.name) && !/topping|substitute|imitation cheese|cream|dessert|dry|powder|instant|vanilla|fruit/i.test(f.name),
};
function servingGrams(f, zone) {
  const d = defaultAmount(f), usual = gramsOf(f, d.q, d.unit);
  return f.ml ? Math.min(usual, f.ml * DATA.ml[zone === "oil" ? "tbsp" : "cup"]) : usual;
}
/** Per side: levels (how much is there, 0 to 1 servings), fit (servings of a fitting food), enough (fit reaches one). */
export function sideFill(items) {
  const all = {}, fit = {};
  for (const x of hepPlate(items).side) {
    const z = ZONE_OF[x.hep];
    if (!SIDE_STONES.includes(z) || (z === "drink" && x.it.of)) continue;   // the water cooked into a dish is not a drink
    const n = gramsOf(x.f, x.it.q, x.it.unit) / (servingGrams(x.f, z) || 1);
    all[z] = (all[z] || 0) + n;
    if (FITS[z](x.f)) fit[z] = (fit[z] || 0) + n;
  }
  return { fit, levels: Object.fromEntries(SIDE_STONES.map((z) => [z, Math.min(1, all[z] || 0)])), enough: Object.fromEntries(SIDE_STONES.map((z) => [z, (fit[z] || 0) >= 0.95])), has: all };
}
const polar = (deg, r) => { const t = (deg * Math.PI) / 180; return { x: 0.5 + r * Math.sin(t), y: 0.5 - r * Math.cos(t) }; };
/** Where a new food goes: inside its section of the plate (or beside it), as far from the foods already there as it can. */
export function spotFor(items, f) {
  const z = zoneOf(f);
  let cands;
  if (PLATE_ZONES[z]) {
    const { a0, a1 } = PLATE_ZONES[z];
    const pad = Math.min(10, (a1 - a0) * 0.18);
    cands = [];
    for (const r of [0.27, 0.36, 0.18]) for (const t of [0.5, 0.22, 0.78, 0.36, 0.64, 0.1, 0.9]) cands.push(polar(a0 + pad + (a1 - a0 - 2 * pad) * t, r));
  } else if (PLATE_SIDES[z]) cands = PLATE_SIDES[z].spots.map(([x, y]) => ({ x, y }));
  else cands = [{ x: 0.5, y: 0.5 }, polar(45, 0.1), polar(225, 0.1), polar(135, 0.1), polar(315, 0.1)];
  const gap = (c) => items.reduce((m, it) => Math.min(m, Math.hypot((it.x ?? 0.5) - c.x, (it.y ?? 0.5) - c.y)), 9);
  let best = cands[0], bestGap = -1;
  for (const c of cands) { const g = gap(c); if (g >= 0.16) return { x: +c.x.toFixed(3), y: +c.y.toFixed(3) }; if (g > bestGap) { best = c; bestGap = g; } }
  return { x: +best.x.toFixed(3), y: +best.y.toFixed(3) };
}
