// Active mode state: the one contract the browser store, the Pages Functions and the MCP tools share
// (docs/active-mode-plan.md). Pure ESM, no imports, safe to bundle into a Function.
// validateState() returns a CLEAN copy (unknown fields dropped, values clipped) or throws Error("bad_state: <why>").

export const STORE_KEY = "relish-active-v1";

export const BANDS = ["hs", "college", "young", "adult"];
export const BAND_LABEL = { hs: "High school", college: "College (dorm)", young: "Young adult", adult: "Adult" };
export const KITCHENS = ["none", "micro", "shared", "full"]; // rank order: what you can cook with
export const KITCHEN_RANK = { none: 0, micro: 1, shared: 2, full: 3 };
export const EQUIPMENT = ["microwave", "kettle", "mini-fridge", "fridge", "stove", "oven", "rice-cooker", "air-fryer", "blender", "toaster", "pan", "knife", "bike", "mat", "weights", "ball"];
export const MINUTES = [5, 15, 30, 60];
export const BUDGETS = ["tight", "some", "ok"];
export const MOVES = ["walk", "dance", "stretch", "yoga", "sport", "gym", "bike", "swim", "run", "climb", "strength"];
export const MOBILITY = ["full", "limited", "seated"];
export const FOCUS = ["move", "cook", "setup", "sleep", "kind"];
export const KINDS = FOCUS;
export const LOG_MAX = 400;
export const SNAP_MAX = 120;

const clip = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const oneOf = (v, list, dflt) => (list.includes(v) ? v : dflt);
const subset = (v, list, max = list.length) => [...new Set((Array.isArray(v) ? v : []).filter((x) => list.includes(x)))].slice(0, max);
const int = (v, lo, hi, dflt) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt; };
const isoDate = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;

export function defaultPrefs() {
  return { band: "young", kitchen: "full", equipment: [], minutes: 15, budget: "some", likes: [], avoid: [], mobility: "full", focus: ["move", "cook"], edSafe: false, updated: 0 };
}

export function defaultState() {
  return { v: 1, prefs: null, mode: { on: false, until: null, started: 0 }, goal: { perWeek: 4 }, batch: null, log: [], snap: null, ver: 0 };
}

export function validatePrefs(p) {
  if (!p || typeof p !== "object") throw new Error("bad_state: prefs");
  const d = defaultPrefs();
  return {
    band: oneOf(p.band, BANDS, d.band),
    kitchen: oneOf(p.kitchen, KITCHENS, d.kitchen),
    equipment: subset(p.equipment, EQUIPMENT),
    minutes: MINUTES.includes(Number(p.minutes)) ? Number(p.minutes) : d.minutes,
    budget: oneOf(p.budget, BUDGETS, d.budget),
    likes: subset(p.likes, MOVES),
    avoid: subset(p.avoid, MOVES),
    mobility: oneOf(p.mobility, MOBILITY, d.mobility),
    focus: subset(p.focus, FOCUS).length ? subset(p.focus, FOCUS) : d.focus,
    edSafe: p.edSafe === true,
    updated: int(p.updated, 0, 9e15, 0),
  };
}

function validateEntry(e) {
  if (!e || typeof e !== "object") return null;
  const id = clip(e.id, 40), m = clip(e.m, 48);
  if (!id || !ID_RE.test(m)) return null;
  const kind = e.kind === "skip" ? "skip" : e.kind === "done" ? "done" : null;
  if (!kind) return null;
  const by = e.by === "me" ? "me" : /^agent:/.test(String(e.by || "")) ? "agent:" + clip(String(e.by).slice(6), 40) : "me";
  return { id, m, at: int(e.at, 0, 9e15, 0), by, kind };
}

export function validateState(s) {
  if (!s || typeof s !== "object" || s.v !== 1) throw new Error("bad_state: version");
  const out = defaultState();
  out.prefs = s.prefs ? validatePrefs(s.prefs) : null;
  const m = s.mode || {};
  out.mode = { on: m.on === true, until: isoDate(m.until), started: int(m.started, 0, 9e15, 0) };
  out.goal = { perWeek: int(s.goal?.perWeek, 2, 10, 4) };
  if (s.batch && typeof s.batch === "object") {
    const missions = [...new Set((Array.isArray(s.batch.missions) ? s.batch.missions : []).map((x) => clip(x, 48)).filter((x) => ID_RE.test(x)))].slice(0, 8);
    out.batch = missions.length ? { id: clip(s.batch.id, 40) || "b", made: int(s.batch.made, 0, 9e15, 0), missions } : null;
  }
  const seen = new Set();
  out.log = (Array.isArray(s.log) ? s.log : []).map(validateEntry).filter((e) => e && !seen.has(e.id) && seen.add(e.id))
    .sort((a, b) => a.at - b.at).slice(-LOG_MAX);
  if (s.snap && typeof s.snap === "object") {
    out.snap = {
      shopping: (Array.isArray(s.snap.shopping) ? s.snap.shopping : []).slice(0, SNAP_MAX)
        .map((x) => ({ name: clip(x?.name, 80), qty: Number.isFinite(Number(x?.qty)) ? Math.round(Number(x.qty) * 100) / 100 : null, unit: clip(x?.unit, 12) }))
        .filter((x) => x.name),
      meals: (Array.isArray(s.snap.meals) ? s.snap.meals : []).slice(0, SNAP_MAX)
        .map((x) => ({ date: isoDate(x?.date), meal: clip(x?.meal, 16), name: clip(x?.name, 80) }))
        .filter((x) => x.name),
      at: int(s.snap.at, 0, 9e15, 0),
    };
  }
  out.ver = int(s.ver, 0, 9e15, 0);
  return out;
}

/** Monday 00:00 of the week containing `ms`, as YYYY-MM-DD in local time (browser) or UTC (server, utc=true). */
export function weekKey(ms = Date.now(), utc = false) {
  const d = new Date(ms);
  const day = (utc ? d.getUTCDay() : d.getDay()) || 7;
  const mon = new Date(utc ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day + 1) : new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + 1));
  const y = utc ? mon.getUTCFullYear() : mon.getFullYear(), mo = (utc ? mon.getUTCMonth() : mon.getMonth()) + 1, da = utc ? mon.getUTCDate() : mon.getDate();
  return `${y}-${String(mo).padStart(2, "0")}-${String(da).padStart(2, "0")}`;
}

/** Points and this week's meter. Never anything that decays. */
export function tally(state, now = Date.now(), utc = false) {
  const wk = weekKey(now, utc);
  const done = (state?.log || []).filter((e) => e.kind === "done");
  const week = done.filter((e) => weekKey(e.at, utc) === wk).length;
  const perWeek = state?.goal?.perWeek || 4;
  return { points: done.length, week, perWeek, enough: week >= perWeek };
}

/** Is active mode on right now? (until is the last day it is on, inclusive) */
export function modeOn(state, today = new Date().toISOString().slice(0, 10)) {
  const m = state?.mode;
  return !!(m?.on && (!m.until || m.until >= today));
}

/** Merge two states for the 409 path: union of log entries by id; everything else from the newer prefs/mode. */
export function mergeStates(local, remote) {
  const a = validateState(local), b = validateState(remote);
  const out = { ...b };
  const byId = new Map([...b.log, ...a.log].map((e) => [e.id, e]));
  out.log = [...byId.values()].sort((x, y) => x.at - y.at).slice(-LOG_MAX);
  if ((a.prefs?.updated || 0) > (b.prefs?.updated || 0)) out.prefs = a.prefs;
  if ((a.mode.started || 0) > (b.mode.started || 0)) out.mode = a.mode;
  if ((a.batch?.made || 0) > (b.batch?.made || 0)) out.batch = a.batch;
  if ((a.snap?.at || 0) > (b.snap?.at || 0)) out.snap = a.snap;
  out.goal = a.goal.perWeek !== b.goal.perWeek && (a.prefs?.updated || 0) > (b.prefs?.updated || 0) ? a.goal : b.goal;
  out.ver = b.ver;
  return out;
}
