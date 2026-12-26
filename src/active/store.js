// Active mode browser store (docs/active-mode-plan.md). localStorage "relish-active-v1", always validated with
// schema.validateState. Signed out (or accounts off): everything stays on this device. Signed in (VITE_ACCOUNTS on,
// a signed-in marker on this device, and a Firebase user): the server (Cloudflare D1 via /api/active/*) holds the
// state; this store loads it on start, PUTs after changes (debounced 2 s, baseVer; 409 -> mergeStates, retry once),
// and polls GET /api/active/state?ver=N every 20 s while the tab is visible and the /active page is open or active
// mode is on, which is how an agent's changes show up live. It also pushes `snap` (the plate rotation plan as dates +
// a shopping list) for the calendar feed and agents. This key is NOT in src/account/sync.js SPECS on purpose.
//
// Keep this module out of the main and article bundles: TopBar's ActiveSwitch and the article nudge read
// localStorage directly and import this file lazily.
import { useSyncExternalStore } from "react";
import { STORE_KEY, defaultPrefs, defaultState, validateState, validatePrefs, mergeStates, tally, modeOn } from "./core/schema.js";
import { match } from "./core/match.js";
import MISSIONS_JSON from "./missions.json";
import { ACCOUNTS_ON, MARK, lsGet } from "../account/config.js";

export const MISSIONS = Array.isArray(MISSIONS_JSON) ? MISSIONS_JSON : MISSIONS_JSON.missions || [];
export const MISSION = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
export const BATCH_SIZE = 6;
export const CHANGE_EVENT = "relish-active-change";   // window event for light listeners (ActiveSwitch, nudge)
const PUSH_MS = 2000, POLL_MS = 20000;

// ---------- dates (local time) ----------
const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());
/** Sunday of this week (the plan's weeks run Monday to Sunday). */
export function endOfWeek(d = new Date()) {
  const day = d.getDay() || 7;
  return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 - day));
}
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---------- local state ----------
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? validateState(JSON.parse(raw)) : defaultState();
  } catch { return defaultState(); }
}
let state = load();
const subs = new Set();
const emit = () => {
  subs.forEach((f) => f());
  try { window.dispatchEvent(new CustomEvent(CHANGE_EVENT)); } catch { /* no window */ }
};
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode or full */ } }

export const getState = () => state;
export function subscribe(f) { subs.add(f); return () => subs.delete(f); }
export function useActive() { return useSyncExternalStore(subscribe, getState, getState); }
export const isOn = (s = state) => modeOn(s, today());
export const counts = (s = state) => tally(s);

/** Replace the state (validated), save it, tell listeners, and queue a push when signed in. */
function commit(next, { push = true } = {}) {
  try { state = validateState({ ...next, v: 1 }); } catch { return state; }
  save();
  if (push) { dirty++; schedulePush(); }
  emit();
  return state;
}

// another tab changed it
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORE_KEY) return;
    const next = load();
    if (JSON.stringify(next) !== JSON.stringify(state)) { state = next; emit(); }
  });
}

// ---------- actions ----------
/** Save preferences (merged over what is there). Does not switch active mode on. */
export function setPrefs(patch) {
  const prefs = validatePrefs({ ...(state.prefs || defaultPrefs()), ...patch, updated: Date.now() });
  return commit({ ...state, prefs });
}

/** "Here's what I heard" confirmed: save prefs and the weekly enough, switch on, deal a fresh batch. */
export function confirmPrefs(prefs, { until = "week", perWeek } = {}) {
  const p = validatePrefs({ ...prefs, updated: Date.now() });
  const goal = perWeek ? { perWeek } : state.goal;
  commit({ ...state, prefs: p, goal }, { push: false });
  newBatch(Date.now(), { push: false });
  return setMode(true, until);
}

const untilDate = (until) => (until === "today" ? today() : until === "week" ? endOfWeek() : /^\d{4}-\d{2}-\d{2}$/.test(String(until || "")) ? until : null);

/** on/off. until: "today" | "week" | "YYYY-MM-DD" | null (no end). `started` moves on every change so the newer
 *  choice wins a merge (schema.mergeStates compares it). */
export function setMode(on, until = "week") {
  if (on && !state.prefs) return state;
  const mode = on ? { on: true, until: untilDate(until), started: Date.now() } : { on: false, until: null, started: Date.now() };
  const next = { ...state, mode };
  if (on && !state.batch && state.prefs) next.batch = makeBatch(Date.now(), state.prefs, []);
  return commit(next);
}

/** The weekly "enough" (2..10). The prefs timestamp moves too, so the merge keeps this choice. */
export function setGoal(perWeek) {
  const next = { ...state, goal: { perWeek } };
  if (state.prefs) next.prefs = { ...state.prefs, updated: Date.now() };
  return commit(next);
}

function makeBatch(seed, prefs, exclude) {
  const ids = match(prefs || defaultPrefs(), MISSIONS, { n: BATCH_SIZE, seed, exclude, hour: new Date().getHours() });
  return ids.length ? { id: "b" + rid(), made: Date.now(), missions: ids } : null;
}
export function newBatch(seed = Date.now(), { push = true } = {}) {
  const batch = makeBatch(seed, state.prefs, state.batch?.missions || []);
  return commit({ ...state, batch }, { push });
}

function logEntry(m, kind) {
  if (!MISSION[m]) return state;
  return commit({ ...state, log: [...state.log, { id: rid(), m, at: Date.now(), by: "me", kind }] });
}
export const done = (missionId) => logEntry(missionId, "done");
export const skip = (missionId) => logEntry(missionId, "skip");
export function undo(entryId) {
  if (!state.log.some((e) => e.id === entryId)) return state;
  return commit({ ...state, log: state.log.filter((e) => e.id !== entryId) });
}

/** The newest log entry for a mission since this batch was dealt (done or skip), or null. */
export function entryFor(missionId, s = state) {
  const since = s.batch?.made || 0;
  for (let i = s.log.length - 1; i >= 0; i--) { const e = s.log[i]; if (e.m === missionId && e.at >= since) return e; }
  return null;
}

/** Replace everything with the snap (used by the snap pusher). */
function setSnap(snap) { return commit({ ...state, snap }); }

// ---------- sync (signed in only) ----------
const syncSubs = new Set();
let sync = { mode: "local", signedIn: false, error: null, toast: null };   // mode: local | checking | live | off
const setSync = (patch) => { sync = { ...sync, ...patch }; syncSubs.forEach((f) => f()); };
export const getSync = () => sync;
export function useSync() { return useSyncExternalStore((f) => { syncSubs.add(f); return () => syncSubs.delete(f); }, getSync, getSync); }
export const clearToast = () => setSync({ toast: null });

let user = null, fbmod = null, started = false, dirty = 0, pushTimer = 0, pollTimer = 0, pushing = false, pageOpen = 0;

/** fetch with the signed-in person's Firebase ID token. Returns { ok, status, data }; status 0 = network failure,
 *  -1 = not signed in. A 503 means the server isn't set up yet (local mode). */
export async function authedFetch(path, { method = "GET", body } = {}) {
  if (!user) return { ok: false, status: -1, data: null };
  let token;
  try { token = await user.getIdToken(); } catch { return { ok: false, status: 0, data: null }; }
  const check = method !== "GET" && fbmod ? await fbmod.appCheckHeaders() : {}; // bot check on writes (no-op when off)
  try {
    const res = await fetch(path, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...check, ...(body !== undefined ? { "content-type": "application/json" } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch { /* not JSON (e.g. the SPA fallback): treat as not deployed */ if (res.ok) return { ok: false, status: 503, data: null }; }
    if (res.status === 503) setSync({ mode: "off" });
    return { ok: res.ok, status: res.status, data };
  } catch { return { ok: false, status: 0, data: null }; }
}

/** Plain fetch for public endpoints (jar, prefs parse). Same return shape. */
export async function publicFetch(path, { method = "GET", body } = {}) {
  try {
    const res = await fetch(path, { method, headers: body !== undefined ? { "content-type": "application/json" } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
    let data = null;
    try { data = await res.json(); } catch { return { ok: false, status: res.ok ? 503 : res.status, data: null }; }
    return { ok: res.ok, status: res.status, data };
  } catch { return { ok: false, status: 0, data: null }; }
}

const strip = (s) => { const { ver, ...rest } = s; return JSON.stringify(rest); }; // eslint-disable-line no-unused-vars
const agentLabel = (by) => String(by || "").slice(6) || "your agent";

/** Take the server's state. New agent entries raise a toast. Unpushed local changes are merged in and pushed. */
function adopt(remote, ver, { quiet = false } = {}) {
  let r;
  try { r = validateState({ ...remote, v: 1, ver }); } catch { return; }
  const mine = new Set(state.log.map((e) => e.id));
  const fromAgent = r.log.filter((e) => !mine.has(e.id) && e.by.startsWith("agent:"));
  if (dirty > 0) {
    const merged = mergeStates(state, r);
    merged.ver = ver;
    commit(merged, { push: true });
  } else if (strip(r) !== strip(state) || r.ver !== state.ver) {
    commit(r, { push: false });
  }
  if (fromAgent.length && !quiet) setSync({ toast: { text: `Updated from ${agentLabel(fromAgent[fromAgent.length - 1].by)}`, at: Date.now() } });
}

async function pull() {
  const res = await authedFetch("/api/active/state");
  if (!res.ok || !res.data?.state) { if (res.status !== 503) setSync({ mode: "local", error: res.status === 0 ? "offline" : "error" }); return false; }
  const remote = res.data.state, ver = Number(res.data.ver) || 0;
  // first sign-in on this device: bring along what was done signed out
  const localHas = state.prefs || state.log.length || state.batch;
  if (localHas) {
    let merged;
    try { merged = mergeStates(state, { ...remote, v: 1, ver }); } catch { merged = null; }
    if (merged) {
      merged.ver = ver;
      const differs = strip(validateState({ ...remote, v: 1, ver })) !== strip(merged);
      commit(merged, { push: differs });
    }
  } else adopt(remote, ver, { quiet: true });
  setSync({ mode: "live", signedIn: true, error: null });
  return true;
}

function schedulePush() {
  if (!user || sync.mode === "off") return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, PUSH_MS);
}

async function push() {
  if (!user || pushing || sync.mode === "off") return;
  pushing = true;
  const sentDirty = dirty;
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await authedFetch("/api/active/state", { method: "PUT", body: { state, baseVer: state.ver } });
      if (res.ok) {
        state = { ...state, ver: Number(res.data?.ver) || state.ver };
        save();
        dirty = Math.max(0, dirty - sentDirty);
        setSync({ mode: "live", error: null });
        break;
      }
      if (res.status === 409 && res.data?.state && attempt === 0) {
        const merged = mergeStates(state, { ...res.data.state, v: 1 });
        merged.ver = Number(res.data.ver) || 0;
        state = validateState(merged);
        save(); emit();
        continue;
      }
      setSync({ error: res.status === 0 ? "offline" : res.status === 503 ? null : "error" });
      break;
    }
  } finally {
    pushing = false;
    if (dirty > 0 && sync.error == null && sync.mode === "live") schedulePush();
  }
}

async function poll() {
  if (!user || sync.mode !== "live" || document.hidden || !(pageOpen > 0 || isOn())) return;
  checkSnap();
  if (pushing || dirty > 0) return;   // our own change is on its way; the next poll catches up
  const res = await authedFetch(`/api/active/state?ver=${state.ver}`);
  if (res.ok && res.data && !res.data.same && res.data.state) adopt(res.data.state, Number(res.data.ver) || 0);
}

// ---------- the plate plan snapshot ----------
let lastPlanRaw = null, snapBusy = false;
async function checkSnap() {
  if (!user || snapBusy) return;
  let raw = null;
  try { raw = localStorage.getItem("relish-rotation-v1"); } catch { return; }
  if (raw === lastPlanRaw) return;
  snapBusy = true;
  try {
    const { buildSnap } = await import("./snap.js");
    const snap = buildSnap();
    lastPlanRaw = raw;
    const same = state.snap && JSON.stringify(state.snap.shopping) === JSON.stringify(snap.shopping) && JSON.stringify(state.snap.meals) === JSON.stringify(snap.meals);
    if (!same && (snap.meals.length || snap.shopping.length || state.snap)) setSnap(snap);
  } catch { /* the plan didn't parse: leave the old snapshot */ }
  finally { snapBusy = false; }
}

/** Start syncing if this device is signed in. Safe to call many times; costs nothing when accounts are off. */
export function startSync() {
  // inline env check: with accounts off the build drops the Firebase import below
  if (import.meta.env.VITE_ACCOUNTS !== "1") return;
  if (started || !ACCOUNTS_ON || typeof window === "undefined" || lsGet(MARK) !== "1") return;
  started = true;
  setSync({ mode: "checking" });
  import("../account/firebase.js").then((fbm) => {
    fbmod = fbm;
    fbm.fb();
    fbm.onUser(async (u) => {
      user = u || null;
      if (!user) { clearInterval(pollTimer); setSync({ mode: "local", signedIn: false }); return; }
      setSync({ signedIn: true });
      const ok = await pull();
      if (sync.mode === "off") return;
      if (ok) checkSnap();
      clearInterval(pollTimer);
      pollTimer = setInterval(poll, POLL_MS);
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });
    window.addEventListener("storage", (e) => { if (e.key === "relish-rotation-v1") checkSnap(); });
  }).catch(() => setSync({ mode: "local" }));
}

/** Before an account is deleted (src/account/AccountsLive.jsx): stop pushing and polling at once, and wait for a push
 *  already under way, so nothing can re-create server data after it was deleted. This device's copy is kept. */
export async function halt() {
  clearTimeout(pushTimer); clearInterval(pollTimer);
  user = null; dirty = 0;
  setSync({ mode: "local", signedIn: false });
  for (let i = 0; i < 50 && pushing; i++) await new Promise((r) => setTimeout(r, 100));
}

/** The /active page tells the store it is open (polling runs while it is, even with active mode off). */
export function pageOpened() {
  pageOpen++; startSync();
  if (user) poll();
  return () => { pageOpen = Math.max(0, pageOpen - 1); };
}

// mission helpers for the UI
export const batchMissions = (s = state) => (s.batch?.missions || []).map((id) => MISSION[id]).filter(Boolean);
export const signedInNow = () => !!user && sync.mode !== "off";
