// Talk-through parser for active mode (docs/active-mode-plan.md). Pure, rule-based slot filling; no LLM.
//   parsePrefs(text, base = defaultPrefs(), { safety }) -> { prefs, heard: [{ slot, value, phrase }], safety }
//   safetyFromLexicon(lexicon) -> (text) => null | "crisis" | "ed" | "medical" | "food"
// The person always confirms "here's what I heard" before anything is saved; this only proposes.
import { defaultPrefs, validatePrefs, KITCHEN_RANK } from "./schema.js";

// ---------- normalising ----------
/** lowercase, drop apostrophes ("don't" -> "dont"), clause punctuation -> " | ", everything else -> space. */
export function normalize(text) {
  return " " + String(text ?? "").toLowerCase()
    .replace(/[‘’ʼ`']/g, "")
    .replace(/[.,;!?:()\n\r]+/g, " | ")
    .replace(/[^a-z0-9| ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim() + " ";
}

const NEG = new Set(["no", "not", "dont", "doesnt", "didnt", "never", "without", "cant", "cannot", "hate", "hates", "dislike", "avoid", "isnt", "arent", "havent", "hasnt", "lack", "zero", "nor", "wont", "neither", "nothing"]);
const RESET = new Set(["|", "but", "and", "though", "although", "however", "except", "while", "yet", "so"]);
const HAVE = new Set(["have", "got", "own", "my", "with", "has", "theres"]);

function before(norm, idx, n = 4, reset = RESET) {
  const words = norm.slice(0, idx).trim().split(" ").filter(Boolean);
  const out = [];
  for (let i = words.length - 1; i >= 0 && out.length < n; i--) {
    if (reset.has(words[i])) break;
    out.push(words[i]);
  }
  return out;
}
const HAVE_RESET = new Set(["|", "but", "though", "although", "however", "except"]); // "a mat and some weights" shares the "have"
const negated = (norm, idx) => before(norm, idx).some((w) => NEG.has(w));
const possessed = (norm, idx) => before(norm, idx, 6, HAVE_RESET).some((w) => HAVE.has(w));

function* hits(norm, re) {
  const g = new RegExp(re.source, "g");
  let m;
  while ((m = g.exec(norm))) { yield { phrase: m[0].trim(), idx: m.index, groups: m }; if (!m[0].length) g.lastIndex++; }
}
const first = (norm, re) => { for (const h of hits(norm, re)) return h; return null; };

// ---------- rule tables ----------
const MOVE_RULES = [
  ["walk", /\b(walk|walks|walking|hike|hikes|hiking|stroll|strolls)\b/],
  ["dance", /\b(dance|dances|dancing|zumba|bhangra|garba|kpop dance)\b/],
  ["stretch", /\b(stretch|stretches|stretching|pilates)\b/],
  ["yoga", /\byoga\b/],
  ["sport", /\b(sport|sports|basketball|soccer|football|cricket|tennis|badminton|volleyball|hockey|frisbee|intramurals?|pickleball)\b/],
  ["gym", /\b(gym|gyms)\b/],
  ["bike", /\b(bike|bikes|biking|cycling|cycle|bicycle|spin class)\b/],
  ["swim", /\b(swim|swims|swimming)\b/],
  ["run", /\b(run|runs|running|jog|jogs|jogging)\b/],
  ["climb", /\b(climb|climbs|climbing|bouldering)\b/],
  ["strength", /\b(strength|lifting|weightlifting|lift weights|weight training|resistance training)\b/],
];

// appliances: a plain mention means you have it; gear (bike, mat, weights, ball) needs "have / my / got"
const EQUIP_RULES = [
  ["microwave", /\bmicrowaves?\b/, false],
  ["kettle", /\b(electric )?kettles?\b/, false],
  ["mini-fridge", /\bmini ?fridges?\b/, false],
  ["fridge", /\b(?<!mini )(fridge|fridges|refrigerator)\b/, false],
  ["stove", /\b(stove|stoves|stovetop|hob|burner|burners|gas range)\b/, false],
  ["oven", /\bovens?\b/, false],
  ["rice-cooker", /\b(rice cooker|instant pot)\b/, false],
  ["air-fryer", /\bair ?fryers?\b/, false],
  ["blender", /\bblenders?\b/, false],
  ["toaster", /\btoasters?\b/, false],
  ["pan", /\b(pan|pans|frying pan|skillet|tawa)\b/, false],
  ["knife", /\bknife\b|\bknives\b/, false],
  ["bike", /\b(bike|bicycle)\b/, true],
  ["mat", /\b(yoga )?mat\b/, true],
  ["weights", /\b(weights|dumbbells?|kettlebells?)\b/, true],
  ["ball", /\b(ball|basketball|football|soccer ball)\b/, true],
];

const BAND_RULES = [
  ["hs", /\b(high ?school|hs student|(9th|10th|11th|12th|ninth|tenth|eleventh|twelfth) grade|grade (9|10|11|12)|(freshman|sophomore|junior|senior) in high ?school|my parents cook|teenager)\b/],
  ["young", /\b(grad student|grad school|graduate student|phd|masters student|postdoc|first job|first apartment|just graduated|new grad|recent grad|in my twenties|in my 20s)\b/],
  ["college", /\b(college|uni|university|undergrad|undergraduate|dorm|dorms|freshman|sophomore|junior|senior|campus|dining hall|meal plan)\b/],
  ["adult", /\b(mom|mum|dad|mother|father|parent of|of (two|three|four|2|3|4) kids|my kids|my children|husband|wife|in my (thirties|forties|fifties|sixties|30s|40s|50s|60s)|retired|grandma|grandpa|mom of|dad of)\b/],
];

const MOBILITY_RULES = [
  ["seated", /\b(wheelchair|cant stand (for )?(long|very long|much)|cannot stand (for )?long|seated only|chair bound|chairbound|bed ?bound|mostly in bed|sit down for everything)\b/],
  ["limited", /\b(bad knees?|bad back|bad hip|knee injury|back injury|injured|injury|cane|crutches|walker|arthritis|chronic pain|joint pain|cant walk (far|long|much)|sprained|recovering from surgery|limited mobility)\b/],
  ["full", /\b(fully mobile|no injuries|no mobility issues)\b/],
];

const FOCUS_RULES = [
  ["cook", /\b(cook|cooks|cooking|meal prep|meal prepping|recipes?|learn to cook)\b/],
  ["move", /\b(move more|moving more|exercise|exercising|be active|more active|get active|fitness|workouts?|get moving)\b/],
  ["sleep", /\b(sleep|sleeping|insomnia|bedtime|tired all the time|always tired)\b/],
  ["kind", /\b(stress|stressed|stressful|calm|calmer|anxious|anxiety|relax|relaxing|overwhelmed|burnt out|burned out|self care|be kinder|kindness)\b/],
  ["setup", /\b(organi[sz]ed|routine|routines|planning|plan ahead|habits)\b/],
];

const EDSAFE_RE = /\b(in recovery|ed recovery|recovering from (an )?(ed|eating disorder)|recovery from (an )?(ed|eating disorder)|eating disorder|no food (or|and) exercise goals|no food goals|no exercise goals|without food (or|and) exercise goals|no diet goals)\b/;

const BUDGET_RULES = [
  ["ok", /\b(not on a budget|money is (fine|ok|okay|not an issue)|money isnt an issue|can spend|dont mind spending|budget is fine)\b/],
  ["tight", /\b(broke|tight budget|on a budget|budget is tight|no money|little money|not much money|cheap|cheapest|low budget|student budget|tight on money|poor|zero budget|money is tight|cash strapped)\b/],
  ["some", /\b(some money|a bit of money|bit of a budget|moderate budget|normal budget)\b/],
];

function minutesFrom(norm) {
  let h = first(norm, /\b(\d{1,3}) ?(min|mins|minute|minutes)\b/);
  let n = h ? Number(h.groups[1]) : null;
  if (!h) {
    h = first(norm, /\b(half an hour|half hour|30ish|an hour|one hour|1 hour|quarter of an hour|a few minutes|couple of minutes|no time)\b/);
    if (h) n = /half/.test(h.phrase) || h.phrase === "30ish" ? 30 : /hour/.test(h.phrase) && !/quarter/.test(h.phrase) ? 60 : /quarter/.test(h.phrase) ? 15 : 5;
  }
  if (n == null || !Number.isFinite(n) || n <= 0) return null;
  return { value: n <= 5 ? 5 : n <= 15 ? 15 : n <= 30 ? 30 : 60, phrase: h.phrase };
}

function ageBand(norm) {
  const h = first(norm, /\b(?:im|i am|age|aged)\s+(\d{2})\b|\b(\d{2}) ?(?:years old|yrs old|yo|y o)\b/);
  if (!h) return null;
  const n = Number(h.groups[1] || h.groups[2]);
  if (!(n >= 13 && n <= 99)) return null;
  return { value: n <= 17 ? "hs" : n <= 29 ? "young" : "adult", phrase: h.phrase };
}

// ---------- safety ----------
export function safetyFromLexicon(lexicon) {
  const S = (lexicon && lexicon.safety) || {};
  const list = (k) => (Array.isArray(S[k]) ? S[k] : []).map((p) => normalize(p).replace(/\|/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
  const L = { crisis: list("crisis"), ed: list("ed"), medical: list("medical"), food: list("food") };
  const edRe = (Array.isArray(S.edPatterns) ? S.edPatterns : []).map((p) => { try { return new RegExp(p, "i"); } catch { return null; } }).filter(Boolean);
  return function check(text) {
    const raw = String(text ?? "").toLowerCase();
    const line = normalize(text).replace(/\|/g, " ").replace(/\s+/g, " ");
    const has = (arr) => arr.some((p) => line.includes(` ${p} `));
    if (has(L.crisis)) return "crisis";
    if ((has(L.ed) && !/\bbinge ?watch/.test(raw)) || edRe.some((r) => r.test(raw))) return "ed";
    if (has(L.medical)) return "medical";
    if (has(L.food)) return "food";
    return null;
  };
}

// ---------- the parser ----------
export function parsePrefs(text, base, opts = {}) {
  const start = validatePrefs(base && typeof base === "object" ? base : defaultPrefs());
  let check = opts.safety;
  if (check && typeof check === "object") check = safetyFromLexicon(check);
  const safety = typeof check === "function" ? check(text) : null;
  if (safety) return { prefs: start, heard: [], safety };

  const norm = normalize(text);
  const p = { ...start, equipment: [...start.equipment], likes: [...start.likes], avoid: [...start.avoid] };
  const heard = [];
  const hear = (slot, value, phrase, extra) => heard.push({ slot, value, phrase, ...(extra || {}) });

  // band: explicit school/life words first, then an age
  let band = null;
  for (const [b, re] of BAND_RULES) {
    const h = first(norm, re);
    if (h && !negated(norm, h.idx)) { band = { value: b, phrase: h.phrase }; break; }
  }
  if (!band) band = ageBand(norm);
  if (band) { p.band = band.value; hear("band", band.value, band.phrase); }

  // equipment (adds and removals)
  const removed = new Set();
  for (const [item, re, needsHave] of EQUIP_RULES) {
    for (const h of hits(norm, re)) {
      if (negated(norm, h.idx)) {
        if (!removed.has(item)) { removed.add(item); p.equipment = p.equipment.filter((x) => x !== item); hear("equipment", item, h.phrase, { negated: true }); }
        break;
      }
      if (needsHave && !possessed(norm, h.idx)) continue;
      if (!p.equipment.includes(item)) { p.equipment.push(item); hear("equipment", item, h.phrase); }
      break;
    }
  }

  // kitchen: explicit statements first, then inferred from appliances
  let kitchen = null;
  const k = (value, phrase) => { kitchen = { value, phrase }; };
  const shared = first(norm, /\b(shared kitchen|communal kitchen|share a kitchen|share the kitchen|hall kitchen|floor kitchen)\b/);
  const full = first(norm, /\b(full kitchen|my own kitchen|own kitchen|proper kitchen|real kitchen|whole kitchen)\b/);
  const kette = first(norm, /\bkitchenette\b/);
  const justSmall = first(norm, /\b(just|only) (a |an )?(microwave|kettle|mini ?fridge|rice cooker)\b|\b(microwave|kettle) only\b/);
  const anyKitchen = first(norm, /\bkitchen\b/);
  if (shared && !negated(norm, shared.idx)) k("shared", shared.phrase);
  else if (full && negated(norm, full.idx)) k("micro", full.phrase);
  else if (full) k("full", full.phrase);
  else if (justSmall) k("micro", justSmall.phrase);
  else if (kette) k("micro", kette.phrase);
  else if (anyKitchen && negated(norm, anyKitchen.idx)) k("none", "no kitchen");
  else if (anyKitchen && possessed(norm, anyKitchen.idx)) k("full", anyKitchen.phrase);
  else {
    const has = (x) => p.equipment.includes(x) && !start.equipment.includes(x);
    if (has("stove") || has("oven")) k("full", has("stove") ? "stove" : "oven");
    else if (["microwave", "kettle", "mini-fridge", "rice-cooker"].some(has)) k("micro", ["microwave", "kettle", "mini-fridge", "rice-cooker"].find(has));
    else if (removed.has("stove") && KITCHEN_RANK[p.kitchen] > KITCHEN_RANK.micro) k("micro", "no stove");
  }
  if (kitchen) { p.kitchen = kitchen.value; hear("kitchen", kitchen.value, kitchen.phrase); }

  // movement likes and avoids
  for (const [mv, re] of MOVE_RULES) {
    const h = first(norm, re);
    if (!h) continue;
    if (negated(norm, h.idx)) {
      p.avoid = [...new Set([...p.avoid, mv])]; p.likes = p.likes.filter((x) => x !== mv);
      hear("avoid", mv, h.phrase);
    } else {
      p.likes = [...new Set([...p.likes, mv])]; p.avoid = p.avoid.filter((x) => x !== mv);
      hear("likes", mv, h.phrase);
    }
  }

  // budget
  for (const [b, re] of BUDGET_RULES) {
    const h = first(norm, re);
    if (!h) continue;
    if (b === "tight" && negated(norm, h.idx)) { p.budget = "some"; hear("budget", "some", h.phrase); break; }
    p.budget = b; hear("budget", b, h.phrase); break;
  }

  // minutes
  const mins = minutesFrom(norm);
  if (mins) { p.minutes = mins.value; hear("minutes", mins.value, mins.phrase); }

  // mobility
  for (const [mob, re] of MOBILITY_RULES) {
    const h = first(norm, re);
    if (!h) continue;
    const value = mob === "limited" && negated(norm, h.idx) ? "full" : mob; // "no injury"
    p.mobility = value; hear("mobility", value, h.phrase); break;
  }

  // focus: replace with what was asked for, if anything
  const focus = [];
  for (const [f, re] of FOCUS_RULES) {
    const h = first(norm, re);
    // "can't sleep" still means "help me sleep"
    if (h && (f === "sleep" || !negated(norm, h.idx))) { focus.push(f); hear("focus", f, h.phrase); }
  }
  if (focus.length) p.focus = focus;

  // edSafe: recovery words, or a plain "ED" in capitals
  const ed = first(norm, EDSAFE_RE) || (/\bED\b/.test(String(text ?? "")) ? { phrase: "ED" } : null);
  if (ed) { p.edSafe = true; hear("edSafe", true, ed.phrase); }

  if (heard.length) p.updated = Date.now();
  return { prefs: validatePrefs(p), heard, safety: null };
}
