// Pure merge and privacy filters for saved progress (src/account/sync.js). No browser APIs, so Node tests can load it:
//   node scripts/accounts/test-merge.mjs
//
// Two kinds of value are saved:
//   - small settings: the newest change wins (syncCore.js compares change times; nothing here)
//   - collections that grow on each device (reading progress, parts read, insights, stickers, garden, points,
//     certificates): a THREE-WAY merge. Each device remembers the account's copy as it was when they last agreed (the
//     "base"). Compared with that base:
//       an item this device added, or another device added, is kept;
//       an item that was in the base and is now missing on one side was REMOVED there, so it goes on both;
//       an item on both sides is combined (furthest progress, shiny kept, best score, earliest date...).
//     So a second device never erases the first, nothing is counted twice (items are keyed by id), and a removal on one
//     device sticks instead of coming back. Clearing a whole collection on one device removes only what that device had
//     already agreed with the account, never another device's newer items.
// Values are the localStorage STRINGS; output JSON has sorted keys so equal content gives equal strings.
//
// Privacy filters: what must never leave the device is cut from the account's copy and kept locally. Sensitive articles
// and glossary terms are listed in src/account/sensitive.json (generated). Filters fail CLOSED: a value that does not
// parse is not uploaded at all.
import SENSITIVE from "./sensitive.json";
import { merge as mergeCertifiedObj } from "../certified/store.js";

const SLUGS = new Set(SENSITIVE.slugs);
const TERMS = new Set(SENSITIVE.terms || []);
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

// ---------- sensitivity (ids are normalised: lower case, split on : / # ?) ----------
const pieces = (x) => String(x ?? "").toLowerCase().split(/[:/#?\s]+/).filter(Boolean);
export const isSensitiveSlug = (slug) => pieces(slug).some((p) => SLUGS.has(p));
export const isSensitiveTerm = (id) => { const s = String(id ?? "").toLowerCase(); return TERMS.has(s) || TERM_RE.test(s); };
/** An award or insight id such as "article:<slug>", "read:<slug>", "term:<id>", "<slug>:3". */
export function isSensitiveId(id) {
  const p = pieces(id);
  if (p.some((x) => SLUGS.has(x))) return true;
  return (p[0] === "term" || p[0] === "glossary") && isSensitiveTerm(p.slice(1).join(":"));
}

// ---------- the three-way merge ----------
// A collection type: items(raw) -> Map(id -> value) or null when raw does not parse; combine(a, b); keep(id, value) for
// the account's copy; build(map, forUpload, ctx) -> string.
function threeWay(type, cloudRaw, localRaw, baseRaw, ctx = {}) {
  const L = localRaw == null ? new Map() : type.items(localRaw);
  if (!L) return null;                                         // this device's value is unreadable: leave everything
  const C = (cloudRaw == null ? null : type.items(cloudRaw)) || new Map();
  const B = (baseRaw == null ? null : type.items(baseRaw)) || new Map();
  const merged = new Map();
  for (const id of new Set([...L.keys(), ...C.keys()])) {
    if (B.has(id) && (!L.has(id) || !C.has(id))) continue;    // removed on one side since the two last agreed
    const a = L.get(id), b = C.get(id);
    merged.set(id, a === undefined ? b : b === undefined ? a : type.combine(a, b));
  }
  const local = localRaw == null && merged.size === 0 ? null : type.build(merged, false, ctx);
  const kept = new Map([...merged].filter(([id, v]) => type.keep(id, v)));
  return { local, up: type.build(kept, true, ctx) };
}
const mapOf = (pairs) => new Map(pairs);

// reading progress: relish.read.v1 = { <slug>: { p, t, done, off? } }
const READ = {
  items: (raw) => { const o = parse(raw); return isObj(o) ? mapOf(entries(o).filter(([, e]) => isObj(e))) : null; },
  // same article on both: furthest progress, longest time, read if read on either; "off" (unticked) only if both
  combine: (a, b) => { const o = { p: Math.max(num(a.p), num(b.p)), t: Math.max(num(a.t), num(b.t)), done: !!(a.done || b.done) }; if (a.off && b.off) o.off = true; return o; },
  keep: (slug) => !isSensitiveSlug(slug),
  build: (m) => canon(Object.fromEntries(m)),
};
// parts read (rl-read-folds = ["<slug>:<part>"]) and other plain sets (relish.tabintro.v1)
const SET = (keep) => ({
  items: (raw) => { const a = parse(raw); return Array.isArray(a) ? mapOf(a.filter((x) => typeof x === "string").map((x) => [x, true])) : null; },
  combine: () => true,
  keep,
  build: (m) => JSON.stringify([...m.keys()].sort()),
});
const PARTS = SET((id) => !isSensitiveSlug(id.split(":")[0]));
const PLAIN_SET = SET(() => true);
// insights basket: relish.insights.v1 = [{ id, kind, ref, title, text?, at }], newest first, at most 60 (cap applied
// after the privacy filter for the account's copy, so a sensitive item on one device can't push a shared one out)
export const INSIGHTS_MAX = 60;
const sortInsights = (list) => list.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")) || a.id.localeCompare(b.id));
const INSIGHTS = {
  items: (raw) => { const a = parse(raw); return Array.isArray(a) ? mapOf(a.filter((x) => isObj(x) && typeof x.id === "string").map((x) => [x.id, x])) : null; },
  combine: (a, b) => (String(a.at || "") <= String(b.at || "") ? { ...b, ...a } : { ...a, ...b, at: b.at }), // first day collected
  keep: (id, x) => !isSensitiveId(id) && !isSensitiveSlug(x.ref) && !(x.kind === "term" && isSensitiveTerm(x.ref)),
  build: (m) => canon(sortInsights([...m.values()]).slice(0, INSIGHTS_MAX)),
};
// arcade: relish-play-v1 = { stickers: { <game>: { at, shiny } }, best: { <game>: score } }
const STICKERS = {
  items: (raw) => {
    const o = parse(raw); if (!isObj(o)) return null;
    return mapOf([...entries(o.stickers).filter(([, s]) => isObj(s)).map(([g, s]) => [`s:${g}`, s]), ...entries(o.best).filter(([, v]) => typeof v === "number").map(([g, v]) => [`b:${g}`, v])]);
  },
  combine: (a, b) => (typeof a === "number" ? Math.max(a, b) : { at: Math.min(num(a.at) || num(b.at), num(b.at) || num(a.at)), shiny: !!(a.shiny || b.shiny) }),
  keep: () => true,
  build: (m) => { const o = { stickers: {}, best: {} }; for (const [k, v] of m) (k[0] === "s" ? o.stickers : o.best)[k.slice(2)] = v; return canon(o); },
};
// garden: relish-story-v1 = { planted: [{ id, ... }], basket: { <id>: takeaway }, have: { <k>: v } }
const GARDEN = {
  items: (raw) => {
    const o = parse(raw); if (!isObj(o)) return null;
    return mapOf([
      ...(Array.isArray(o.planted) ? o.planted : []).filter((p) => isObj(p) && typeof p.id === "string").map((p) => [`p:${p.id}`, p]),
      ...entries(o.basket).map(([k, v]) => [`k:${k}`, v]),
      ...entries(o.have).map(([k, v]) => [`h:${k}`, v]),
    ]);
  },
  combine: (a, b) => (isObj(a) ? a : a || b),
  keep: () => true,
  build: (m) => {
    const o = { planted: [], basket: {}, have: {} };
    for (const [k, v] of m) { const id = k.slice(2); if (k[0] === "p") o.planted.push(v); else if (k[0] === "k") o.basket[id] = v; else o.have[id] = v; }
    o.planted.sort((a, b) => a.id.localeCompare(b.id));
    return canon(o);
  },
};
// ledgers: relish.points.v1 = { v: 1, earned: { <award id>: { n, at } } }; relish.certs.v1 = { v: 1, earned: { <id>: { at } } }
// The total is always COMPUTED (pointsTotal). One entry per award id: nothing is lost, nothing counts twice.
// Awards for sensitive content stay on the device. So that other devices still show the right total, the account gets
// one line per device, "device:<random id>", holding ONLY their sum (no dates, no ids). Each device owns its line.
// Known limit, the price of not naming the article: the same sensitive award earned on two devices counts on both.
export const DEVICE_PREFIX = "device:";
const LEDGER = {
  items: (raw) => { const o = parse(raw); return isObj(o) ? mapOf(entries(o.earned).filter(([, e]) => isObj(e))) : null; },
  combine: (a, b) => {
    const at = Math.min(num(a.at) || Infinity, num(b.at) || Infinity);
    const o = { ...b, ...a };
    if ("at" in a || "at" in b) o.at = Number.isFinite(at) ? at : 0;
    if ("n" in a || "n" in b) o.n = Math.max(num(a.n), num(b.n)); // fixed per award; a device's sum only grows
    return o;
  },
  keep: (id) => !isSensitiveId(id),
  build: (m, forUpload, { deviceId } = {}) => {
    const earned = Object.fromEntries(m);
    if (forUpload) {
      // replace this device's line with the current sum of its sensitive awards (computed from the LOCAL copy)
      if (deviceId) delete earned[DEVICE_PREFIX + deviceId];
      if (deviceId && ctxHidden.n > 0) earned[DEVICE_PREFIX + deviceId] = { n: ctxHidden.n };
    }
    return canon({ v: 1, earned });
  },
};
let ctxHidden = { n: 0 };
function ledgerThreeWay(cloudRaw, localRaw, baseRaw, deviceId) {
  const L = localRaw == null ? new Map() : LEDGER.items(localRaw);
  ctxHidden = { n: 0 };
  if (L) for (const [id, e] of L) if (!id.startsWith(DEVICE_PREFIX) && isSensitiveId(id)) ctxHidden.n += num(e.n);
  return threeWay(LEDGER, cloudRaw, localRaw, baseRaw, { deviceId });
}

/** Points total for display on THIS device: every award, plus other devices' anonymous sums (never our own line,
 *  whose awards are already here by name). */
export function pointsTotal(raw, deviceId) {
  const o = parse(raw);
  let total = 0;
  for (const [id, e] of entries(o?.earned)) if (id !== DEVICE_PREFIX + deviceId) total += num(e?.n);
  return total;
}

// ---------- the collection kinds, as specs.js uses them: (cloud, local, base, ctx) -> { local, up } | null ----------
export const threeRead = (c, l, b) => threeWay(READ, c, l, b);
export const threeParts = (c, l, b) => threeWay(PARTS, c, l, b);
export const threeSet = (c, l, b) => threeWay(PLAIN_SET, c, l, b);
export const threeInsights = (c, l, b) => threeWay(INSIGHTS, c, l, b);
export const threeStickers = (c, l, b) => threeWay(STICKERS, c, l, b);
export const threeGarden = (c, l, b) => threeWay(GARDEN, c, l, b);
export const threeLedger = (c, l, b, ctx = {}) => ledgerThreeWay(c, l, b, ctx.deviceId);
// /certified checklists keep their own never-remove merge (src/certified/store.js); there is no base to compare
export const threeCertified = (c, l) => {
  if (l != null && !isObj(parse(l))) return null;
  const v = canon(mergeCertifiedObj(parse(l), parse(c)));
  return { local: v, up: v };
};
