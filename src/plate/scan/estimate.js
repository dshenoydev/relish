// From a marked patch of a photo to grams, with a range (docs/plate-scan.md). Pure functions; no React, no model.
// A photo has no depth and no ruler. The reader gives the ruler (the plate's width in cm) and drags a circle over each
// food; the depth of each food is an assumption in dishes.js. So every amount is a range, and the reader can correct it.
import { gramsOf, food as foodOf } from "../build/lib.js";

export const PLATES = [
  { id: "side", label: "Side plate", cm: 19 },
  { id: "dinner", label: "Dinner plate", cm: 26 },
  { id: "thali", label: "Large thali", cm: 31 },
  { id: "katori", label: "A bowl (katori)", cm: 11 },
  { id: "bowl", label: "A wide bowl", cm: 17 },
];

// How far the true weight may sit from the estimate: [below, above] as fractions. docs/plate-scan.md says what each
// rests on. The spread and counted figures were set from the middle 8 in 10 of our test on weighed US cafeteria plates;
// they are not measured for home or South Asian plates.
export const SPREAD_ERR = [0.6, 0.4];    // judged from area on the plate (it guesses high more often than low)
export const PIECE_ERR = [0.35, 0.25];   // counted pieces: pieces differ in size from the table's usual one
export const HAND_ERR = [0.2, 0.2];      // the reader gave the amount
// A circle drawn round a heap holds some bare plate, and heaps thin out at the edges.
const FILL = 0.75;

export const rangeOf = (grams, [down, up]) => [round5(grams * (1 - down)), round5(grams * (1 + up))];
export const round5 = (g) => (g < 20 ? Math.max(1, Math.round(g)) : Math.round(g / 5) * 5);

/** Area in cm² of a circle of radius r (same units as plateR) on a plate that is plateCm across. */
export function areaCm2(r, plateR, plateCm) {
  if (!(r > 0) || !(plateR > 0) || !(plateCm > 0)) return 0;
  const cm = (Math.min(r, plateR) / plateR) * (plateCm / 2);
  return Math.PI * cm * cm;
}

/** Grams for a spread food covering a circle. density: grams per ml from the food table, else 0.7 (loose cooked food). */
export function spreadGrams(dish, f, r, plateR, plateCm) {
  const density = f?.ml || 0.7;
  return Math.max(1, areaCm2(r, plateR, plateCm) * FILL * (dish.depth || 2) * density);
}

/** The first estimate for one marked food. Returns { grams, count, err, by: "pieces" | "area" }. */
export function estimate(dish, f, r, plateR, plateCm) {
  if (dish.piece) return { grams: dish.piece, count: 1, err: PIECE_ERR, by: "pieces" };
  return { grams: round5(spreadGrams(dish, f, r, plateR, plateCm)), count: null, err: SPREAD_ERR, by: "area" };
}

/** A scanned item as a plate-builder item's amount: { k, q, unit }. A counted food keeps its piece when the table has one. */
export function toAmount(k, { grams, count }) {
  const f = foodOf(k);
  if (count && f) {
    const each = grams / count;
    const piece = (f.p || []).find(([, g]) => Math.abs(g - each) / each < 0.08);
    if (piece) return { k, q: count, unit: "p:" + piece[0] };
  }
  return { k, q: Math.round(grams), unit: "g" };
}

export const MACROS = [["protein", "Protein"], ["carbs", "Carbohydrate"], ["fat", "Fat"], ["fiber", "Fibre"]];

/** Low, middle and high grams of each macro over the items. A food with no value for a macro marks it incomplete. */
export function macroRange(items) {
  const out = Object.fromEntries(MACROS.map(([k]) => [k, { mid: 0, low: 0, high: 0, complete: true }]));
  for (const it of items) {
    const f = foodOf(it.k);
    if (!f) continue;
    const g = it.count || !it.unit ? it.grams : gramsOf(f, it.q, it.unit);
    for (const [k] of MACROS) {
      if (f.n[k] == null) { out[k].complete = false; continue; }
      const v = (f.n[k] * g) / 100;
      out[k].mid += v; out[k].low += v * (1 - it.err[0]); out[k].high += v * (1 + it.err[1]);
    }
  }
  return out;
}
