// Shared by dangle.js, tightrope.js and peek.js: the drawn edges near the screen (rules, card and picture edges), the
// blank paper beside them, and a small puppet (torso in the chosen skin and costume, plus posable arms and legs).
// Not a behaviour: no default export. It only reads the page.
import { FRAME } from "./actor.js";
import { torso, pointOn, limb } from "./limbs.js";
import { free } from "./room.js";
import { inHands } from "./props.js";
import { leap } from "./flight.js";

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const io = (t) => t * t * (3 - 2 * t);
export const NO = "[data-gd-key], a, summary, label, button, gl-t, .gl-term, .gd-layer, .gd-bar, nav, header.rl-top";

const inked = (c) => c !== "transparent" && !/,\s*0\)$/.test(c);
const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const pageColour = () => [document.body, document.documentElement].map((e) => getComputedStyle(e).backgroundColor).find(inked) || "rgb(255,255,255)";
// a filled box in (nearly) the page's own colour has no edge to see
const stands = (c) => inked(c) && rgb(c).reduce((n, v, i) => n + Math.abs(v - rgb(pageColour())[i]), 0) > 12;

// a picture whose top or bottom strip, as shown, is nearly the colour of the page has no edge the eye can see: nothing
// to stand on or hide behind there
function pictureEdges(img) {
  const none = { over: false, under: false };
  if (!img.complete || !img.naturalWidth) return none;
  try {
    const nw = img.naturalWidth, nh = img.naturalHeight, W = img.clientWidth, H = img.clientHeight, fit = getComputedStyle(img).objectFit;
    // a letterboxed picture does not reach its box's edges
    if (fit !== "cover" && Math.abs(W / H - nw / nh) > 0.03 && fit !== "fill") return none;
    const scale = fit === "cover" ? Math.max(W / nw, H / nh) : W / nw;
    const sw = fit === "cover" ? W / scale : nw, sh = fit === "cover" ? H / scale : nh, sx = (nw - sw) / 2, sy = (nh - sh) / 2;
    const c = document.createElement("canvas"); c.width = 32; c.height = 1;
    const g = c.getContext("2d", { willReadFrequently: true });
    const bg = rgb(pageColour()), strip = 4 * sh / H;
    const differs = (from) => {
      g.fillStyle = pageColour(); g.fillRect(0, 0, 32, 1);
      g.drawImage(img, sx, from, sw, strip, 0, 0, 32, 1);
      const d = g.getImageData(0, 0, 32, 1).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 36) n++;
      return n > 22;
    };
    return { over: differs(sy), under: differs(sy + sh - strip) };
  } catch { return none; }
}

/** Rules and the edges of cards and pictures near the screen: { el, left, right, top, bottom (document px), over, under }.
 *  `over`: its top edge can be seen; `under`: its bottom edge can. */
export function edgesOf(map) {
  const v = map.view, out = [];
  for (const el of document.querySelectorAll("main :is(hr, img, figure, details, section, aside, article, ul, li, div, table, blockquote, h1, h2, h3)")) {
    const r = el.getBoundingClientRect();
    const left = r.left + scrollX, right = r.right + scrollX, top = r.top + scrollY, bottom = r.bottom + scrollY;
    if (r.width < 100 || bottom < v.top + 40 || top > v.bottom - 30 || el.closest(NO)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || +cs.opacity === 0 || (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) continue;
    const pic = el.tagName === "IMG" ? pictureEdges(el) : null;
    const shadow = (cs.boxShadow.match(/(rgba?|color|oklch|oklab)\([^)]*\)/g) || []).some(inked);
    const card = shadow || (!pic && stands(cs.backgroundColor) && parseFloat(cs.borderTopLeftRadius) > 0);
    const over = card || pic?.over || el.tagName === "HR" || (parseFloat(cs.borderTopWidth) > 0 && inked(cs.borderTopColor));
    const under = card || pic?.under || el.tagName === "HR" || (parseFloat(cs.borderBottomWidth) > 0 && inked(cs.borderBottomColor));
    if (over || under) out.push({ el, left, right, top, bottom, over, under });
  }
  return out;
}

/** The widest stretch of [x0, x1] with no words between y0 and y1: [from, to], or null if narrower than `min`. */
export function blank(map, x0, x1, y0, y1, min) {
  let best = null, from = null;
  // floating buttons and bars outside the page's text have words on them too (room.js looks inside main only)
  const floats = [...document.querySelectorAll("button, summary, a[class*='btn'], .gd-bar")].filter((e) => !e.closest("main")).map((e) => e.getBoundingClientRect())
    .filter((q) => q.width && q.bottom + scrollY > y0 && q.top + scrollY < y1);
  for (let x = x0; x < x1; x += 8) {
    const to = Math.min(x1, x + 8);
    if (free(map, { left: x - 1, right: to + 1, top: y0, bottom: y1 }) && !floats.some((q) => q.right + scrollX > x - 4 && q.left + scrollX < to + 4)) {
      from ??= x;
      if (!best || to - from > best[1] - best[0]) best = [from, to];
    } else from = null;
  }
  return best && best[1] - best[0] >= min ? best : null;
}

/** Is this document point really on `el` (not under a sheet or a floating bar)? */
export function seen(el, x, y) {
  const hit = document.elementFromPoint(x - scrollX, y - scrollY);
  return !!hit && (el === hit || el.contains(hit));
}

export const watchOf = (el) => () => { const r = el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; };

/** The puppet at `tall` px: draw(state, { face, arms, legs, clear, extra }). arms/legs are [left, right] end points
 *  (document px); `clear` erases the body inside a rectangle (it is behind that card), before the limbs are drawn. */
export function puppet(actor, tall) {
  const faces = {};
  for (const [name, frame] of Object.entries(FRAME)) faces[name] = torso(actor.sheet, frame);
  const small = { w: actor.full.w * (tall / actor.full.h), h: tall };
  const size = Math.max(3.4, tall * 0.1);
  const at = (s, fx, fy, face = "idle") => pointOn(actor, s, faces[face], fx, fy);
  let last = null;
  function draw(s, { face = "idle", arms, legs, clear, grips, extra } = {}) {
    const t = faces[face];
    last = s;
    // no arms asked for (standing after a drop): something in a hand still needs a hand to be in
    if (!arms && grips === undefined && actor.sheet.held) arms = [0, 1].map((i) => at(s, i ? 1.04 : -0.04, 0.74, face));
    actor.draw({ ...s, art: t.art }, null, {
      over: (g) => {
        if (clear) {
          g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
          g.beginPath(); g.roundRect(clear.x, clear.y, clear.w, clear.h, clear.r || 0); g.fill(); g.restore();
        }
        // a body out in the open always has legs: short ones hanging from its own hips when the act gives none
        if (legs === undefined && !clear) legs = [0, 1].map((i) => { const hip = at(s, i ? 0.66 : 0.34, 0.9, face); return { x: hip.x, y: hip.y + tall * 0.17 }; });
        legs?.forEach((end, i) => end && limb(g, t, at(s, i ? 0.66 : 0.34, 0.9, face), end, size, i ? -2 : 2, true));
        const shoulder = (i) => at(s, i ? 0.88 : 0.12, 0.56, face);
        arms?.forEach((end, i) => end && limb(g, t, shoulder(i), end, size, end.bend ?? (i ? 4 : -4)));
        inHands(g, actor, s, [0, 1].map((i) => { const end = arms?.[i] || grips?.[i]; return end ? { ...end, from: shoulder(i) } : null; }));
        extra?.(g, t);
      },
    });
  }
  return { draw, small, size, at, get last() { return last; } };
}

/** A jump between two places (flight.js). settle: it is the last one, so land it properly. */
export function hop(actor, tween, a, b, lift, frame = FRAME.hop, opts = {}) {
  return leap(tween, actor, a, b, { lift, frame, ...opts });
}

/** Little marks beside the head: "!" for a fright, "hee" for a giggle. */
export function say(g, text, x, y, colour, k = 1) {
  g.save(); g.globalAlpha = Math.min(1, Math.sin(Math.PI * k) * 1.8);
  g.font = "700 12px system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = colour;
  g.fillText(text, x, y - 4 * k);
  g.restore();
}
