// Pure merge and privacy filters for saved progress (src/account/sync.js). No browser APIs, so Node tests can load it:
//   node scripts/accounts/test-merge.mjs
//
// Two kinds of value are saved:
//   - small settings: the newest change wins (sync.js compares change times; nothing here)
//   - collections that grow on each device (reading progress, parts read, insights, stickers, garden, points,
//     certificates): these MERGE. merge(cloud, local) keeps every item either side has, so a second device never
//     erases the first. Each merge is order-free and repeat-safe: merging the result again changes nothing, and points
//     are keyed by the award's id, so the same award on two devices counts once.
// Every function takes and returns the localStorage STRING, and writes JSON with sorted keys so two devices that
// hold the same items produce the same string (which is how sync.js knows nothing changed).
//
// Privacy filters ("out"): what must never leave the device is cut before upload and kept locally on download.
// Sensitive articles (src/account/sensitive.json, generated) never appear in what is uploaded, nor do glossary terms
// matching its pattern.
import SENSITIVE from "./sensitive.json";
import { merge as mergeCertifiedObj } from "../certified/store.js";

const SLUGS = new Set(SENSITIVE.slugs);
const TERM_RE = new RegExp(SENSITIVE.termPattern, "i");
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export const parse = (raw) => { try { return raw == null ? null : JSON.parse(raw); } catch { return null; } };
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const entries = (o) => (isObj(o) ? Object.entries(o).filter(([k]) => !BAD_KEYS.has(k)) : []);
const num = (x) => (typeof x === "number" && Number.isFinite(x) ? x : 0);

/** JSON with object keys sorted at every depth (arrays keep their order). */
export function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(",")}]`;
  if (isObj(v)) return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}`;
  return JSON.stringify(v ?? null);
}

// ---------- sensitivity ----------
export const isSensitiveSlug = (slug) => SLUGS.has(String(slug));
export const isSensitiveTerm = (id) => TERM_RE.test(String(id));
/** An award or insight id such as "article:<slug>", "read:<slug>", "term:<id>", "<slug>:3". */
export function isSensitiveId(id) {
  const parts = String(id).split(":");
  if (parts.some((p) => SLUGS.has(p))) return true;
  const kind = parts[0];
  return (kind === "term" || kind === "glossary") && isSensitiveTerm(parts.slice(1).join(":"));
}

// ---------- reading progress: relish.read.v1 = { <slug>: { p, t, done, off? } } ----------
// Same article on both devices: furthest progress, longest time, read if read on either. "off" (the reader unticked
// it) survives only when every copy is off: an untick on one device does not undo a finished read on the other.
function readEntry(a, b) {
  if (!isObj(a)) return b; if (!isObj(b)) return a;
  const out = { p: Math.max(num(a.p), num(b.p)), t: Math.max(num(a.t), num(b.t)), done: !!(a.done || b.done) };
  if (a.off && b.off) out.off = true;
  return out;
}
export function mergeRead(cloudRaw, localRaw) {
  const out = {};
  for (const src of [parse(cloudRaw), parse(localRaw)]) for (const [slug, e] of entries(src)) if (isObj(e)) out[slug] = out[slug] ? readEntry(out[slug], e) : readEntry(null, e);
  return canon(out);
}
export function outRead(raw) {
  const o = parse(raw);
  if (!isObj(o)) return raw;
  return canon(Object.fromEntries(entries(o).filter(([slug]) => !isSensitiveSlug(slug))));
}

// ---------- parts read: rl-read-folds = ["<slug>:<part>", ...] ----------
export function mergeSet(cloudRaw, localRaw) {
  const s = new Set();
  for (const src of [parse(cloudRaw), parse(localRaw)]) if (Array.isArray(src)) for (const x of src) if (typeof x === "string") s.add(x);
  return JSON.stringify([...s].sort());
}
export function outParts(raw) {
  const a = parse(raw);
  if (!Array.isArray(a)) return raw;
  return JSON.stringify(a.filter((x) => typeof x === "string" && !isSensitiveSlug(x.split(":")[0])).sort());
}

// ---------- insights basket: relish.insights.v1 = [{ id, kind, ref, title, text?, at }], newest first, at most 60 ----------
export const INSIGHTS_MAX = 60;
export function mergeInsights(cloudRaw, localRaw) {
  const by = new Map();
  for (const src of [parse(cloudRaw), parse(localRaw)]) {
    if (!Array.isArray(src)) continue;
    for (const x of src) {
      if (!isObj(x) || typeof x.id !== "string") continue;
      const had = by.get(x.id);
      // keep the first day it was collected
      if (!had || String(x.at || "") < String(had.at || "")) by.set(x.id, { ...had, ...x, at: had && had.at && had.at < x.at ? had.at : x.at });
    }
  }
  const list = [...by.values()].sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")) || a.id.localeCompare(b.id));
  return canon(list.slice(0, INSIGHTS_MAX));
}
export function outInsights(raw) {
  const a = parse(raw);
  if (!Array.isArray(a)) return raw;
  return canon(a.filter((x) => isObj(x) && typeof x.id === "string" && !isSensitiveId(x.id) && !isSensitiveSlug(x.ref) && !(x.kind === "term" && isSensitiveTerm(x.ref))));
}

// ---------- arcade: relish-play-v1 = { stickers: { <game>: { at, shiny } }, best: { <game>: score } } ----------
export function mergeStickers(cloudRaw, localRaw) {
  const out = { stickers: {}, best: {} };
  for (const src of [parse(cloudRaw), parse(localRaw)]) {
    if (!isObj(src)) continue;
    for (const [g, s] of entries(src.stickers)) {
      if (!isObj(s)) continue;
      const had = out.stickers[g];
      out.stickers[g] = { at: had ? Math.min(num(had.at) || Infinity, num(s.at) || Infinity) : num(s.at), shiny: !!(had?.shiny || s.shiny) };
      if (!Number.isFinite(out.stickers[g].at)) out.stickers[g].at = 0;
    }
    for (const [g, score] of entries(src.best)) if (typeof score === "number") out.best[g] = Math.max(score, out.best[g] ?? -Infinity);
  }
  return canon(out);
}

// ---------- garden: relish-story-v1 = { planted: [{ id, ... }], basket: { <id>: takeaway }, have: { <k>: v } } ----------
export function mergeGarden(cloudRaw, localRaw) {
  const planted = new Map(), basket = {}, have = {};
  for (const src of [parse(cloudRaw), parse(localRaw)]) {
    if (!isObj(src)) continue;
    for (const p of Array.isArray(src.planted) ? src.planted : []) if (isObj(p) && typeof p.id === "string" && !planted.has(p.id)) planted.set(p.id, p);
    for (const [k, v] of entries(src.basket)) if (!(k in basket)) basket[k] = v;
    for (const [k, v] of entries(src.have)) if (!(k in have) || (v && !have[k])) have[k] = v;
  }
  return canon({ planted: [...planted.values()].sort((a, b) => a.id.localeCompare(b.id)), basket, have });
}

// ---------- ledgers: points and certificates ----------
// relish.points.v1 = { v: 1, earned: { <award id>: { n: points, at: ms } } }   the total is always COMPUTED (pointsTotal)
// relish.certs.v1  = { v: 1, earned: { <certificate id>: { at: ms } } }
// One entry per award id, so merging is a union: nothing is lost, nothing counts twice.
// Awards for sensitive content stay on the device. So that the account still carries their VALUE (and a second device
// shows the right total), the upload replaces them with one anonymous line per device, "device:<random id>", holding
// only their sum. Each device owns its own line and its sum only grows, so merging takes the larger value.
// Known limit, the price of not naming the article: the same sensitive award earned on two devices counts on both.
export const DEVICE_PREFIX = "device:";
export function mergeLedger(cloudRaw, localRaw) {
  const earned = {};
  for (const src of [parse(cloudRaw), parse(localRaw)]) {
    if (!isObj(src)) continue;
    for (const [id, e] of entries(src.earned)) {
      if (!isObj(e)) continue;
      const had = earned[id];
      if (!had) { earned[id] = { ...e }; continue; }
      const at = Math.min(num(had.at) || Infinity, num(e.at) || Infinity);
      earned[id] = { ...had, ...e, at: Number.isFinite(at) ? at : 0 };
      // an award's value is fixed when earned, and a device's anonymous sum only grows: the larger is right either way
      if ("n" in had || "n" in e) earned[id].n = Math.max(num(had.n), num(e.n));
    }
  }
  return canon({ v: 1, earned });
}
/** Upload copy: sensitive awards become this device's anonymous sum. */
export function outLedger(raw, deviceId) {
  const o = parse(raw);
  if (!isObj(o)) return raw;
  const earned = {};
  let hidden = 0, last = 0;
  for (const [id, e] of entries(o.earned)) {
    if (!isObj(e)) continue;
    if (id.startsWith(DEVICE_PREFIX)) { if (id !== DEVICE_PREFIX + deviceId) earned[id] = e; continue; }
    if (isSensitiveId(id)) { hidden += num(e.n); last = Math.max(last, num(e.at)); continue; }
    earned[id] = e;
  }
  if (hidden > 0 && deviceId) earned[DEVICE_PREFIX + deviceId] = { n: hidden, at: last };
  return canon({ v: 1, earned });
}
/** Points total for display on THIS device: every award, plus other devices' anonymous sums (never our own line,
 *  whose awards are already here by name). */
export function pointsTotal(raw, deviceId) {
  const o = parse(raw);
  let total = 0;
  for (const [id, e] of entries(o?.earned)) {
    if (id === DEVICE_PREFIX + deviceId) continue;
    total += num(e?.n);
  }
  return total;
}

// ---------- /certified checklists: relish.nutcert.v1 (its own merge in src/certified/store.js never removes) ----------
export const mergeCertified = (cloudRaw, localRaw) => canon(mergeCertifiedObj(parse(localRaw), parse(cloudRaw)));
