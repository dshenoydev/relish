// Sync this device's Relish progress (localStorage) with the signed-in person's Firestore state docs.
// Loaded only by dynamic import (AccountPage, boot.js), never by the main bundle.
//
// Model (firebase/firestore.rules): users/{uid}/state/{doc} = { data: { <field>: { s, t } }, updatedAt, v }
//   s = the localStorage string exactly as the feature wrote it (after the privacy filters below), or null = removed
//   t = when this device last changed that key (ms). Last writer wins PER KEY, so two devices editing different
//       features never overwrite each other. Values stay strings: Firestore then never sees nested arrays/undefined.
// On sign-in we merge both ways without asking, then keep pushing changes (debounced, one small doc per feature).
//
// Privacy filters (what never leaves the device):
//   - Future You (relish-you-v1): height, weight and the imported calendar busy blocks are on-device only by design
//     ("kept in this browser's localStorage and never sent"); they are stripped before upload and kept on pull.
//   - Plate (relish-plan-v2): weightKg and heightCm leave the device only if the person ticked "Also save my body
//     numbers" on /account (BODY_OK). Untick it and the next push replaces the cloud copy with one without them.
//   - The atlas experiment tracker (relish-experiment-v1) promises "Answers stay in this browser; nothing is sent",
//     so it is not synced at all.
import { setWorld } from "../ui/world.jsx";
import { BODY_OK, MARK, META, lsGet, lsSet, lsDel } from "./config.js";
import { fb, onUser, getProfile, mergeState } from "./firebase.js";

const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
const without = (raw, fields) => {
  const o = parse(raw);
  if (!o || typeof o !== "object") return raw;
  for (const f of fields) delete o[f];
  return JSON.stringify(o);
};
// keep this device's private fields when a cloud copy (which never has them) comes down
const keepLocal = (cloudRaw, localRaw, fields) => {
  const c = parse(cloudRaw), l = parse(localRaw);
  if (!c || typeof c !== "object" || !l || typeof l !== "object") return cloudRaw;
  for (const f of fields) if (f in l && !(f in c)) c[f] = l[f];
  return JSON.stringify(c);
};
const PLATE_BODY = ["weightKg", "heightCm"];
const YOU_LOCAL = ["body", "busy"];
const bodyOk = () => lsGet(BODY_OK) === "1";

/** Every synced localStorage key: which state doc it lives in, under what field, and its privacy filter. */
export const SPECS = [
  { key: "relish.world", doc: "settings", field: "world", what: { real: "Your look (Grounded or Approachable)", cozy: "Your look (grounded or cosy)" } },
  { key: "relish-play-sound", doc: "settings", field: "sound", what: { real: "Arcade sound on or off", cozy: "Arcade sound on or off" } },
  { key: BODY_OK, doc: "settings", field: "bodyOk", what: null },
  { key: "relish-voice", doc: "articles", field: "voice", what: { real: "Your reading voice", cozy: "The voice you like reading in" } },
  { key: "relish-length", doc: "articles", field: "length", what: { real: "Short or full article text", cozy: "Short or full articles" } },
  // reserved for article reading progress (no feature writes it yet)
  { key: "relish-articles-v1", doc: "articles", field: "progress", what: { real: "Articles you have read", cozy: "Articles you've read" } },
  {
    key: "relish-plan-v2", doc: "plate", field: "plan",
    what: { real: "Your plate plan (preferences, pattern, household)", cozy: "Your plate plan" },
    out: (raw) => (bodyOk() ? raw : without(raw, PLATE_BODY)),
    in: (c, l) => keepLocal(c, l, PLATE_BODY),
  },
  { key: "relish-plates-v1", doc: "plate", field: "built", what: { real: "Plates you built and saved (recipes, not a food log)", cozy: "Your saved plates" } },
  { key: "relish-rotation-v1", doc: "plate", field: "rotation", what: { real: "Your 4-week meal plan (a plan, not a food log)", cozy: "Your month of meals" } },
  { key: "relish-plate-mode", doc: "settings", field: "plateMode", what: null },
  { key: "relish-plate-energy", doc: "settings", field: "plateEnergy", what: null },
  { key: "relish-play-v1", doc: "games", field: "stickers", what: { real: "Arcade stickers and best scores", cozy: "Your sticker book" } },
  { key: "relish-story-v1", doc: "games", field: "garden", what: { real: "Your garden and basket", cozy: "Your garden and basket" } },
  {
    key: "relish-you-v1", doc: "you", field: "character",
    what: { real: "Future You character and plan (not height, weight or calendar)", cozy: "Your Future You character (never height, weight or calendar)" },
    out: (raw) => without(raw, YOU_LOCAL),
    in: (c, l) => keepLocal(c, l, YOU_LOCAL),
  },
  // reserved for the upcoming simulation feature
  { key: "relish-sim-v1", doc: "sim", field: "sim", what: { real: "Simulation progress", cozy: "Simulation progress" } },
];
const BY_KEY = Object.fromEntries(SPECS.map((s) => [s.key, s]));
const DOCS = [...new Set(SPECS.map((s) => s.doc))];
const MAX = 200_000; // chars per entry; Firestore caps a doc at 1 MiB and we keep each far below

// ---------- local change times ----------
const meta = () => parse(lsGet(META)) || {};
const touch = (keys, t = Date.now()) => { const m = meta(); for (const k of keys) m[k] = t; lsSet(META, JSON.stringify(m)); };

// ---------- status for the account page ----------
let status = { state: "off", at: 0, error: "" };
const subs = new Set();
const setStatus = (p) => { status = { ...status, ...p }; subs.forEach((f) => f(status)); };
export const getStatus = () => status;
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

// ---------- merge ----------
let uid = null;
let applying = false;

function applyLocal(spec, cloud) {
  const localRaw = lsGet(spec.key);
  const next = cloud.s == null ? null : (spec.in ? spec.in(cloud.s, localRaw) : cloud.s);
  applying = true;
  try {
    if (next == null) lsDel(spec.key); else lsSet(spec.key, next);
    if (spec.key === "relish.world" && next) setWorld(next);
    // pages that listen for cross-tab changes (e.g. the reading voice) pick this up at once; stores that cache in
    // memory pick it up on the next page load
    try { window.dispatchEvent(new StorageEvent("storage", { key: spec.key, newValue: next, storageArea: localStorage })); } catch { /* old browsers */ }
  } finally { applying = false; }
  touch([spec.key], cloud.t || Date.now());
}

async function syncDoc(docKey) {
  const specs = SPECS.filter((s) => s.doc === docKey);
  let pulls = [];
  await mergeState(uid, docKey, (cloud) => {
    pulls = []; // a transaction may run this more than once
    const m = meta();
    const next = { ...cloud };
    let changed = false;
    for (const spec of specs) {
      const raw = lsGet(spec.key);
      const s = raw == null ? null : (spec.out ? spec.out(raw) : raw);
      const lt = m[spec.key] || 0;
      const c = cloud[spec.field];
      if (!c) {
        if (s == null || s.length > MAX) continue;
        next[spec.field] = { s, t: lt || Date.now() };
        changed = true;
      } else if (lt > (c.t || 0)) {
        if (s != null && s.length > MAX) continue;
        if (c.s !== s) { next[spec.field] = { s, t: lt }; changed = true; }
      } else if ((c.t || 0) > lt) {
        if (c.s !== s) pulls.push([spec, c]); else touch([spec.key], c.t);
      }
    }
    return changed ? next : null;
  });
  for (const [spec, c] of pulls) applyLocal(spec, c);
  // local entries uploaded without a recorded time now have one (keeps the next comparison exact)
  const m = meta(), fresh = specs.filter((s) => !m[s.key] && lsGet(s.key) != null).map((s) => s.key);
  if (fresh.length) touch(fresh);
}

async function syncDocs(docs) {
  if (!uid) return;
  setStatus({ state: "syncing", error: "" });
  try {
    for (const d of docs) await syncDoc(d);
    setStatus({ state: "synced", at: Date.now() });
  } catch (e) {
    setStatus({ state: "error", error: e?.code || e?.message || "sync failed" });
  }
}

// ---------- watch this tab's writes ----------
const dirty = new Set();
let timer = 0, patched = false;
const flush = () => { clearTimeout(timer); timer = 0; if (!dirty.size) return; const d = [...dirty]; dirty.clear(); syncDocs(d); };
const schedule = () => { clearTimeout(timer); timer = setTimeout(flush, 4000); };
function noted(key) {
  if (applying || !uid || !BY_KEY[key]) return;
  const keys = [key];
  if (key === BODY_OK) keys.push("relish-plan-v2"); // consent changed: re-send the plan with or without body numbers
  touch(keys);
  for (const k of keys) dirty.add(BY_KEY[k].doc);
  schedule();
}
function patchStorage() {
  if (patched || typeof Storage === "undefined") return;
  patched = true;
  const P = Storage.prototype, set = P.setItem, del = P.removeItem;
  P.setItem = function (k, v) { const r = set.call(this, k, v); if (this === window.localStorage) noted(String(k)); return r; };
  P.removeItem = function (k) { const r = del.call(this, k); if (this === window.localStorage) noted(String(k)); return r; };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", flush);
}

/** Begin syncing for a signed-in person whose profile exists. Merges everything once, then watches for changes. */
export async function start(user) {
  if (!user) return;
  uid = user.uid;
  patchStorage();
  await syncDocs(DOCS);
}
export function stop() { flush(); uid = null; dirty.clear(); setStatus({ state: "off", at: 0, error: "" }); }
export const syncNow = () => syncDocs(DOCS);

/** From boot.js on any page: wait for Firebase to restore the session, then sync if the account is set up. */
export function resume() {
  fb();
  return new Promise((resolve) => {
    const off = onUser(async (user) => {
      off();
      if (!user) { lsDel(MARK); resolve(false); return; }
      try { if (await getProfile(user.uid)) await start(user); } catch { /* offline: try next visit */ }
      resolve(true);
    });
  });
}

/** What the account page lists under "What's saved", and what stays on this device. */
export function savedList() {
  return SPECS.filter((s) => s.what && lsGet(s.key) != null).map((s) => ({ key: s.key, what: s.what }));
}
