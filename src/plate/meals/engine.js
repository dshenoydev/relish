// The month engine: pure functions, no React, no storage. It builds a month of meals from a person's answers, re-rolls one
// meal, a day, a week, only drinks or only snacks, and re-shuffles when a drink or snack setting changes, leaving kept and
// edited meals alone. Left-out foods are a HARD filter applied in one place (`eligible`) and checked again over the whole
// month by `auditMonth`; a dish that fails either is never shown. Every meal carries a one-line reason computed from the
// numbers (a food used again, a nutrient this week was short on), never written by hand.
// Month shape (docs/month-store.md): { v:1, start:"YYYY-MM-DD", seed, days:[{ date, meals:{ b|l|d|s|k: Cell } }] }
//   Cell = { dish, state:"auto"|"kept"|"edited", reason, cook:"fresh"|"cook"|"leftover", from?, items?, name?, tried:[ids] }
import { DISHES, dishById } from "./dishes.js";
import { barred, patternOk, DV } from "./rules.js";
import { food, totals } from "../build/lib.js";
import { itemsOf, checksOf } from "./rules.js";
import { checkLine } from "../../lib/labelCheck.js";
import PICS from "./dish-pics.json";
import { dishBand, needsOf } from "./costs.js";

export const SLOTS = ["b", "l", "d", "s", "k"];
const DAY_NAME = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dateOf = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const dayName = (s) => DAY_NAME[dateOf(s).getDay()];

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const NUTS = new Set("almonds walnuts cashews pistachios peanuts peanut-butter sunflower-seeds pumpkin-seeds chia flax sesame".split(" "));
/** Drink kinds: hot (tea, coffee), creamy (milk, yogurt, smoothies), fresh (juice, water). Snack kinds: fruit, nutty, savoury. */
export function kindOf(dish, slot) {
  const ks = dish.ing.map(([k]) => k);
  if (slot === "k") return ks.some((k) => k === "tea" || k === "coffee") ? "hot" : ks.some((k) => /milk|yogurt|kefir/.test(k)) ? "creamy" : "fresh";
  if (ks.some((k) => NUTS.has(k))) return "nutty";
  return ks.every((k) => food(k) && ["fruit"].includes(food(k).g)) ? "fruit" : "savoury";
}
/** The ONE place that decides whether a dish may appear for these answers. */
export function eligible(dish, slot, prefs) {
  if (!dish.slots.includes(slot)) return false;
  if (barred(dish, prefs.out)) return false;
  if (!patternOk(dish, prefs.pattern)) return false;
  if (dish.heat > (prefs.maxHeat ?? 3)) return false;
  if (dish.min > (prefs.minutes ?? 90) && slot !== "s" && slot !== "k") return false;
  if (slot === "k" && prefs.drinkKinds?.length && !prefs.drinkKinds.includes(kindOf(dish, "k"))) return false;
  if (slot === "s" && prefs.snackKinds?.length && !prefs.snackKinds.includes(kindOf(dish, "s"))) return false;
  const gear = prefs.gear || [];
  if (gear.length && !gear.includes(dish.gear) && !(dish.gear === "none")) return false;
  return true;
}
export const poolFor = (slot, prefs) => DISHES.filter((d) => eligible(d, slot, prefs));

const nutrientsOf = (dish) => totals(itemsOf(dish));
const NAMES = Object.fromEntries(Object.entries(DV).map(([k, d]) => [k, d.label.toLowerCase()]));
const WEEK_KEYS = ["protein", "fiber", "iron", "calcium", "magnesium", "potassium", "folate", "vitaminC", "vitaminA"];
// "choose for me" also watches these, because they are the ones typical dal-and-rice weeks tend to run low on (see gaps.json)
const GAP_KEYS = ["zinc", "vitaminB12", "vitaminD"];

/** Running shares of a daily value across the days already planned this week (average per day). */
function weekShare(days, i, keys = WEEK_KEYS) {
  const start = i - (i % 7), acc = Object.fromEntries(keys.map((k) => [k, 0]));
  let n = 0;
  for (let j = start; j < i; j++) { n++; for (const c of Object.values(days[j].meals)) if (c?.dish && c.cook !== "leftover" || c?.cook === "leftover") { const t = nutrientsOf(dishById[c.dish]); for (const k of keys) acc[k] += (t[k] || 0) / DV[k].v; } }
  return { acc, n };
}

function pick(slot, i, ctx) {
  const { prefs, days, rand, avoid = [] } = ctx;
  let pool = poolFor(slot, prefs);
  if (!pool.length) return null;
  const recent = new Set();
  for (let j = Math.max(0, i - 7); j <= i; j++) for (const [s, c] of Object.entries(days[j]?.meals || {})) if (c && (s === slot || s !== "k")) recent.add(c.dish);
  for (const a of avoid) recent.add(a);
  let fresh = pool.filter((d) => !recent.has(d.id));
  if (!fresh.length) fresh = pool.filter((d) => !avoid.includes(d.id));
  if (!fresh.length) fresh = pool;
  const keys = prefs.lean ? [...WEEK_KEYS, ...GAP_KEYS] : WEEK_KEYS;
  const { acc, n } = weekShare(days, i, keys);
  // the nutrient this week has been shortest on (lowest average share so far)
  const short = n >= 2 ? keys.map((k) => [k, acc[k] / n]).sort((a, b) => a[1] - b[1])[0][0] : null;
  const likes = new Set(prefs.cuisines || []), flav = new Set(prefs.flavours || []);
  let best = null, bs = -1, why = "";
  for (const d of fresh) {
    let sc = 1 + rand() * 1.4 + (PICS[d.id] ? 0.45 : 0);   // a dish with a picture is a little more likely until every dish has one
    // choose-for-me answers: a lean toward one cuisine family, a cost band, and where the reader shops (all soft nudges, never a hard rule)
    if (prefs.lean) { const home = d.cu.includes(prefs.lean); sc += home ? 1.1 : (prefs.openness ?? 0.5) * 0.8; }
    if (prefs.budget === "lean") sc -= (dishBand(d) - 1) * 0.9; else if (prefs.budget === "mid") sc -= Math.max(0, dishBand(d) - 2) * 0.7;
    if (prefs.shops?.length) { const n = needsOf(d); const sa = prefs.shops.includes("sa"), spec = prefs.shops.includes("spec"); if (!sa) sc -= n.sa.length * 0.5; if (!spec) sc -= n.spec.length * 0.5; }
    const cm = d.cu.filter((c) => likes.has(c));
    if (cm.length) sc += 1.6; else if (likes.size && !prefs.surprise) sc -= 0.6;
    for (const f of d.fl) if (flav.has(f)) sc += 0.35;
    let reason = cm.length ? `A ${cm[0].replace("-", " ")} dish, since you said you love those.` : "";
    if (short && slot !== "k") { const t = nutrientsOf(d); const share = (t[short] || 0) / DV[short].v; if (share > 0.2) { sc += 1.2 + share; reason = `Brings the ${NAMES[short]} this week was short on (${Math.round(share * 100)}% of a daily value).`; } }
    if (sc > bs) { bs = sc; best = d; why = reason; }
  }
  return { dish: best, reason: why };
}

const plain = (d) => `${d.min} minutes${d.gear === "none" ? ", no cooking" : ""}.`;

/** Build `n` days from `start` (a Date or "YYYY-MM-DD") for these answers. `keep` = cells to carry over: { "i:slot": cell }. */
export function generateMonth(prefs, { seed = 1, start = new Date(), n = 28, keep = {}, only = null } = {}) {
  const rand = rng(seed);
  const s0 = typeof start === "string" ? dateOf(start) : start;
  const days = [];
  for (let i = 0; i < n; i++) { const d = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + i); days.push({ date: iso(d), meals: {} }); }
  const want = new Set(prefs.meals || ["b", "l", "d"]); if (prefs.snacks) want.add("s"); if (prefs.drinks) want.add("k");
  const lastPos = {};   // slot -> leftover carry: { dish, left }
  let carry = null;     // cook-once chain across l/d slots
  for (let i = 0; i < n; i++) {
    for (const slot of SLOTS) {
      if (!want.has(slot)) continue;
      const key = i + ":" + slot;
      if (keep[key] && (keep[key].state === "kept" || keep[key].state === "edited")) { days[i].meals[slot] = keep[key]; if (carry && (slot === "l" || slot === "d")) carry = null; continue; }
      if (only && !only.has(slot)) { if (keep[key]) { days[i].meals[slot] = keep[key]; continue; } }
      if ((slot === "l" || slot === "d") && carry && carry.left > 0 && eligible(dishById[carry.dish], slot, prefs)) {
        const dd = dishById[carry.dish];
        days[i].meals[slot] = { dish: carry.dish, state: "auto", cook: "leftover", from: carry.from, reason: `Leftover ${dd.name.toLowerCase()} from ${dayName(carry.from)}: cooked once, eaten again.`, tried: [] };
        carry.left--; if (carry.left <= 0) carry = null; continue;
      }
      const prev = keep[key]?.tried || [];
      const avoid = [...prev, ...(keep[key] ? [keep[key].dish] : [])];
      const r = pick(slot, i, { prefs, days, rand, avoid });
      if (!r) { days[i].meals[slot] = null; continue; }
      const d = r.dish; let cook = "fresh";
      if ((slot === "l" || slot === "d") && (prefs.batch || 1) > 1 && d.batch > 1) { cook = "cook"; carry = { dish: d.id, left: Math.min(prefs.batch, d.batch) - 1, from: days[i].date }; }
      const reason = r.reason || (cook === "cook" ? `Cook once: it makes ${Math.min(prefs.batch, d.batch)} meals.` : plain(d));
      days[i].meals[slot] = { dish: d.id, state: "auto", cook, reason, tried: [...prev, ...(keep[key] ? [keep[key].dish] : [])].slice(-6) };
    }
  }
  return { v: 1, start: days[0].date, seed, people: Math.max(1, prefs.people || 1), days };
}

const keepOf = (month, pred) => { const o = {}; month.days.forEach((d, i) => { for (const [s, c] of Object.entries(d.meals)) if (c && pred(i, s, c)) o[i + ":" + s] = c; }); return o; };
const locked = (c) => c && (c.state === "kept" || c.state === "edited");

/** Re-roll: scope = { day, slot } | { day } | { week } | { kind:"k"|"s" }. Kept and edited meals never change. A re-roll never repeats the meal it replaces. */
export function reroll(month, prefs, scope) {
  const hit = (i, s, c) => {
    if (locked(c)) return false;
    if (scope.week != null) return Math.floor(i / 7) === scope.week;
    if (scope.kind) return s === scope.kind;
    if (scope.day != null && scope.slot) return i === scope.day && s === scope.slot;
    if (scope.day != null) return i === scope.day;
    return false;
  };
  const rerolled = keepOf(month, hit), carryOver = keepOf(month, (i, s, c) => !hit(i, s, c));
  // cells to regenerate are removed from `keep`, but remembered so the new pick differs
  const keep = { ...carryOver };
  for (const [k, c] of Object.entries(rerolled)) keep[k] = { ...c, state: "regen" };
  const next = generateMonthKeeping(month, prefs, keep);
  return next;
}
function generateMonthKeeping(month, prefs, keep) {
  const seed = (month.seed * 1664525 + 1013904223) >>> 0;
  // regenerate only the cells marked "regen"; everything else is copied, so one re-roll never reshuffles the rest of the month
  const fresh = generateMonth(prefs, { seed, start: month.start, n: month.days.length, keep: Object.fromEntries(Object.entries(keep).map(([k, c]) => [k, c.state === "regen" ? { ...c, state: "regen" } : c])) });
  const out = { ...month, seed, days: month.days.map((d) => ({ ...d, meals: { ...d.meals } })) };
  for (const [k, c] of Object.entries(keep)) {
    if (c.state !== "regen") continue;
    const [i, s] = k.split(":"); const nc = fresh.days[+i].meals[s];
    if (nc && nc.dish !== c.dish) out.days[+i].meals[s] = { ...nc, tried: [...(c.tried || []), c.dish].slice(-6) };
    else {   // the new pick matched: take another that differs
      const alt = pick(s, +i, { prefs, days: out.days, rand: rng(seed + +i), avoid: [c.dish, ...(c.tried || [])] });
      if (alt && alt.dish.id !== c.dish) out.days[+i].meals[s] = { dish: alt.dish.id, state: "auto", cook: "fresh", reason: alt.reason || plain(alt.dish), tried: [...(c.tried || []), c.dish].slice(-6) };
    }
  }
  return out;
}

/** A setting changed: re-pick only the slots it affects (kind "k" drinks, "s" snacks, or "all"), leaving kept/edited meals; add or drop slots. */
export function reshuffle(month, prefs, kind) {
  const want = new Set(prefs.meals || ["b", "l", "d"]); if (prefs.snacks) want.add("s"); if (prefs.drinks) want.add("k");
  const days = month.days.map((d) => ({ ...d, meals: { ...d.meals } }));
  const rand = rng((month.seed ^ 0x9e3779b9) >>> 0);
  let changed = 0, dropped = 0;
  days.forEach((d, i) => {
    for (const slot of SLOTS) {
      if (kind !== "all" && slot !== kind) continue;
      const c = d.meals[slot];
      if (!want.has(slot)) { if (c && !locked(c)) { delete d.meals[slot]; dropped++; } continue; }
      if (locked(c) && !barred(dishById[c.dish], prefs.out)) continue;
      const r = pick(slot, i, { prefs, days, rand, avoid: c ? [c.dish] : [] });
      if (r) { d.meals[slot] = { dish: r.dish.id, state: "auto", cook: "fresh", reason: r.reason || plain(r.dish), tried: c ? [c.dish] : [] }; changed++; }
    }
  });
  return { month: { ...month, days }, changed, dropped };
}

/** Every cell checked against the answers one more time. Returns the violations (a month with any is never shown as is). */
export function auditMonth(month, prefs) {
  const bad = [];
  month.days.forEach((d, i) => { for (const [slot, c] of Object.entries(d.meals)) {
    if (!c) continue;
    const dish = dishById[c.dish]; if (!dish) { bad.push({ i, slot, why: "unknown dish" }); continue; }
    const r = barred(dish, prefs.out); if (r) { bad.push({ i, slot, why: "left-out: " + r }); continue; }
    if (!patternOk(dish, prefs.pattern)) bad.push({ i, slot, why: "pattern" });
    if (c.items) for (const it of c.items) { const f = food(it.k); if (f && barred({ ing: [[it.k, 1]] }, prefs.out)) bad.push({ i, slot, why: "edited food: " + it.k }); }
  } });
  return bad;
}

/** Every food item the month needs, one entry per meal for ONE person. Leftovers are cooked once, so they add nothing. */
export function monthItems(month) {
  const out = [];
  for (const d of month.days) for (const c of Object.values(d.meals)) {
    if (!c || c.cook === "leftover") continue;
    for (const it of c.items || itemsOf(dishById[c.dish])) out.push(it);
  }
  return out;
}

/** A calendar file (.ics): one all-day-free timed event per meal, at a sensible hour, no alerts, no personal data. */
const HOUR = { b: [8, 0], l: [12, 30], d: [19, 0], s: [16, 0], k: [10, 30] };
const esc = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
export function toIcs(month, now = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relish//Meals//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Relish meals"];
  month.days.forEach((d) => { for (const [slot, c] of Object.entries(d.meals)) {
    if (!c) continue; const dish = dishById[c.dish]; const [h, m] = HOUR[slot]; const ymd = d.date.replace(/-/g, "");
    const end = `${pad(h)}${pad(m + 30 >= 60 ? 0 : m + 30)}00`, endH = m + 30 >= 60 ? h + 1 : h;
    L.push("BEGIN:VEVENT", `UID:${d.date}-${slot}@relish-meals`, `DTSTAMP:${stamp}`, `DTSTART:${ymd}T${pad(h)}${pad(m)}00`, `DTEND:${ymd}T${pad(endH)}${end.slice(2)}`,
      `SUMMARY:${esc((c.name || dish.name))}`, `DESCRIPTION:${esc([c.reason, checkLine(checksOf(dish, c.items, c.name))].filter(Boolean).join(" "))}\\nFrom your Relish month. Numbers are estimates from public food tables.`, "END:VEVENT");
  } });
  L.push("END:VCALENDAR");
  return L.join("\r\n") + "\r\n";
}
