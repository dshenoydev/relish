// Portion answers and the care rules that bound them. Pure functions, no React, so scripts/plate/test-portion.mjs can run them.
// A portion is a multiple of the reference plate: 1 is the Healthy Eating Plate drawing's proportions (its sections and
// their shares, see ZONE_TARGET in lib.js), 0.75 is the lowest it will go, 1.5 the highest the slider offers.
// The answers are kept on this device only (localStorage key below). src/account/sync.js does not list this key, so
// nothing here is sent to the account or to our server.
//
// Care rules, in plain words:
//  - Under 18: portions are never cut. A growing body needs its food, so the floor is the reference plate (1).
//  - A health flag (pregnancy or breastfeeding, diabetes or a blood-sugar medicine, kidney disease, a past or present
//    eating disorder, a medicine that changes appetite or weight, or another condition a doctor manages): no cut, floor 1,
//    and the page says to ask the clinician who looks after the person what amount fits them.
//  - Any adult with no flag: the lowest portion is 0.75 of the reference plate. That is the lose-fat floor. It stops a
//    cut from going deeper than that, whatever the slider is moved to.
//  - "Eat a little less" is only offered where the rules above allow a cut. It starts at 0.9, never below the floor.
//  - "Eat a little more, to build muscle" (ask B073, bulk or cut) is not offered with any health flag, nor to anyone under 18. It starts at 1.15,
//    or 1.35 with hard exercise, never above 1.5.
// The starting values (1.25 for hard exercise, 0.9 for eat-less, 1.15 and 1.35 for eat-more) are our own starting points, not published amounts. The
// slider overrides them, and the page says so.

export const PORTION_KEY = "relish-portion-v1";
export const SCALE_MIN = 0.75;     // the lose-fat floor for an adult with no health flag
export const SCALE_MAX = 1.5;
export const SCALE_STEP = 0.05;
// Changelog 1 Jan 2027: "Eat a little more, to build muscle" is not offered to anyone who says they are under 18.
// To offer it again, set this to true (one line). The clinician note shows instead.
export const OFFER_MORE_UNDER_18 = false;

export const AGE = { child: "Under 18", adult: "18 to 64", older: "65 or over" };
export const ACTIVITY = { low: "Mostly sitting", mid: "Some walking or exercise most days", high: "Hard exercise or physical work most days" };
export const GOAL = { keep: "Keep my weight as it is", ease: "Eat a little less, to lose fat", more: "Eat a little more, to build muscle" };
export const FLAGS = {
  pregnant: "Pregnant or breastfeeding",
  diabetes: "Diabetes, or a medicine for blood sugar",
  kidney: "Kidney disease",
  eating: "A past or present eating disorder",
  appetite: "A medicine that changes appetite or weight",
  other: "Another condition a doctor manages",
};

export const DEFAULT_ANSWERS = { age: "adult", activity: "mid", goal: "keep", flags: [] };
// Not answered yet, or "not sure": we do not know the person's age or flags, so the plate stays at the reference (1) with no cut.
export const UNSURE = { ...DEFAULT_ANSWERS, unsure: true };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v) => +(Math.round(v / SCALE_STEP) * SCALE_STEP).toFixed(2);

/** The care rules for a set of answers: the lowest and highest portion allowed, whether a cut is offered, and the notes to show. */
export function boundsFor(answers) {
  const notes = [];
  if (!answers || answers.unsure) {
    notes.push("Answer the questions below to set a portion. Until then the plate stays at the reference and offers no cut.");
    return { min: 1, max: SCALE_MAX, cut: false, notes };
  }
  const a = { ...DEFAULT_ANSWERS, ...answers, flags: Array.isArray(answers.flags) ? answers.flags.filter((f) => FLAGS[f]) : [] };
  let min = SCALE_MIN, cut = true;
  if (a.age === "child") {
    min = 1; cut = false;
    notes.push("Under 18: portions are not cut. A growing body needs its food. Talk to a doctor you trust before changing how much you eat.");
  }
  if (a.flags.length) {
    min = 1; cut = false;
    notes.push("Because of a health flag, this page does not set a smaller portion. Ask the clinician who looks after you what amount fits.");
    if (a.flags.includes("eating")) notes.push("If food rules feel hard to follow, talk to a doctor you trust. This page is not the place for a plan.");
  }
  if (!cut && a.goal === "ease") notes.push("\"Eat a little less\" is not offered with these answers.");
  // "Eat a little more" is not offered with any health flag: the flag means the clinician decides the amount (a bigger
  // plate means more protein and more grains, which matters with kidney disease, diabetes medicine or pregnancy).
  // Under 18 is treated the same way (decision 1 Jan 2027, reversible: set OFFER_MORE_UNDER_18 = true to offer it again).
  const more = a.flags.length === 0 && (a.age !== "child" || OFFER_MORE_UNDER_18);
  if (!more && a.goal === "more") notes.push("\"Eat a little more\" is not offered with these answers. Ask the clinician who looks after you.");
  if (more && a.goal === "more") notes.push("A starting point for weeks you train. If food or your body starts to take over your days, see a doctor you trust.");
  if (cut && a.goal === "ease") notes.push("A slip is not a failure: one bigger plate is one plate, and the next one can be the usual size. If weight is a worry, see a doctor you trust.");
  return { min, max: SCALE_MAX, cut, more, notes };
}

/** The portion these answers start at, inside their bounds. Unsourced starting points (see the header). */
export function startFor(answers = DEFAULT_ANSWERS) {
  const a = { ...DEFAULT_ANSWERS, ...answers };
  const b = boundsFor(a);
  let s = 1;
  if (a.activity === "high") s = 1.25;
  if (a.goal === "ease" && b.cut) s = 0.9;
  if (a.goal === "more" && b.more) s = a.activity === "high" ? 1.35 : 1.15;
  return round(clamp(s, b.min, b.max));
}

/** Keep a slider value inside the care rules. */
export function clampScale(scale, answers) {
  const b = boundsFor(answers);
  const v = Number.isFinite(+scale) ? +scale : 1;
  return round(clamp(v, b.min, b.max));
}

/** Storage shape: { v: 1, answers, scale, at } or null. Only plain values, so export and delete are exact. */
export function cleanStored(raw) {
  if (!raw || typeof raw !== "object" || raw.v !== 1) return null;
  const answers = { ...DEFAULT_ANSWERS, ...(raw.answers || {}) };
  if (!AGE[answers.age]) answers.age = DEFAULT_ANSWERS.age;
  if (!ACTIVITY[answers.activity]) answers.activity = DEFAULT_ANSWERS.activity;
  if (!GOAL[answers.goal]) answers.goal = DEFAULT_ANSWERS.goal;
  answers.flags = Array.isArray(answers.flags) ? answers.flags.filter((f) => FLAGS[f]) : [];
  answers.unsure = !!raw.answers?.unsure;
  return { v: 1, answers, scale: clampScale(raw.scale, answers), at: Number(raw.at) || 0 };
}

export function loadPortion() {
  try { return cleanStored(JSON.parse(localStorage.getItem(PORTION_KEY))); } catch { return null; }
}
export function savePortion(answers, scale) {
  const rec = cleanStored({ v: 1, answers, scale, at: Date.now() });
  try { localStorage.setItem(PORTION_KEY, JSON.stringify(rec)); } catch { /* full or blocked */ }
  return rec;
}
export function deletePortion() {
  try { localStorage.removeItem(PORTION_KEY); } catch { /* blocked */ }
}
/** The file the reader downloads: exactly what is stored, nothing else. */
export function exportPortion() {
  const rec = loadPortion();
  return JSON.stringify(rec ? { relish: "portion answers", ...rec } : { relish: "portion answers", none: true }, null, 2);
}
