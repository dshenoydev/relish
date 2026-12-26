// The four line tools, as plain functions (no React). Everything shown is prepared ahead and read from files:
//   Salt   the line's own key point (`mark`, written with the article), then one step simpler (the Easy voice's version
//          of the same step, shown only if it adds no number the line does not have).
//   Season dishes from Relish's own recipe list that use a food the line names, in the reader's cuisines, skipping
//          anything they leave out. Not offered on a statistic or a safety line.
//   Mix    two lines/terms joined only when one sourced line of the site names both (src/ui/kitchen/mix.json).
//   Batch  keep the line (this browser only), and in the insight basket on pages that may use it.
// No live AI call anywhere. Data files are built by scripts/articles/build-kitchen.mjs and checked by check-kitchen.mjs.
export const TOOLS = [
  { id: "salt", icon: "salt", label: "Salt", short: "Key point" },
  { id: "season", icon: "chili", label: "Season", short: "Your kitchen" },
  { id: "mix", icon: "spoon", label: "Mix", short: "Join two" },
  { id: "batch", icon: "tiffin", label: "Batch", short: "Keep it" },
];

/** The i-card for each tool: one sentence, a two-second demo on a sample line, and why it is named that. */
export const EXPLAIN = {
  salt: {
    what: "Salt shows the one thing to take from a line, in the words we wrote for it. Tap again for a simpler version.",
    why: "Salt does not add a flavour. It makes the one already there easier to taste.",
    sample: ["Spinach has iron, but ", "your body takes in less of it", " than from meat, and tea or coffee with a meal lowers it more."],
    after: "The key point: your body takes in less iron from spinach.",
  },
  season: {
    what: "Season shows dishes from Relish's own recipes that use a food in the line, in the cuisines you pick.",
    why: "Seasoning makes the same dish taste like yours. The advice stays; the plate becomes yours.",
    sample: ["Add ", "lentils", " to soups and stews."],
    after: "In your kitchen: a lentil dish from the cuisine you picked.",
  },
  mix: {
    what: "Mix puts two lines, foods or words side by side and shows a sourced line on this site that names both. If we have none, it says so.",
    why: "Cooks mix things to see what they make together. Here you mix two ideas to see where the site already ties them.",
    sample: ["iron", " + ", "vitamin C"],
    after: "Example: a sourced line that names both, with its source.",
  },
  batch: {
    what: "Batch keeps a line so you can come back to it. It stays on this device and opens back at its place.",
    why: "Batch cooking is cooking once and eating all week. Here you read once and keep what matters.",
    sample: ["Cook once, ", "eat all week", "."],
    after: "Kept. It opens back at this line.",
  },
};

const STRIP = (s) => String(s || "").replace(/\s+/g, " ").trim();
export const nums = (s) => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map((x) => x.replace(",", "."));

/** "s3.2" -> [3, 2] (section, step) */
export function parseG(g) { const m = /^s(\d+)\.(\d+)$/.exec(g || ""); return m ? [Number(m[1]), Number(m[2])] : null; }
export const stepOf = (a, g) => { const p = parseG(g); return p ? a?.sections?.[p[0]]?.steps?.[p[1]] || null : null; };

const SAFETY = /\b(pregnan|breastfeed|allerg|anaphyla|overdose|toxic|poison|emergency|doctor|diabet|medicat|prescri|supplement dose|kidney|eating disorder|helpline|crisis)\b/i;
export const canSeason = (step, text) => !!text && !SAFETY.test(text) && !(step?.fact && /\d/.test(text));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Phrases where a food word means something else (soy milk is not milk, sweet potato is not potato): hidden before matching.
const SENSE = /\b(coconut|soy|soya|almond|oat|rice|breast|cashew|plant|nut) milk\b|\b(peanut|nut|almond|shea|cocoa|cashew) butter\b|\bsweet potato(es)?\b|\bblood sugars?\b|\brice vinegar\b|\b(green|coffee|vanilla|jelly) beans?\b|\bpotato chips\b/gi;
export const maskSense = (t) => String(t).replace(SENSE, " ");
const reCache = new Map();
export function wordRe(word) {
  let r = reCache.get(word);
  if (!r) { r = new RegExp(`(^|[^a-z])${esc(word.toLowerCase())}(s|es)?(?![a-z])`, "i"); reCache.set(word, r); }
  return r;
}

/* ---------- Salt ---------- */
export function saltOf(step) {
  const mark = STRIP(step?.mark), text = STRIP(step?.text);
  if (!mark || !text) return null;
  const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
  const sentence = (parts.find((x) => x.toLowerCase().includes(mark.toLowerCase())) || mark).trim();
  if (sentence.split(" ").length < 5) return null;            // a joke or a tag, not a point
  return { point: sentence, mark };
}
const HEDGE = ["may", "might", "could", "usually", "suggest", "observational", "not proof", "about", "some", "lab", "most", "often"];
/** The simpler wording of the same step, only if it brings no number the line does not already have. */
export function simplerOf(easyVoice, g, original) {
  const p = parseG(g); if (!p || !easyVoice) return null;
  const t = STRIP(easyVoice.sections?.[p[0]]?.steps?.[p[1]]?.text);
  if (!t || t === STRIP(original)) return null;
  const had = new Set(nums(original));
  if (nums(t).some((n) => !had.has(n))) return null;
  const lo = (x) => " " + x.toLowerCase().replace(/[^a-z0-9 ]/g, " ") + " ";
  const o = lo(original), e = lo(t);
  if (HEDGE.some((h) => o.includes(" " + h + " ") && !e.includes(" " + h + " ") && !(h === "may" && /\b(might|can|could)\b/.test(e)))) return null;   // never drop a caveat
  return t;
}

/* ---------- taste profile (this device only) ---------- */
const TASTE = "relish.taste.v1";
const MEALS = "relish-meals-prefs-v1";     // written by the meals planner; read only, to seed
const MEALS_TO_GROUP = { indian: "indian", "east-asian": "east-asian", mexican: "latin", latin: "latin", mediterranean: "mediterranean", "middle-eastern": "middle-eastern", western: "western", italian: "mediterranean", "southeast-asian": "southeast-asian" };
export function loadTaste() {
  try {
    const v = JSON.parse(localStorage.getItem(TASTE) || "null");
    if (v && Array.isArray(v.cuisines)) return { cuisines: v.cuisines, out: Array.isArray(v.out) ? v.out : [], set: true };
  } catch { /* ignore */ }
  try {
    const m = JSON.parse(localStorage.getItem(MEALS) || "null");
    if (m && Array.isArray(m.cuisines) && m.cuisines.length) {
      const out = [...(m.out?.foods || []), ...(m.out?.allergens || []), ...(m.out?.noPork ? ["pork"] : []), ...(m.out?.noBeef ? ["beef"] : [])];
      return { cuisines: [...new Set(m.cuisines.map((c) => MEALS_TO_GROUP[c]).filter(Boolean))], out, set: true };
    }
  } catch { /* ignore */ }
  return { cuisines: [], out: [], set: false };
}
export function saveTaste(t) { try { localStorage.setItem(TASTE, JSON.stringify({ cuisines: t.cuisines, out: t.out })); } catch { /* private mode */ } }

/* ---------- Season ---------- */
/** Foods in the line that have dishes, then the dishes the reader's taste allows. */
export function seasonOf(S, text, taste) {
  if (!S) return null;
  const foods = Object.keys(S.foods).filter((f) => wordRe(f).test(text));
  if (!foods.length) return null;
  const out = taste.out.map((x) => x.toLowerCase());
  const seen = new Set(), dishes = [];
  for (const f of foods) for (const id of S.foods[f]) {
    if (seen.has(id)) continue; seen.add(id);
    const r = S.recipes[id]; if (!r) continue;
    if (out.some((o) => (r.contains || []).includes(o) || r.ing.some((i) => wordRe(o).test(i)))) continue;
    if (taste.cuisines.length && !taste.cuisines.includes(r.cuisine)) continue;
    dishes.push({ id, food: f, ...r });
  }
  return { foods, dishes: dishes.slice(0, 3), all: foods.length };
}
export const hasSeasonFood = (S, text) => !!S && Object.keys(S.foods).some((f) => wordRe(f).test(text));

/* ---------- Mix ---------- */
export function termsIn(M, text) {
  if (!M) return [];
  const hit = [], m = maskSense(text);
  for (const t of M.terms) if ([t.name, ...(t.aka || [])].some((w) => w && w.length >= 3 && wordRe(w).test(m))) hit.push(t);
  return hit;
}
export function mixOf(M, textA, textB) {
  if (!M) return null;
  const A = termsIn(M, textA), B = termsIn(M, textB);
  for (const a of A) for (const b of B) {
    if (a.id === b.id) continue;
    const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    const hit = M.links[key];
    if (hit?.length) return { a, b, link: hit[0] };
  }
  return { a: A[0] || null, b: B[0] || null, link: null };
}
export function mixTerms(M, idA, idB) {
  if (!M || !idA || !idB || idA === idB) return null;
  const key = idA < idB ? `${idA}|${idB}` : `${idB}|${idA}`;
  const hit = M.links[key];
  const nm = (id) => M.terms.find((t) => t.id === id);
  return { a: nm(idA), b: nm(idB), link: hit?.[0] || null };
}

/* ---------- Batch (this browser only) ---------- */
const BATCH = "relish.batch.v1";
export const loadBatch = () => { try { const v = JSON.parse(localStorage.getItem(BATCH)); return Array.isArray(v) ? v : []; } catch { return []; } };
const saveBatch = (l) => { try { localStorage.setItem(BATCH, JSON.stringify(l.slice(0, 80))); } catch { /* private mode */ } window.dispatchEvent(new Event("relish-batch")); };
export const batchId = (slug, g, sentence) => `line:${slug}:${g}${sentence ? ":" + sentence.length + ":" + hash(sentence) : ""}`;
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
export function addBatch(item) { const l = loadBatch(); if (l.some((x) => x.id === item.id)) return false; saveBatch([{ ...item, at: new Date().toISOString().slice(0, 10) }, ...l]); return true; }
export function dropBatch(id) { saveBatch(loadBatch().filter((x) => x.id !== id)); }
export function clearBatch() { saveBatch([]); }
export const doable = (t) => /^\s*(cook|eat|swap|add|try|keep|freeze|soak|pair|use|make|have|pack|plan|prep|buy|choose|drink|start|boil|steam|roast|stir|batch|shop|check|aim|build)\b/i.test(t);

/* ---------- the week list ("add to my week"; this browser only) ---------- */
const WEEK = "relish.week.v1";
export const loadWeek = () => { try { const v = JSON.parse(localStorage.getItem(WEEK)); return Array.isArray(v) ? v : []; } catch { return []; } };
export function addWeek(item) { const l = loadWeek(); if (l.some((x) => x.id === item.id)) return false; try { localStorage.setItem(WEEK, JSON.stringify([item, ...l].slice(0, 40))); } catch { /* private mode */ } window.dispatchEvent(new Event("relish-batch")); return true; }
export function dropWeek(id) { try { localStorage.setItem(WEEK, JSON.stringify(loadWeek().filter((x) => x.id !== id))); } catch { /* private mode */ } window.dispatchEvent(new Event("relish-batch")); }
