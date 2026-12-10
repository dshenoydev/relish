// Active mode matcher (docs/active-mode-plan.md). Pure, deterministic for a seed, plain code (no LLM).
//   eligible(prefs, mission)  hard filters
//   score(prefs, mission, ctx) soft preferences
//   match(prefs, missions, { n, seed, exclude, hour }) -> mission ids
//   explain(prefs, mission)   short human reasons
import { KITCHEN_RANK, BAND_LABEL } from "./schema.js";

const BUDGET_MAX = { tight: 0, some: 1, ok: 2 };
const EDSAFE_KINDS = ["kind", "sleep", "setup"];
const TIME_FREE_KINDS = ["setup", "sleep", "kind"];
const MICRO_ASSUMED = ["microwave", "kettle"];
const SHARED_ASSUMED = ["stove", "pan", "knife", "fridge", "mini-fridge"];
const FRIDGES = ["fridge", "mini-fridge"];

const kRank = (k) => KITCHEN_RANK[k] ?? 0;
const late = (hour) => hour >= 21 || hour < 7;

/** Is this equipment item available, given the kitchen and the stated equipment? */
function hasItem(prefs, item) {
  const eq = prefs.equipment || [];
  if (eq.includes(item)) return true;
  if (FRIDGES.includes(item) && FRIDGES.some((f) => eq.includes(f))) return true; // a mini-fridge keeps a jar cold too
  const r = kRank(prefs.kitchen);
  if (r >= KITCHEN_RANK.micro && MICRO_ASSUMED.includes(item)) return true;
  if (r >= KITCHEN_RANK.shared && SHARED_ASSUMED.includes(item)) return true;
  return false;
}

export function eligible(prefs, m) {
  if (!prefs || !m) return false;
  if (!(m.bands || []).includes(prefs.band)) return false;
  if (kRank(prefs.kitchen) < kRank(m.kitchen)) return false;
  if (!(m.equipment || []).every((it) => hasItem(prefs, it))) return false;
  if (prefs.mobility === "seated" && m.mobility !== "any") return false;
  if (prefs.mobility === "limited" && m.mobility === "walking") return false;
  if ((m.moves || []).some((x) => (prefs.avoid || []).includes(x))) return false;
  if (!TIME_FREE_KINDS.includes(m.kind) && m.minutes > Math.max(prefs.minutes || 15, 15)) return false;
  if ((m.cost || 0) > (BUDGET_MAX[prefs.budget] ?? 1)) return false;
  if (prefs.edSafe && (!EDSAFE_KINDS.includes(m.kind) || m.food)) return false;
  return true;
}

export function score(prefs, m, ctx = {}) {
  let s = 0;
  if ((prefs.focus || []).includes(m.kind)) s += 3;
  const liked = (m.moves || []).filter((x) => (prefs.likes || []).includes(x)).length;
  s += Math.min(liked, 2) * 2;
  if (m.lying && late(ctx.hour ?? 12)) s += 2.5;
  s += (2 - (m.cost || 0)) * 0.25;
  s += m.minutes <= 5 ? 0.4 : m.minutes <= 15 ? 0.2 : 0;
  // things that fit the stated equipment exactly feel made for you
  if ((m.equipment || []).some((it) => (prefs.equipment || []).includes(it))) s += 0.5;
  return s;
}

/** mulberry32: tiny seeded PRNG for tie-break jitter. */
function prng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function match(prefs, missions, { n = 6, seed = 1, exclude = [], hour = 12 } = {}) {
  const pool = (missions || []).filter((m) => eligible(prefs, m));
  const ex = new Set(exclude || []);
  const fresh = pool.filter((m) => !ex.has(m.id));
  const use = fresh.length >= n ? fresh : pool; // only reuse the last batch when we must
  const rnd = prng(seed);
  // jitter is large enough to reshuffle near-ties between seeds, small next to a focus or like match
  const ranked = use.map((m) => ({ m, s: score(prefs, m, { hour }) + rnd() * 1.5 }))
    .sort((a, b) => b.s - a.s || (a.m.id < b.m.id ? -1 : 1));

  const focus = prefs.focus || [];
  const capFor = (kind) => (focus.length === 1 && kind === focus[0] ? Infinity : 2);
  const out = [], perKind = {};
  const take = (m) => { out.push(m); perKind[m.kind] = (perKind[m.kind] || 0) + 1; };

  if (late(hour)) {
    const lie = ranked.find((r) => r.m.lying);
    if (lie) take(lie.m);
  }
  for (const { m } of ranked) {
    if (out.length >= n) break;
    if (out.includes(m)) continue;
    if ((perKind[m.kind] || 0) >= capFor(m.kind)) continue;
    take(m);
  }
  // variety caps can leave us short when the pool is small: fill from what is left
  for (const { m } of ranked) {
    if (out.length >= n) break;
    if (!out.includes(m)) take(m);
  }
  return out.slice(0, n).map((m) => m.id);
}

const KITCHEN_WORDS = { none: "no kitchen", micro: "a microwave or kettle", shared: "a shared kitchen", full: "a full kitchen" };
const MOVE_WORDS = { walk: "walking", dance: "dancing", stretch: "stretching", yoga: "yoga", sport: "sport", gym: "the gym", bike: "biking", swim: "swimming", run: "running", climb: "climbing", strength: "strength work" };

export function explain(prefs, m) {
  const out = [];
  if (m.food) {
    if (m.kitchen === "none") out.push(prefs.band === "college" ? "no kitchen needed, dorm-friendly" : "no kitchen needed");
    else out.push(`fits ${prefs.band === "college" ? "a dorm with " : ""}${KITCHEN_WORDS[prefs.kitchen] || "your kitchen"}`);
  }
  for (const x of m.moves || []) if ((prefs.likes || []).includes(x)) out.push(`you like ${MOVE_WORDS[x] || x}`);
  if ((prefs.focus || []).includes(m.kind)) out.push(`you wanted more ${m.kind === "kind" ? "kindness" : m.kind === "setup" ? "set-up" : m.kind}`);
  if (m.minutes <= Math.max(prefs.minutes || 15, 15)) out.push(`takes about ${m.minutes} minutes`);
  if ((m.cost || 0) === 0) out.push("free");
  if (prefs.mobility !== "full" && m.mobility === "any") out.push("can be done sitting down");
  if (m.lying) out.push("you can do it from bed");
  if (out.length < 2 && BAND_LABEL[prefs.band]) out.push(`picked for ${BAND_LABEL[prefs.band].toLowerCase()}`);
  return out.slice(0, 4);
}
