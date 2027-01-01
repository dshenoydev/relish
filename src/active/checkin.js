// Weekly check-in on /active (Amit's ask A093, 2026-09-23: "goal picker, two-week steps, weekly check-in, bad-week
// script"). One tap a week: good, mixed or rough. The answer stays in this browser only (it is not part of the synced
// active state in schema.js, so the server and agents never see how someone's week felt).
// ROUGH_STEPS and CARE_LINE are the article back-on-track's `skim` and `careLine`, word for word:
// scripts/active/check-active.mjs fails if they drift apart, so the script always says what the sourced article says.
import { weekKey } from "./core/schema.js";

export const KEY = "relish.active.checkin.v1";   // { "<Monday of the week, YYYY-MM-DD>": "good" | "mixed" | "rough" }
export const FEELS = ["good", "mixed", "rough"];
export const RESCUE = "back-on-track";

export const ROUGH_STEPS = [
  "Eat the next decent meal: a protein, a plant, something filling.",
  "Write one if-then card for whatever derailed you, as a 'do'.",
  "Keep a backup shelf for three plain dinners.",
];

export const CARE_LINE = "If getting back on track keeps turning into skipping meals, fasting, purging or exercising to make up for food, or eating feels out of control most weeks, call ANAD's free helpline (1-888-375-7767 (Mon–Fri, 9am–9pm Central), weekdays) or see your doctor. In crisis, call or text 988 (US) or Tele-MANAS 14416 (India).";

function readAll() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

export function feelFor(ms = Date.now()) {
  const v = readAll()[weekKey(ms)];
  return FEELS.includes(v) ? v : null;
}

// Keeps the last 12 weeks only; null clears this week's answer.
export function setFeel(feel, ms = Date.now()) {
  const all = readAll();
  const wk = weekKey(ms);
  if (feel == null) delete all[wk];
  else if (FEELS.includes(feel)) all[wk] = feel;
  else return false;
  const kept = Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, 12));
  try { localStorage.setItem(KEY, JSON.stringify(kept)); return true; } catch { return false; }
}
