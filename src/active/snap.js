// The plate rotation plan as active mode's `snap` (docs/active-mode-plan.md): dated meals for the calendar feed and a
// month shopping list for agents. Lazy-loaded by store.js (it pulls in the plate builder's food table), only for a
// signed-in reader or the "Download .ics" button.
//   buildSnap() -> { shopping: [{ name, qty, unit }], meals: [{ date, meal, name }], at }
// Dates: slot i of the 28 is the plan's start date + i, or, with no start date, the coming Monday + i (today if it
// is Monday). Shopping lines are the rotation's own whole-month list (lib.shoppingList over plan.monthItems), so the
// names match what the reader sees on /plate/build.
import { loadPlan, monthItems, dayById, mealsOf, MEAL_LABEL } from "../plate/build/plan.js";
import { shoppingList, food } from "../plate/build/lib.js";

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function planStart(plan, now = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(plan?.start || ""));
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const day = now.getDay();            // 0 Sun .. 6 Sat
  const add = day === 1 ? 0 : (8 - day) % 7;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + add);
}

/** A plate's name for a calendar: its own name if the reader gave it one, else its first foods. */
function plateName(plate, meal) {
  const own = String(plate?.name || "").trim();
  if (own && own !== MEAL_LABEL[meal]) return own.slice(0, 80);
  const names = (plate?.items || []).map((it) => food(it.k)?.name).filter(Boolean);
  const uniq = [...new Set(names)].slice(0, 3);
  return (uniq.join(", ") || MEAL_LABEL[meal] || "Meal").slice(0, 80);
}

export function buildSnap(plan = loadPlan(), now = new Date()) {
  const start = planStart(plan, now);
  const meals = [];
  (plan.slots || []).forEach((s, i) => {
    if (!s || s.out || !s.day) return;
    const d = dayById(plan, s.day);
    if (!d) return;
    const date = ymd(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    for (const m of mealsOf(d)) {
      const plate = d.meals[m];
      if (plate?.items?.length) meals.push({ date, meal: m, name: plateName(plate, m) });
    }
  });
  let shopping = [];
  try {
    shopping = shoppingList(monthItems(plan), 1)
      .flatMap((g) => g.lines)
      .map((l) => ({ name: String(l.name).slice(0, 80), qty: Math.round(l.g), unit: "g" }))
      .filter((x) => x.name && x.qty > 0);
  } catch { shopping = []; }
  return { shopping: shopping.slice(0, 120), meals: meals.slice(0, 120), at: Date.now() };
}
