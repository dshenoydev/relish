// Sync this device's Relish progress (localStorage) with the signed-in person's Firestore state docs.
// Loaded only by dynamic import (AccountPage, boot.js), never by the main bundle.
//
// Model (firebase/firestore.rules): users/{uid}/state/{doc} = { data: { <field>: { s, t } }, updatedAt, v }
//   s = the localStorage string exactly as the feature wrote it (after the privacy filters below), or null = removed
//   t = when this device last changed that key (ms). Settings: last writer wins PER KEY, so two devices editing
//       different features never overwrite each other. Collections (reading progress, insights, stickers, points...)
//       merge instead: both devices end with the union (merge.js). Values stay strings, so Firestore never sees nested
//       arrays or undefined.
// On sign-in we merge both ways without asking, then keep pushing changes (debounced, one small doc per feature).
// What is saved and what never leaves the device: specs.js. The per-field decision: syncCore.js (tested in Node).
import { setWorld } from "../ui/world.jsx";
import { BODY_OK, MARK, META, BASE, lsGet, lsSet, lsDel } from "./config.js";
import { fb, onUser, getProfile, mergeState } from "./firebase.js";
import { SPECS } from "./specs.js";
import { planDoc } from "./syncCore.js";
import { parse } from "./merge.js";
export { SPECS };

const BY_KEY = Object.fromEntries(SPECS.map((s) => [s.key, s]));
const DOCS = [...new Set(SPECS.map((s) => s.doc))];
export const MAX = 100_000; // characters per entry; firebase/firestore.rules refuses more (and Firestore caps a document at 1 MiB)

// ---------- local change times ----------
const meta = () => parse(lsGet(META)) || {};
const touch = (keys, t = Date.now()) => { const m = meta(); for (const k of keys) m[k] = t; lsSet(META, JSON.stringify(m)); };
// the account's copy of each collection as of this device's last sync: the "base" of the three-way merge (merge.js)
// (kept per account: a different account signing in on this device starts from no base, i.e. a plain union)
const bases = () => { const o = parse(lsGet(BASE)); return o && o.uid === uid && o.b && typeof o.b === "object" ? o.b : {}; };
const setBases = (pairs) => { if (!pairs.length || !uid) return; const b = bases(); for (const [k, v] of pairs) b[k] = v; lsSet(BASE, JSON.stringify({ uid, b })); };

// ---------- status for the account page ----------
let status = { state: "off", at: 0, error: "" };
const subs = new Set();
const setStatus = (p) => { status = { ...status, ...p }; subs.forEach((f) => f(status)); };
export const getStatus = () => status;
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

// ---------- merge ----------
let uid = null;
let applying = false;

function applyLocal(spec, cloud, merged = false) {
  const localRaw = lsGet(spec.key);
  const next = cloud.s == null ? null : (merged || !spec.in ? cloud.s : spec.in(cloud.s, localRaw));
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
  let plan = null;
  await mergeState(uid, docKey, (cloud) => {
    // a transaction may run this more than once: plan from scratch each time, act only after it commits
    plan = planDoc(specs, cloud, lsGet, meta(), Date.now(), MAX, bases());
    return plan.next;
  });
  if (!plan) return;
  for (const [key, t] of plan.touches) touch([key], t);
  for (const [spec, c, merged] of plan.pulls) applyLocal(spec, c, merged);
  setBases(plan.bases);
  // local entries uploaded without a recorded time now have one (keeps the next comparison exact)
  const m = meta(), fresh = specs.filter((s) => !m[s.key] && lsGet(s.key) != null).map((s) => s.key);
  if (fresh.length) touch(fresh);
}

// A save refused because the same document was written less than 3 s ago (the rules' rate cap, e.g. another device
// or tab) is tried once more after 4 s; any other failure waits for the next change or visit.
let retryTimer = 0, running = Promise.resolve();
function syncDocs(docs, retry = true) {
  running = running.then(() => syncDocsNow(docs, retry));
  return running;
}
async function syncDocsNow(docs, retry) {
  if (!uid) return;
  setStatus({ state: "syncing", error: "" });
  const left = [...docs];
  try {
    while (left.length) { await syncDoc(left[0]); left.shift(); }
    setStatus({ state: "synced", at: Date.now() });
  } catch (e) {
    const code = e?.code || e?.message || "sync failed";
    if (retry && /permission-denied|aborted|failed-precondition/.test(code)) {
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => syncDocs(left, false), 4000);
      return;
    }
    setStatus({ state: "error", error: code });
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
export function stop() { flush(); clearTimeout(retryTimer); uid = null; dirty.clear(); setStatus({ state: "off", at: 0, error: "" }); }
/** Before deleting: stop at once WITHOUT saving pending changes, and wait for any save already under way, so nothing
 *  can re-create a document after it was deleted. */
export async function halt() {
  clearTimeout(timer); clearTimeout(retryTimer); timer = 0; dirty.clear(); uid = null;
  await running.catch(() => {});
  setStatus({ state: "off", at: 0, error: "" });
}
export const syncNow = () => syncDocs(DOCS);

/** From boot.js on any page: wait for Firebase to restore the session, then sync if the account is set up. */
export function resume() {
  fb();
  return new Promise((resolve) => {
    const off = onUser(async (user) => {
      off();
      if (!user) { lsDel(MARK); lsDel(BASE); resolve(false); return; }
      try { if (await getProfile(user.uid)) await start(user); } catch { /* offline: try next visit */ }
      resolve(true);
    });
  });
}

/** What the account page lists under "What's saved", and what stays on this device. */
export function savedList() {
  return SPECS.filter((s) => s.what && lsGet(s.key) != null).map((s) => ({ key: s.key, what: s.what }));
}
