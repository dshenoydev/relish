// The sprite's aura: the key words gain a soft light instead of a marker. No box and no marker colour behind the words.
// Three looks behind a preview switch (?aura=lift|halo|ink, or localStorage relish.guide.aura):
//   lift  - a cast shadow under each line rises into place, one light edge sweeps the line once, a warm glow breathes
//   halo  - a warm glow spreads behind each line and breathes slowly
//   ink   - the glow grows out from the touch point, and a few motes of light drift off the first line
// Everything is aria-hidden and pointer-events none, lives inside the sentence's element (the same stacking context as the
// old mark, so it paints above the cards and below the text), and animates only transform, opacity and clip-path.
// The letters themselves get a soft text-shadow through the CSS Custom Highlight API; they are never moved, resized or blurred.

import { lineBoxes, clearMark } from "./mark.js";

export const LOOKS = ["lift", "halo", "ink", "depth", "emboss", "glow3d", "slab", "card"];   // card: a raised card with a cast shadow (30 Dec)   // slab: bolder, crisp 3D (30 Dec)   // depth, emboss, glow3d: 3D candidates (29 Dec)
export const DEFAULT_LOOK = "depth";   // picked 29 Dec from the 1280 px comparison (depth has real stacked steps; the others are flat glows at this size)
const KEY = "relish.guide.aura";
const CLASS = "gd-aura";
const MOTES = 6;

/** The look to paint: ?aura= wins, then the saved choice, then the default. "mark" keeps the previous wash for comparison. */
export function auraLook() {
  try {
    const q = new URLSearchParams(window.location.search).get("aura");
    if (q && (LOOKS.includes(q) || q === "mark")) return q;
    const s = localStorage.getItem(KEY);
    if (s && (LOOKS.includes(s) || s === "mark")) return s;
  } catch { /* no storage */ }
  return DEFAULT_LOOK;
}

/** Remove the aura from its host (and the text-shadow highlight). Host styles are restored by clearMark. */
export function clearAura(host) {
  if (!host) return;
  host.querySelectorAll(`:scope > .${CLASS}`).forEach((n) => n.remove());
  // the card look gives its block some air below (padding, not a move: the text keeps its place); restored here
  if (host.dataset.gdPadB !== undefined) { host.style.paddingBottom = host.dataset.gdPadB; delete host.dataset.gdPadB; }
  if (host.dataset.gdBgB !== undefined) { host.style.background = host.dataset.gdBgB; delete host.dataset.gdBgB; }
  window.CSS?.highlights?.delete("gd-aura");
  delete document.documentElement.dataset.auraLook;
  clearMark(host);
}

/**
 * Paint the aura behind the range.
 * live: the breathing glow runs (not calm, not reduced motion). intro: the arrival (shadow rise, light edge, grow, motes) plays.
 * origin: {x, y} viewport point where the touch happens (the aura spreads from it). colour: the sprite's flavour (cozy world).
 */
export function paintAura(host, range, { look = "halo", live = false, intro = false, origin = null, colour = null } = {}) {
  clearAura(host);
  const boxes = lineBoxes(range, host);
  if (!boxes.length) return null;
  if (getComputedStyle(host).position === "static") { host.dataset.gdPos = host.style.position; host.dataset.gdZ = host.style.zIndex; host.style.position = "relative"; }
  host.dataset.gdMarkHost = "1"; host.style.zIndex = "0";
  if (look === "card") { host.dataset.gdPadB = host.style.paddingBottom; host.style.paddingBottom = "14px"; host.dataset.gdBgB = host.style.background; host.style.background = "transparent"; }

  const layer = document.createElement("div");
  document.documentElement.dataset.auraLook = look;   // the word style reads it (guide.css)
  layer.className = `${CLASS} is-${look}` + (live ? " is-live" : "") + (intro ? " is-intro" : "");
  layer.setAttribute("aria-hidden", "true");
  if (colour) layer.style.setProperty("--gd-aura", colour);
  const cr = host.getBoundingClientRect();
  // origin is a viewport point (as the sprite's touch contract gives it); the layer is positioned inside the host
  const o = origin ? { x: origin.x - cr.left, y: origin.y - cr.top } : null;
  // the glow is a little larger than the letters' line boxes, so the light reads as coming off them
  const padX = 8, padY = 6;

  boxes.forEach((b, i) => {
    const x = b.x - padX, y = b.y - padY, w = b.w + padX * 2, h = b.h + padY * 2;
    const add = (cls, extra = "") => {
      const s = document.createElement("span");
      s.className = cls;
      s.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;animation-delay:${i * 90}ms;${extra}`;
      if (o) { s.style.setProperty("--ox", `${o.x - x}px`); s.style.setProperty("--oy", `${o.y - y}px`); }
      layer.appendChild(s);
      return s;
    };
    if (look === "lift") {
      add("gd-au-shadow");
      add("gd-au-sweep", `animation-delay:${i * 140}ms`);
      add("gd-au-glow", "opacity:.5;");
    } else if (look === "card") { /* one block for the whole passage: drawn once, below */ }
    else add("gd-au-glow");   // halo and ink: one warm glow per line
  });

  // card: one raised block around the whole passage (not a pill per line), with a lit top edge and a cast shadow
  if (look === "card" && boxes.length) {
    const x0 = Math.min(...boxes.map((b) => b.x)) - padX, y0 = Math.min(...boxes.map((b) => b.y)) - padY;
    const x1 = Math.max(...boxes.map((b) => b.x + b.w)) + padX, y1 = Math.max(...boxes.map((b) => b.y + b.h)) + padY;
    const s = document.createElement("span");
    s.className = "gd-au-card";
    s.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;`;
    layer.appendChild(s);
  }

  // ink: the motes drift off the first line, from near the touch point
  if (look === "ink" && boxes.length) {
    const b = boxes[0];
    for (let k = 0; k < MOTES; k++) {
      const m = document.createElement("i");
      m.className = "gd-au-mote";
      const ang = (-100 + k * 32) * Math.PI / 180;
      m.style.cssText = `left:${(o ? o.x : b.x + 8) + k * 9}px;top:${b.y + b.h * 0.3}px;` +
        `--dx:${Math.round(Math.cos(ang) * 26)}px;--dy:${Math.round(Math.sin(ang) * 22 - 14)}px;animation-delay:${k * 110}ms;`;
      layer.appendChild(m);
    }
  }
  host.prepend(layer);

  // the words' own glow: a highlight over the same range, so the letters keep their place and size
  if (window.CSS?.highlights && window.Highlight) CSS.highlights.set("gd-aura", new window.Highlight(range));
  return layer;
}
