// Cook-along logic (Amit, 2026-12-22, C155 "Cook this with me"). Pure functions, no React, so
// scripts/articles/test-cookalong.mjs can run them on the real recipes.json.
//   stepTimes(text)   -> every time a step's own words name ("ten minutes", "5 to 7 min", "about an hour"), in minutes
//   timerFor(text)    -> the first of those (a range gives its lower number), or null: no time named, no timer
//   stepTimers(text)  -> one timer per time the step names (stepTimes), in order, as minutes; the same minutes twice give one
//   cookScreens(r)    -> the screens of the cook-along: "Get these out", one per step, and "Storing it" when the recipe has
//                        a storage line. Every word comes from the recipe's JSON; nothing is reworded or dropped.
import { ALLERGEN_LABEL } from "./match.js";

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const WORD = new Map(ONES.map((w, i) => [w, i]));

const WORDS = `(?:(?:${Object.keys(TENS).join("|")})(?:[- ](?:${ONES.slice(1, 10).join("|")}))?|${ONES.join("|")})`;
// "half an hour" first, then a digit, a number word, or "a"/"an" ("an hour", "a minute")
const NUM = `(?:half an|\\d+(?:\\.\\d+)?|${WORDS}|an?)`;
const UNIT = "(minutes?|mins?|min|hours?|hrs?)";
// a number, an optional range ("15 to 18", "5-7", "one or two"), then a time unit right after it
const TIME = new RegExp(`(?<![\\w-])(${NUM})(?:\\s*(?:to|or|-|\\u2013)\\s*(${NUM}))?\\s+${UNIT}(?![\\w])`, "gi");
// "refrigerate within an hour" is a deadline, not something to time
const DEADLINE = /\bwithin\s*$/i;

/** A number word, digit string, "a"/"an" or "half an" as a number, or NaN. */
export function numberOf(s) {
  const t = String(s).toLowerCase().trim();
  if (t === "half an") return 0.5;
  if (t === "a" || t === "an") return 1;
  if (/^\d/.test(t)) return Number(t);
  if (WORD.has(t)) return WORD.get(t);
  const [tens, ones] = t.split(/[- ]/);
  if (tens in TENS) return TENS[tens] + (ones ? WORD.get(ones) ?? NaN : 0);
  return NaN;
}

/** Every time the step text names, in order, as { minutes, text } (minutes from the lower number of a range). */
export function stepTimes(text) {
  const s = String(text || "");
  const out = [];
  for (const m of s.matchAll(TIME)) {
    if (DEADLINE.test(s.slice(0, m.index))) continue;
    const a = numberOf(m[1]);
    const b = m[2] ? numberOf(m[2]) : NaN;
    if (!Number.isFinite(a)) continue;
    const low = Number.isFinite(b) ? Math.min(a, b) : a;
    const hours = /^h/i.test(m[3]);
    if (!hours && low < 1) continue;
    const minutes = Math.round(hours ? low * 60 : low);
    if (minutes >= 1) out.push({ minutes, text: m[0] });
  }
  return out;
}

/** The timer a step offers: minutes from the first time it names, or null when it names none. */
export function timerFor(text) {
  const t = stepTimes(text)[0];
  return t ? t.minutes : null;
}

/** The timers a step offers: minutes for each time it names, in order, without repeats ([] when it names none). */
export function stepTimers(text) {
  return [...new Set(stepTimes(text).map((t) => t.minutes))];
}

/** "10-minute", "1-hour", "90-minute": the words on the timer button. */
export function timerLabel(minutes) {
  if (minutes >= 60 && minutes % 60 === 0) return `${minutes / 60}-hour`;
  return `${minutes}-minute`;
}

/** mm:ss, or h:mm:ss past an hour. */
export function clock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const two = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(r)}` : `${m}:${two(r)}`;
}

/** One ingredient's amount as the recipe card shows it: "30 g", the JSON's own amount words, or nothing. */
export const amountOf = ([, g, amt]) => (g ? `${g} g` : amt ? String(amt) : "");

/** The allergen names as the recipe card lists them (same label map), in the JSON's order. */
export const allergenNames = (r) => (Array.isArray(r.contains) ? r.contains.map((c) => ALLERGEN_LABEL[c] || c) : null);

/** The cook-along screens for a recipe, or [] when it has no steps (then the button is not shown). */
export function cookScreens(r) {
  const steps = (Array.isArray(r?.steps) ? r.steps : []).filter((s) => typeof s === "string" && s.trim());
  if (!steps.length) return [];
  const screens = [{
    kind: "ready",
    ing: (r.ing || []).map((row) => ({ name: row[0], amount: amountOf(row) })),
    contains: allergenNames(r),
    check: Array.isArray(r.check) ? r.check : [],
  }];
  // minutes: the first timer (or null); timers: one per time the step names, each its own button
  steps.forEach((text, i) => screens.push({ kind: "step", n: i + 1, of: steps.length, text, minutes: timerFor(text), timers: stepTimers(text) }));
  if (typeof r.keeps === "string" && r.keeps.trim()) screens.push({ kind: "keep", text: r.keeps });
  return screens;
}
