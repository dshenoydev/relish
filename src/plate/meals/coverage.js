// Month rationale, computed from the month itself (never written by hand):
//  - coverage(): for each nutrient, how many plates this month are RICH in it (20% or more of the FDA Daily Value on one plate:
//    the label rule's "high in") and how many are "a good source" (10-19%). These are counts of plates, not intake totals and
//    not targets. A nutrient the food table has no value for is "not known", never 0.
//  - prepGroups(): which dishes in a week can be cooked in one go: oven dishes together, pressure-cooker dishes together,
//    and dishes that share a base (the same rice or the same dal) cooked once.
import { dishById } from "./dishes.js";
import { DV } from "./rules.js";
import { itemsOf } from "./rules.js";
import { totals } from "../build/lib.js";

export const COVER_KEYS = ["protein", "fiber", "iron", "calcium", "magnesium", "zinc", "potassium", "folate", "vitaminC", "vitaminA", "vitaminB12", "vitaminD"];
const cache = new Map();
const per = (id) => { if (!cache.has(id)) cache.set(id, totals(itemsOf(dishById[id]))); return cache.get(id); };

/** Plates eaten this month = every filled slot except drinks and snacks (those are small by design). */
const plateCells = (month) => month.days.flatMap((d, i) => ["b", "l", "d"].map((s) => (d.meals[s]?.dish ? { i, s, dish: d.meals[s].dish } : null)).filter(Boolean));

export function coverage(month) {
  const cells = plateCells(month), days = month.days.length;
  const out = {};
  for (const k of COVER_KEYS) {
    let high = 0, good = 0, unknown = 0;
    const best = new Map();
    for (const c of cells) {
      const t = per(c.dish);
      if (t.known[k] === false) { unknown++; continue; }
      const share = (t[k] || 0) / DV[k].v;
      if (share >= 0.2) { high++; best.set(c.dish, (best.get(c.dish) || 0) + 1); } else if (share >= 0.1) good++;
    }
    const perThree = days / 3;                       // one rich plate every third day
    const level = high >= perThree ? "steady" : high >= days / 10 ? "some" : "thin";
    out[k] = { high, good, unknown, plates: cells.length, level, top: [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => id) };
  }
  return out;
}

const SHARED = { rice: "rice", lentils: "dal", mung: "mung dal", chickpeas: "chickpeas", "kidney-beans": "kidney beans", "black-beans": "black beans", "sweet-potato": "sweet potato", potato: "potatoes", quinoa: "quinoa", "brown-rice": "brown rice" };

/** One entry per week: { week, oven:[dish ids], pot:[ids], shared:[{ food, name, dishes:[ids] }] } , only groups worth saying. */
export function prepGroups(month) {
  const weeks = [];
  for (let w = 0; w * 7 < month.days.length; w++) {
    const ids = new Set();
    month.days.slice(w * 7, w * 7 + 7).forEach((d) => { for (const s of ["b", "l", "d"]) { const c = d.meals[s]; if (c?.dish && c.cook !== "leftover") ids.add(c.dish); } });
    const ds = [...ids].map((id) => dishById[id]);
    const oven = ds.filter((d) => d.gear === "oven").map((d) => d.id);
    const pot = ds.filter((d) => d.gear === "ip").map((d) => d.id);
    const shared = [];
    for (const [k, name] of Object.entries(SHARED)) {
      const withK = ds.filter((d) => d.ing.some(([x]) => x === k));
      if (withK.length >= 2) shared.push({ food: k, name, dishes: withK.map((d) => d.id) });
    }
    weeks.push({ week: w + 1, oven: oven.length >= 2 ? oven : [], pot: pot.length >= 2 ? pot : [], shared: shared.slice(0, 3) });
  }
  return weeks;
}

/** One line about prep for the whole month, for the card header. */
export function prepLine(month) {
  const g = prepGroups(month);
  const oven = g.filter((x) => x.oven.length).length, pot = g.filter((x) => x.pot.length).length, shared = g.filter((x) => x.shared.length).length;
  const bits = [];
  if (pot) bits.push(`${pot} week${pot === 1 ? "" : "s"} with 2 or more pressure-cooker dishes you can cook back to back`);
  if (oven) bits.push(`${oven} week${oven === 1 ? "" : "s"} with 2 or more oven dishes that bake in one go`);
  if (shared) bits.push(`${shared} week${shared === 1 ? "" : "s"} where a rice, dal or bean base is cooked once and used twice`);
  return bits.length ? bits.join("; ") + "." : "Each week's dishes are mostly different, so cook them one by one.";
}
