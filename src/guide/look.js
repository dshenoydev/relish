// The reader's own guide: body and costume, kept on this device. When accounts sync, these are the fields:
//   guideLook: { body, costume, picked } where picked is true only when the reader chose the body themselves
//   guideRegion: "auto" | "india" | "america" | "other"   (localStorage keys relish.guide.look, relish.guide.region)
//   guideMode: "on" | "off"   guideVoice: boolean   (localStorage keys relish.guide, relish.guide.voice)
// Nothing is locked behind points.
//
// Region sets only the STARTING body. It is a place, not an identity: "auto" reads the browser's time zone (no location
// request, no address lookup) and nothing about the reader is inferred. A body the reader picked always wins.
import { BODIES, COSTUMES } from "./Sprite.jsx";

export const LOOK = "relish.guide.look";
export const LOOK_EVENT = "relish-guide-look";
export const REGION = "relish.guide.region";
export const FAMILY = { cardamom: "Spices", staranise: "Spices", turmeric: "Spices", cinnamon: "Spices", cumin: "Spices", mustard: "Spices", chilli: "Spices", clove: "Spices", vanilla: "Spices", peppercorn: "Spices", laddoo: "Sweets", jalebi: "Sweets", mochi: "Sweets", samosa: "Snacks", popcorn: "Snacks", pretzel: "Snacks" };
export const NAMES = { cardamom: "Cardamom", staranise: "Star anise", turmeric: "Turmeric", cinnamon: "Cinnamon", cumin: "Cumin", mustard: "Black mustard", chilli: "Dried chilli", clove: "Clove", vanilla: "Vanilla", peppercorn: "Black peppercorn", laddoo: "Laddoo", jalebi: "Jalebi", mochi: "Mochi", samosa: "Samosa", popcorn: "Popcorn", pretzel: "Pretzel" };

// the starting body for each region (only used until the reader picks one)
export const START = { india: "cardamom", america: "cinnamon", other: "cardamom" };
export const REGIONS = [
  { id: "auto", label: "My time zone" },
  { id: "india", label: "India" },
  { id: "america", label: "America" },
  { id: "other", label: "Somewhere else" },
];
export const REGION_NAMES = { india: "India", america: "America", other: "elsewhere" };

// US time zones (IANA names); the rest of America's zones are "other" on purpose: a rough guess is worse than none
const US_ZONES = new Set([
  "America/New_York", "America/Detroit", "America/Chicago", "America/Denver", "America/Boise", "America/Phoenix",
  "America/Los_Angeles", "America/Anchorage", "America/Juneau", "America/Sitka", "America/Yakutat", "America/Nome",
  "America/Adak", "America/Metlakatla", "Pacific/Honolulu",
]);
export function regionFromZone(zone = "") {
  if (zone === "Asia/Kolkata" || zone === "Asia/Calcutta") return "india";
  if (US_ZONES.has(zone) || zone.startsWith("America/Indiana/") || zone.startsWith("America/Kentucky/") || zone.startsWith("America/North_Dakota/")) return "america";
  return "other";
}
export function detectRegion() {
  try { return regionFromZone(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { return "other"; }
}
export function getRegionChoice() {
  try { const v = localStorage.getItem(REGION); return ["india", "america", "other"].includes(v) ? v : "auto"; } catch { return "auto"; }
}
export function effectiveRegion() { const c = getRegionChoice(); return c === "auto" ? detectRegion() : c; }
export function setRegionChoice(id) {
  try { if (id === "auto") localStorage.removeItem(REGION); else localStorage.setItem(REGION, id); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(LOOK_EVENT, { detail: getLook() }));
}

export function getLook() {
  const start = BODIES.includes(START[effectiveRegion()]) ? START[effectiveRegion()] : "cardamom";
  try {
    const v = JSON.parse(localStorage.getItem(LOOK) || "{}");
    const picked = v.picked === true && BODIES.includes(v.body);
    return { body: picked ? v.body : start, costume: COSTUMES.includes(v.costume) ? v.costume : "none", picked };
  } catch { return { body: start, costume: "none", picked: false }; }
}
export function setLook(look) {
  // only a body the reader chose is stored as chosen; a costume-only change keeps the region's body open
  const out = { body: look.body, costume: look.costume, picked: look.picked === true };
  try { localStorage.setItem(LOOK, JSON.stringify(out)); } catch { /* private mode: lasts for this page */ }
  window.dispatchEvent(new CustomEvent(LOOK_EVENT, { detail: out }));
}
export function surprise(cur) {
  let n;
  do n = { body: BODIES[Math.floor(Math.random() * BODIES.length)], costume: COSTUMES[Math.floor(Math.random() * COSTUMES.length)] };
  while (cur && n.body === cur.body && n.costume === cur.costume && BODIES.length * COSTUMES.length > 1);
  return { ...n, picked: true };
}
