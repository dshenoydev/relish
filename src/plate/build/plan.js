// The 4-week plan (docs/plate-builder.md "Plan 4 weeks"). A plan is a few prep DAYS (each a set of meal plates) laid
// out over 28 calendar slots in prep BATCHES ("cook breakfast, lunch and dinner once, eat it for 3 days"), with
// eating-out days. It is a plan of what to cook, never a log of what was eaten.
//
//   plan = {
//     v: 1, name, start: "YYYY-MM-DD" | null,
//     days: [ { id, name, meals: { breakfast: Plate|null, lunch, dinner, snack?, drink?, dessert? }, done: bool } ],
//     batch: 3,                 // days each prep covers
//     outPerWeek: 1,            // eating-out days per week (a day of 3 meals not cooked at home)
//     slots: [ { day: dayId | null, out: bool } ] x 28   // the calendar; slots[i] is day i+1 (week = i / 7 | 0)
//   }
//   Plate = { id, name, serves, items: [{ id, k, q, unit, x, y }] }     (the same shape the single plate uses)
//
// Ownership: the rotation UI (Rotation.jsx) owns this file. Insights (Insights.jsx, suggest.js) only READ plans through
// these exports and write changes through applyChange(); do not reach into slots/days by hand elsewhere.
import { uid, cleanPlate } from "./lib.js";

export const MEALS = ["breakfast", "lunch", "dinner"];
export const EXTRAS = ["snack", "drink", "dessert"];
export const MEAL_LABEL = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snacks", drink: "Drinks", dessert: "Dessert" };
export const WEEKS = 4;
export const DAYS = WEEKS * 7;
export const STORE_KEY = "relish-rotation-v1";

export const emptyMeal = (meal) => ({ id: uid(), name: MEAL_LABEL[meal] || meal, serves: 1, items: [] });
export const newDay = (n = 1) => ({ id: uid(), name: `Day ${String.fromCharCode(64 + n)}`, meals: Object.fromEntries(MEALS.map((m) => [m, emptyMeal(m)])), done: false });
export function emptyPlan() {
  const d = newDay(1);
  return { v: 1, name: "My 4 weeks", start: null, days: [d], batch: 3, outPerWeek: 1, slots: Array.from({ length: DAYS }, () => ({ day: d.id, out: false })) };
}

/** Lay the prep days over the calendar: each week = batches of `batch` days, rotating through the prep days, with
 *  `outPerWeek` eating-out days at the end of the week. 7 = 2 x 3 + 1 by default. */
export function autoSchedule(plan) {
  const ids = plan.days.map((d) => d.id);
  const slots = [];
  let turn = 0;
  for (let w = 0; w < WEEKS; w++) {
    const cook = 7 - Math.min(7, Math.max(0, plan.outPerWeek));
    for (let i = 0; i < cook; i++) {
      if (i > 0 && i % Math.max(1, plan.batch) === 0) turn++;
      slots.push({ day: ids.length ? ids[turn % ids.length] : null, out: false });
    }
    turn++;
    for (let i = cook; i < 7; i++) slots.push({ day: null, out: true });
  }
  return { ...plan, slots };
}

export const dayById = (plan, id) => plan.days.find((d) => d.id === id) || null;
export const weekSlots = (plan, w) => plan.slots.slice(w * 7, w * 7 + 7).map((s, i) => ({ ...s, index: w * 7 + i }));

/** Every plate eaten in week w, with how many times: [{ dayId, meal, plate, times }]. Eating-out days add nothing. */
export function weekPlates(plan, w) {
  const counts = new Map();
  for (const s of weekSlots(plan, w)) if (!s.out && s.day) counts.set(s.day, (counts.get(s.day) || 0) + 1);
  const out = [];
  for (const [dayId, times] of counts) {
    const d = dayById(plan, dayId);
    if (!d) continue;
    for (const [meal, plate] of Object.entries(d.meals)) if (plate && plate.items.length) out.push({ dayId, meal, plate, times });
  }
  return out;
}
/** Items eaten in week w, flattened with multiplicity (for nutrient totals): [{ k, q, unit }] */
export const weekItems = (plan, w) => weekPlates(plan, w).flatMap(({ plate, times }) => plate.items.map((it) => ({ k: it.k, q: it.q * times, unit: it.unit })));
/** The prep batches: consecutive slots with the same day id. [{ dayId, from, to, days }] (from/to are slot indexes) */
export function batches(plan) {
  const out = [];
  plan.slots.forEach((s, i) => {
    const last = out[out.length - 1];
    if (!s.out && s.day && last && last.dayId === s.day && last.to === i - 1) { last.to = i; last.days++; }
    else if (!s.out && s.day) out.push({ dayId: s.day, from: i, to: i, days: 1 });
  });
  return out;
}

/**
 * Change one meal from week `fromWeek` on, without touching earlier weeks (copy-on-write: the day is cloned for the
 * changed weeks). change = { dayId, meal, fromWeek, edit: (plate) => plate }. Returns a new plan.
 */
export function applyChange(plan, { dayId, meal, fromWeek = 0, edit }) {
  const d = dayById(plan, dayId);
  if (!d || !d.meals[meal]) return plan;
  const affected = plan.slots.map((s, i) => (s.day === dayId && Math.floor(i / 7) >= fromWeek ? i : -1)).filter((i) => i >= 0);
  if (!affected.length) return plan;
  const earlier = plan.slots.some((s, i) => s.day === dayId && Math.floor(i / 7) < fromWeek);
  const plate = edit({ ...d.meals[meal], items: d.meals[meal].items.map((it) => ({ ...it })) });
  if (!earlier) return { ...plan, days: plan.days.map((x) => (x.id === dayId ? { ...x, meals: { ...x.meals, [meal]: plate } } : x)) };
  const clone = { ...d, id: uid(), name: `${d.name} (from week ${fromWeek + 1})`, meals: { ...d.meals, [meal]: plate } };
  return { ...plan, days: [...plan.days, clone], slots: plan.slots.map((s, i) => (affected.includes(i) ? { ...s, day: clone.id } : s)) };
}

// ---------- edits used by the rotation UI (pure: each returns a new plan) ----------
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const slotLabel = (i) => `${WEEKDAYS[i % 7]}, week ${Math.floor(i / 7) + 1}`;
export const mealsOf = (day) => [...MEALS, ...EXTRAS].filter((m) => day?.meals?.[m]);
export const hasFood = (day) => mealsOf(day).some((m) => day.meals[m].items.length > 0);

export const setMeal = (plan, dayId, meal, plate) =>
  ({ ...plan, days: plan.days.map((d) => (d.id === dayId ? { ...d, meals: { ...d.meals, [meal]: plate } } : d)) });
export const updateDay = (plan, dayId, patch) => ({ ...plan, days: plan.days.map((d) => (d.id === dayId ? { ...d, ...patch } : d)) });
export const addExtra = (plan, dayId, extra) => {
  const d = dayById(plan, dayId);
  return d && !d.meals[extra] ? setMeal(plan, dayId, extra, emptyMeal(extra)) : plan;
};
export const removeExtra = (plan, dayId, extra) => {
  if (!EXTRAS.includes(extra)) return plan;
  return { ...plan, days: plan.days.map((d) => { if (d.id !== dayId) return d; const meals = { ...d.meals }; delete meals[extra]; return { ...d, meals }; }) };
};
/** Add a prep day and lay the calendar out again so it gets its turn. */
export function addDay(plan) {
  const d = newDay(plan.days.length + 1);
  return { next: autoSchedule({ ...plan, days: [...plan.days, d] }), day: d };
}
export function removeDay(plan, dayId) {
  if (plan.days.length <= 1) return plan;
  return autoSchedule({ ...plan, days: plan.days.filter((d) => d.id !== dayId) });
}
export const setSlot = (plan, i, slot) => ({ ...plan, slots: plan.slots.map((s, j) => (j === i ? { day: slot.out ? null : slot.day, out: !!slot.out } : s)) });
export const setBatching = (plan, { batch, outPerWeek }) =>
  autoSchedule({ ...plan, batch: Math.min(7, Math.max(1, batch ?? plan.batch)), outPerWeek: Math.min(7, Math.max(0, outPerWeek ?? plan.outPerWeek)) });

/** Items to cook for a batch, every meal of its day x the days it covers: [{ k, q, unit }] */
export function batchItems(plan, b) {
  const d = dayById(plan, b.dayId);
  if (!d) return [];
  return mealsOf(d).flatMap((m) => d.meals[m].items.map((it) => ({ k: it.k, q: it.q * b.days * (d.meals[m].serves || 1), unit: it.unit })));
}
export const monthItems = (plan) => batches(plan).flatMap((b) => batchItems(plan, b));
/** How many plates a batch makes (for the shopping list's "for N plates" line). */
export const batchPlates = (plan, b) => { const d = dayById(plan, b.dayId); return d ? mealsOf(d).filter((m) => d.meals[m].items.length).length * b.days : 0; };
export const batchLabel = (b) => (b.from === b.to ? WEEKDAYS[b.from % 7] : `${WEEKDAYS[b.from % 7]}–${WEEKDAYS[b.to % 7]}`) + (Math.floor(b.from / 7) === Math.floor(b.to / 7) ? `, week ${Math.floor(b.from / 7) + 1}` : `, weeks ${Math.floor(b.from / 7) + 1}–${Math.floor(b.to / 7) + 1}`);

function cleanPlan(p) {
  return { ...p, days: p.days.map((d) => ({ ...d, meals: Object.fromEntries(Object.entries(d.meals).map(([m, v]) => [m, cleanPlate(v) || v])) })) };
}
export function loadPlan() {
  try { const p = JSON.parse(localStorage.getItem(STORE_KEY)); if (p && p.v === 1 && Array.isArray(p.days) && p.days.length && p.days.every((d) => d?.id && d.meals) && Array.isArray(p.slots) && p.slots.length) return cleanPlan(p); } catch { /* private mode */ }
  return emptyPlan();
}
export function savePlan(p) { try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch { /* full or blocked */ } }
