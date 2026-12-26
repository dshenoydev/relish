// One extra thing on screen at a time. Anything that appears by itself on top of a page (the first-visit path, the
// landing note, the guide, the tour, the "which look?" card, a seasonal card) asks for a turn here and shows only while
// it holds it. Rules:
//   - one holder at a time; when it lets go, the next in RANK order gets the turn after a pause (GAP)
//   - at most PER_PAGE things take a turn on one page; the rest wait for the next page
//   - the first-visit path ("welcome") holds the turn from the first moment on "/", before anything else can ask
// Things a reader opens on purpose (a menu, a glossary card, "Show the tour again") do not need a turn.
// Contract for other features: docs/first-visit-path.md.
import { useEffect, useSyncExternalStore } from "react";
import { wantStart } from "../start/want.js";

export const RANK = { welcome: 0, arrival: 1, guide: 2, tour: 3, ask: 4, festive: 5 };
const GAP = 1400, FIRST = 900, PER_PAGE = 2;
const here = () => (typeof window === "undefined" ? "" : window.location.pathname);

let holder = typeof window !== "undefined" && here() === "/" && wantStart() ? "welcome" : null;
let timer = 0, page = here(), given = 0, started = false;
const want = new Set(), subs = new Set();
const tell = () => { subs.forEach((f) => f()); if (typeof document !== "undefined") document.documentElement.dataset.turn = holder || ""; };
const rank = (n) => RANK[n] ?? 9;

function grant() {
  timer = 0;
  if (holder || !want.size) return;
  if (page !== here()) { page = here(); given = 0; }
  if (given >= PER_PAGE) return;                       // wait for the next page (nudge)
  holder = [...want].sort((a, b) => rank(a) - rank(b))[0];
  want.delete(holder); given += 1; started = true;
  tell();
}
const soon = (ms) => { if (!timer && typeof window !== "undefined") timer = setTimeout(grant, ms); };

/** Ask for a turn. Returns true when `name` already holds it. */
export function ask(name) {
  if (holder === name) return true;
  want.add(name);
  if (!holder) soon(started ? GAP : FIRST);
  return false;
}
/** For code that polls (the tour): true once `name` holds the turn. Until then it waits in line like ask(). */
export function take(name) {
  if (holder === name) return true;
  // not yet: stay in line, so RANK decides who is next (the caller must call done() if it gives up)
  if (holder || timer || [...want].some((w) => rank(w) < rank(name))) { want.add(name); if (!holder) soon(started ? GAP : FIRST); return false; }
  if (page !== here()) { page = here(); given = 0; }
  if (given >= PER_PAGE) { want.add(name); return false; }
  holder = name; want.delete(name); given += 1; started = true; tell();
  return true;
}
/** Give the turn back (or stop waiting). */
export function done(name) {
  want.delete(name);
  if (holder !== name) return;
  holder = null; tell();
  if (want.size) soon(GAP);
}
/** The path was started again by hand (/?start=1, "Change my answer"). */
export function hold(name) { want.delete(name); holder = name; started = true; tell(); }
export const holderNow = () => holder;
/** Call on navigation: a new page may show its own things. */
export function nudge() { if (!holder && want.size) soon(GAP); }

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const onTurn = subscribe;
/** true while `name` holds the turn. Pass wants=false to stop asking. */
export function useTurn(name, wants = true) {
  const mine = useSyncExternalStore(subscribe, () => holder === name, () => false);
  useEffect(() => {
    if (!wants) { done(name); return undefined; }
    ask(name);
    return () => done(name);
  }, [name, wants]);
  return mine && wants;
}

/** true while no one holds the turn. For a corner card that must not cover the path or a note but never takes the turn itself. */
export function useFree() {
  return useSyncExternalStore(subscribe, () => holder === null, () => true);
}
