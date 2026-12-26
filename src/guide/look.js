// The reader's own guide: body and costume, kept on this device. When accounts sync, these are the fields:
//   guideLook: { body: "cardamom" | "staranise" | "turmeric" | "laddoo" | "jalebi" | "mochi" | "samosa" | "popcorn" | "pretzel", costume: "none" | "boxing" | "climbing" | "swimming" | ... }
//   guideMode: "on" | "off"   guideVoice: boolean   (localStorage keys relish.guide.look, relish.guide, relish.guide.voice)
// Nothing is locked behind points.
import { BODIES, COSTUMES } from "./Sprite.jsx";

export const LOOK = "relish.guide.look";
export const LOOK_EVENT = "relish-guide-look";
export const FAMILY = { cardamom: "Spices", staranise: "Spices", turmeric: "Spices", laddoo: "Sweets", jalebi: "Sweets", mochi: "Sweets", samosa: "Snacks", popcorn: "Snacks", pretzel: "Snacks" };
export const NAMES = { cardamom: "Cardamom", staranise: "Star anise", turmeric: "Turmeric", laddoo: "Laddoo", jalebi: "Jalebi", mochi: "Mochi", samosa: "Samosa", popcorn: "Popcorn", pretzel: "Pretzel", none: "Just me", boxing: "Boxing", climbing: "Climbing", swimming: "Swimming" };

export function getLook() {
  try {
    const v = JSON.parse(localStorage.getItem(LOOK) || "{}");
    return { body: BODIES.includes(v.body) ? v.body : "cardamom", costume: COSTUMES.includes(v.costume) ? v.costume : "none" };
  } catch { return { body: "cardamom", costume: "none" }; }
}
export function setLook(look) {
  try { localStorage.setItem(LOOK, JSON.stringify(look)); } catch { /* private mode: lasts for this page */ }
  window.dispatchEvent(new CustomEvent(LOOK_EVENT, { detail: look }));
}
export function surprise(cur) {
  let n;
  do n = { body: BODIES[Math.floor(Math.random() * BODIES.length)], costume: COSTUMES[Math.floor(Math.random() * COSTUMES.length)] };
  while (cur && n.body === cur.body && n.costume === cur.costume && BODIES.length * COSTUMES.length > 1);
  return n;
}
