// Nourishment points: a small total in the top bar that grows as you learn (Amit, 25 Dec 2026). Part of the insights
// system: the same corner of the top bar, the same device-only storage, the same "learning, never eating" line.
// Rules (master's brief, 26 Dec): each item earns once, for reaching the end (not for opening); the total only goes up
// (there is no remove, no reset, no decay); no streaks, timers, nagging or ranking; never tied to what anyone eats,
// weighs, burns or skips; sensitive pages earn nothing; hidden with its own switch; nothing leaves this device.
// Amounts live in nourish-amounts.json. Callers: src/read/ReadControl.jsx (articles), src/nutrients (write-ups),
// src/insights/Basket.jsx (quick check), src/play/kit/prizes.js (a finished arcade round).
import AMOUNTS from "./nourish-amounts.json";

export const KEY = "relish.nourish.v1";            // { "<item id>": { n: points, at: "YYYY-MM-DD", why: "kind" } }
export const HIDE = "relish.nourish.hidden";       // "1" when the reader hid the points
export const EVENT = "relish-nourish";             // detail: { id, n, kind, title, total } on a new earn
export { AMOUNTS };

export function ledger() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
}
export const total = (l = ledger()) => Object.values(l).reduce((s, x) => s + (Number(x?.n) || 0), 0);

/** Earn points for one item, once. kind: article | nutrient | check | arcade. Returns the points earned (0 if already).
 *  points (optional): a scaled amount for this one item, clamped to 1..the kind's amount; the kind's amount is the ceiling. */
export function earn(kind, ref, title = "", points) {
  const ceiling = Number(AMOUNTS[kind]) || 0;
  const n = points == null ? ceiling : Math.min(ceiling, Math.max(1, Math.round(Number(points)) || 1));
  if (!n || !ref || typeof window === "undefined") return 0;
  const id = `${kind}:${ref}`;
  const l = ledger();
  if (l[id]) return 0;
  l[id] = { n, at: new Date().toISOString().slice(0, 10), why: kind };
  try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { return 0; /* private window: nothing to show */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { id, n, kind, title, total: total(l) } }));
  return n;
}

export const isHidden = () => { try { return localStorage.getItem(HIDE) === "1"; } catch { return false; } };
export function setHidden(on) {
  try { if (on) localStorage.setItem(HIDE, "1"); else localStorage.removeItem(HIDE); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVENT));
}

/** The one line the guide says when something is earned. Plain, no exclamation on purpose. */
export const WHY = {
  article: "for reading this article to the end",
  nutrient: "for reading this nutrient write-up to the end",
  check: "for finishing a quick check",
  arcade: "for finishing a round",
  step: "for reading one more step of the guide",
};
