// What is saved to an account, field by field, and the privacy filter for each (docs/accounts.md, "Every value on the
// device"). Kept apart from sync.js so Node tests can load it (scripts/accounts/test-merge.mjs).
//
// Privacy filters (what never leaves the device):
//   - Future You (relish-you-v1): height, weight and the imported calendar busy blocks are on-device only by design
//     ("kept in this browser's localStorage and never sent"); they are stripped before upload and kept on pull.
//   - Plate (relish-plan-v2): weightKg and heightCm leave the device only if the person ticked "Also save my body
//     numbers" on /account (BODY_OK). Untick it and the next push replaces the cloud copy with one without them.
//   - Reading progress, parts read, insights and points: nothing about the sensitive articles (merge.js).
import { BODY_OK, lsGet, lsSet } from "./config.js";
import { threeRead, threeParts, threeSet, threeInsights, threeStickers, threeGarden, threeLedger, threeCertified } from "./merge.js";

const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
// fail closed: a value that doesn't parse as an object is not uploaded at all (undefined = skip this field)
const without = (raw, fields) => {
  const o = parse(raw);
  if (!o || typeof o !== "object" || Array.isArray(o)) return undefined;
  for (const f of fields) delete o[f];
  return JSON.stringify(o);
};
const keepLocal = (cloudRaw, localRaw, fields) => {
  const c = parse(cloudRaw), l = parse(localRaw);
  if (!c || typeof c !== "object" || !l || typeof l !== "object") return cloudRaw;
  for (const f of fields) if (f in l && !(f in c)) c[f] = l[f];
  return JSON.stringify(c);
};
// the plan's goal (e.g. "lean out") travels with weight and height: only with the body box
const PLATE_BODY = ["weightKg", "heightCm", "goal"];
const PLATE_ON_DEVICE = ["allergies"];
// Future You: height and weight, the imported calendar, and the free-text note stay on the device
const YOU_LOCAL = ["body", "busy", "note"];
const bodyOk = () => lsGet(BODY_OK) === "1";

/** A random id for this browser, never synced: it names this device's anonymous points line (merge.js). */
export const DEVICE = "relish-device";
function deviceId() {
  let id = lsGet(DEVICE);
  if (!id || !/^[a-z0-9]{8,32}$/.test(id)) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 12);
    lsSet(DEVICE, id);
  }
  return id;
}

// Every value the site keeps on the device was decided one by one: SAVE (a row below), DEVICE ONLY, or NEVER.
// The full list with the reason for each: docs/accounts.md, "Every value on the device".
//   three: the value is a collection; merged three-way against the copy both sides last agreed on (merge.js), so
//          additions from every device are kept and removals stick. The privacy filter is part of it.
//   out/in: for settings (newest wins): privacy filter on upload, and keeping this device's private part on download.
const pref = (label) => ({ real: label, cozy: label });
/** Every synced localStorage key: which state doc it lives in, under what field, and its privacy filter.
 *  Field names and documents must match firebase/firestore.rules (FIELDS); at most 16 per document. */
export const SPECS = [
  // settings: small switches, newest change wins
  { key: "relish.world", doc: "settings", field: "world", what: { real: "Your look (Grounded or Approachable)", cozy: "Your look (grounded or cosy)" } },
  { key: "relish-play-sound", doc: "settings", field: "sound", what: pref("Arcade sound on or off") },
  { key: BODY_OK, doc: "settings", field: "bodyOk", what: null },
  { key: "relish-plate-mode", doc: "settings", field: "plateMode", what: null },
  { key: "relish-plate-energy", doc: "settings", field: "plateEnergy", what: null },
  { key: "relish-plate-view", doc: "settings", field: "plateView", what: null },
  { key: "relish.plate3d", doc: "settings", field: "plate3d", what: null },
  { key: "relish-music", doc: "settings", field: "music", what: null },
  { key: "relish.still", doc: "settings", field: "still", what: { real: "Calm-screen settings (motion, contrast)", cozy: "Your calm-screen settings" } },
  { key: "relish.calm", doc: "settings", field: "calm", what: null },
  { key: "relish.contrast", doc: "settings", field: "contrast", what: null },
  { key: "relish-shop-v1", doc: "settings", field: "shop", what: null },

  // articles
  { key: "relish-voice", doc: "articles", field: "voice", what: { real: "Your reading voice", cozy: "The voice you like reading in" } },
  { key: "relish-voice-asked", doc: "articles", field: "voiceAsked", what: null },
  { key: "relish-length", doc: "articles", field: "length", what: { real: "Short or full article text", cozy: "Short or full articles" } },
  { key: "relish.read.v1", doc: "articles", field: "read", three: threeRead,
    what: { real: "Articles you have read (never the sensitive ones)", cozy: "Articles you've read (never the private-topic ones)" } },
  { key: "rl-read-folds", doc: "articles", field: "parts", three: threeParts,
    what: { real: "Parts of articles you have read (never the sensitive ones)", cozy: "Which parts you've read (never the private-topic ones)" } },
  { key: "relish.insights.v1", doc: "articles", field: "insights", three: threeInsights,
    what: { real: "Your insights basket (never sensitive articles or terms)", cozy: "Your insights basket (never the private-topic ones)" } },

  // plate
  {
    key: "relish-plan-v2", doc: "plate", field: "plan",
    what: { real: "Your plate plan (preferences, pattern, household; not weight, height or goal)", cozy: "Your plate plan (never weight, height or goal)" },
    // allergies never leave the device (the same rule as the body numbers): a second device must pick them again
    out: (raw) => without(bodyOk() ? raw : without(raw, PLATE_BODY), PLATE_ON_DEVICE),
    in: (c, l) => {
      // this device's allergies win; a legacy cloud copy's allergies are dropped, never applied here
      const merged = JSON.parse(keepLocal(c, l, PLATE_BODY) || "null");
      if (!merged || typeof merged !== "object") return c;
      const local = parse(l);
      for (const f of PLATE_ON_DEVICE) { if (local && typeof local === "object" && f in local) merged[f] = local[f]; else delete merged[f]; }
      return JSON.stringify(merged);
    },
  },
  { key: "relish-plates-v1", doc: "plate", field: "built", what: { real: "Plates you built and saved (recipes, not a food log)", cozy: "Your saved plates" } },
  { key: "relish-rotation-v1", doc: "plate", field: "rotation", what: { real: "Your 4-week meal plan (a plan, not a food log)", cozy: "Your month of meals" } },

  // games and checklists
  { key: "relish-play-v1", doc: "games", field: "stickers", three: threeStickers, what: { real: "Arcade stickers and best scores", cozy: "Your sticker book" } },
  { key: "relish-story-v1", doc: "games", field: "garden", three: threeGarden, what: { real: "Your garden and basket", cozy: "Your garden and basket" } },
  { key: "relish.nutcert.v1", doc: "games", field: "certified", three: threeCertified, what: { real: "Your career-route checklists and notes (/certified)", cozy: "Your career checklists" } },

  // Future You
  {
    key: "relish-you-v1", doc: "you", field: "character",
    what: { real: "Future You character and plan (not height, weight, calendar or your note)", cozy: "Your Future You character (never height, weight, calendar or your note)" },
    out: (raw) => without(raw, YOU_LOCAL),
    in: (c, l) => keepLocal(c, l, YOU_LOCAL),
  },

  // the body simulator (a model of digestion, not what you ate)
  { key: "relish.sim", doc: "sim", field: "sim", what: { real: "Body simulator progress", cozy: "Your body-sim progress" } },

  // the guide: its switches, points and certificates (contract: docs/accounts.md, "The guide's keys"), and which intros
  // and tours this reader has already seen, so a second device doesn't replay them
  { key: "relish.guide.v1", doc: "guide", field: "switches", what: pref("The guide's switches") },
  { key: "relish.points.v1", doc: "guide", field: "points", three: (c, l, b) => threeLedger(c, l, b, { deviceId: deviceId() }),
    what: { real: "Nourishment points (points from sensitive articles saved only as an anonymous sum)", cozy: "Your nourishment points" } },
  { key: "relish.certs.v1", doc: "guide", field: "certs", three: (c, l, b) => threeLedger(c, l, b, { deviceId: deviceId() }), what: pref("Certificates you earned") },
  { key: "rl-intro-v1", doc: "guide", field: "intro", what: null },
  { key: "relish.montage.v1", doc: "guide", field: "montage", what: null },
  { key: "relish.tabintro.v1", doc: "guide", field: "tabintro", three: threeSet, what: null },
  { key: "relish.tour.v1", doc: "guide", field: "tour", what: null },
  { key: "relish.xmas.hide", doc: "guide", field: "xmas", what: null },
];
// Never saved, by decision (docs/accounts.md): relish.start (first-visit answers about food feelings and weight),
// relish-experiment-v1 (promised "nothing is sent"), relish-dishes-v1 (a lookup cache), relish.nutcert.plan.* (free-text
// plans), the account plumbing (relish-account*, relish-sync-meta, relish-device), and all sessionStorage (chat, finder
// text). Active mode (relish-active-v1) has its own server copy through /api/active, not this file.
