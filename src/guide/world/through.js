// Behaviour "through-o": crawl through a letter's counter and out the other side; sometimes get stuck and pop free.
// A behaviour is { name, features(map, ctx, opts), plan(candidate, ctx, opts), run(plan, io) } (see DESIGN.md).
import { glyph, fontOf } from "./glyphs.js";
import { getMap } from "./map.js";
import { warmRig } from "./ledge.js";
import { ground, solesOf } from "./touch.js";
import { FRAME } from "./actor.js";
import { landing } from "../landing.js";

const PREF = { O: 3, o: 2.6, 0: 2.2, D: 1.8, p: 1.5, b: 1.5, d: 1.5, q: 1.4, a: 1.2, e: 1, g: 1, P: 1, 8: 1, 6: 0.8, 9: 0.8, R: 0.6, Q: 1.6 };
const MIN_HOLE = 4;          // px: a smaller hole cannot be seen being crawled through
const MIN_TALL = 9;          // px: the squeezed body is never shorter than about 8, so a lower hole does not fit it

const mix = (a, b, t) => a + (b - a) * t;
const io3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const back = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export default {
  name: "through-o",

  /** Letters with a hole that may be used, best first. opts: { letter, in: css selector, allowKey } */
  features(map, ctx, opts = {}) {
    const styles = new Map(), out = [];
    const mid = ctx.from ? ctx.from.y : (map.view.top + map.view.bottom) / 2;
    const list = map.glyphs
      .filter((c) => (!opts.letter || c.ch === opts.letter) && (!opts.in || c.el.closest(opts.in)))
      .filter((c) => opts.allowKey || !c.el.closest("[data-gd-key], a, summary, label"))      // never the sentence being read, never something to tap
      .filter((c) => c.rect.top > map.view.top + 4 && c.rect.bottom < map.view.bottom - 90 && c.rect.left > map.view.left + 2 && c.rect.right < map.view.right - 30);
    for (const c of list) {
      let st = styles.get(c.el);
      if (!st) styles.set(c.el, (st = fontOf(getComputedStyle(c.el))));
      c.font = st;
      c.score = (PREF[c.ch] || 0.5) * st.size - Math.abs(c.rect.top - mid) / 60;
    }
    return list.filter((c) => c.score > 0 || opts.letter).sort((a, b) => b.score - a.score);
  },

  /** Turn a candidate into geometry, or null if this letter will not do (hole too small, text moved, covered). */
  plan(c, ctx, opts = {}) {
    const ch = c.font.transform === "uppercase" ? c.ch.toUpperCase() : c.font.transform === "lowercase" ? c.ch.toLowerCase() : c.ch;
    const g = glyph(ch, c.font);
    const hole = g.holes[0];
    if (!hole || Math.min(hole.x1 - hole.x0, hole.y1 - hole.y0) < MIN_HOLE) return null;
    const r = c.rect;
    // a transformed or letter-spaced box whose size does not match the glyph is not something we can line a mask up with
    if (r.width < g.adv * 0.85 || r.width > g.adv * 1.4) return null;
    const hit = document.elementFromPoint(r.left - window.scrollX + r.width / 2, r.top - window.scrollY + r.height / 2);
    if (!hit || (hit !== c.el && !c.el.contains(hit) && !hit.contains(c.el))) return null;    // something lies over it
    const ox = r.left, base = r.top + (r.height - g.asc - g.desc) / 2 + g.asc;
    const h = { x0: ox + hole.x0, x1: ox + hole.x1, y0: base + hole.y0, y1: base + hole.y1, cx: ox + hole.cx, cy: base + hole.cy };
    const stuck = opts.stuck ?? Math.random() < 0.34;
    if (h.y1 - h.y0 < MIN_TALL) return null;
    // where it stands: the highest ink over the letter's middle, which its feet rest on
    const top = ground(getMap(), h.cx - 6, h.cx + 6, base + g.box.y0 - 6, h.y0);
    if (!top) return null;
    return {
      top: top.y, topX: top.x,
      ch, size: c.font.size, glyph: c, hole: h, base, stuck,
      mask: { ink: g.ink.canvas, x: ox + g.ink.x, y: base + g.ink.y, w: g.ink.w, h: g.ink.h, splitX: h.cx },
      left: r.left, right: r.right,
    };
  },

  /** The box of the document the act needs. */
  bounds(p, ctx) {
    const xs = [p.left, p.right, ctx.from?.x ?? p.left], ys = [p.hole.cy, ctx.from?.y ?? p.hole.cy - 120];
    const pad = ctx.cell;
    return { left: Math.min(...xs) - pad, right: Math.max(...xs) + pad * 1.4, top: Math.min(...ys) - pad * 1.6, bottom: Math.max(...ys) + pad * 0.8 };
  },

  async run(p, { actor, tween, contact, look }) {
    const study = await warmRig(look, actor.meta);
    const { full } = actor, h = p.hole, hw = h.x1 - h.x0, hh = h.y1 - h.y0;
    const thin = { h: Math.min(hh * 0.9, Math.max(8, hh * 0.82)), w: Math.max(12, hh * 0.9, hw * 1.9) };   // putty: fits the hole; a floor so body text still shows it
    const dir = 1;                                                       // left to right: in behind the left stroke, out over the right one
    const mouth = { x: p.left - thin.w * 0.42, y: h.cy };
    const exit = { x: p.right + thin.w * 0.55, y: h.cy };
    const home = p.from;
    const start = home || { x: -full.w, y: h.cy - 60 };
    const small = { w: full.w * 0.5, h: full.h * 0.5 };
    // the landing is on top of the letter itself: soles on its ink
    const stand = (frame, k = 1) => p.top - solesOf(study, actor.meta, frame, small.h * k);
    const perch = { x: h.cx };
    let now = { x: start.x, y: start.y, w: full.w, h: full.h, rot: 0, frame: FRAME.idle };
    const show = (s, behind) => { now = { ...now, rot: 0, ...s }; actor.draw(now, behind ? p.mask : null); };
    const hop = (from, to, ms, size0, size1, lift, frame) => tween(ms, (t) => {
      const u = io3(t), s = Math.sin(Math.PI * t);
      show({ x: mix(from.x, to.x, u), y: mix(from.y, to.y, u) - s * lift, w: mix(size0.w, size1.w, u) * (1 - 0.1 * s), h: mix(size0.h, size1.h, u) * (1 + 0.14 * s), rot: 0.18 * s * Math.sign(to.x - from.x), frame });
    });

    // 1. hop down beside the letter and take a look
    await hop(start, { x: perch.x, y: stand(FRAME.hop) }, 360, full, small, 46, FRAME.hop);
    contact("land", p.topX, p.top, 0.6);
    await tween(340, (t) => { const { q } = landing(t * 0.34, 0.6); show({ x: perch.x, y: stand(FRAME.idle, 1 - q), w: small.w * (1 + q * 0.6), h: small.h * (1 - q), frame: FRAME.idle }); });
    // 2. squeeze down to the size of the hole, at its mouth
    const at = { x: now.x, y: now.y };
    await tween(150, (t) => {
      const u = io3(t);
      show({ x: mix(at.x, mouth.x, u), y: mix(at.y, mouth.y, u), w: mix(small.w, thin.w * 0.8, u), h: mix(small.h, thin.h * 1.06, u), rot: Math.sin(t * 14) * 0.08 * (1 - t), frame: FRAME.blink }, true);
    });
    // 3. through. An inchworm: stretch forward, gather up
    const crawl = (a, b, ms, beats) => tween(ms, (t) => {
      const beat = Math.sin(t * Math.PI * beats), u = t - Math.sin(t * Math.PI * beats * 2) / (Math.PI * beats * 2.6);
      show({ x: mix(a, b, u), y: h.cy, w: thin.w * (1 + 0.22 * beat * beat), h: thin.h * (1 - 0.06 * beat * beat), frame: FRAME.hop }, true);
    });
    const middle = h.cx + thin.w * 0.04;
    if (p.stuck) {
      await crawl(mouth.x, middle, 130, 1);
      contact("bump", h.x1, h.cy, 0.4, null, "right");
      await tween(30, () => show({ x: middle, y: h.cy, w: thin.w * 0.8, h: thin.h * 1.06, frame: FRAME.blink }, true));
      // wriggle: harder each time, going nowhere
      await tween(170, (t) => {
        const a = 0.4 + 0.6 * t, k = Math.sin(t * 17);
        show({ x: middle + k * hw * 0.11 * a, y: h.cy + Math.sin(t * 47) * 0.8 * a, w: thin.w * (1 + 0.16 * k * a), h: thin.h * (1 - 0.07 * k * a), rot: Math.sin(t * 25) * 0.2 * a, frame: t > 0.55 ? FRAME.speak : FRAME.blink }, true);
      });
      // a big strain: the front half stretches away while the back stays put
      await tween(90, (t) => { const u = t * t; show({ x: middle + thin.w * 0.3 * u, y: h.cy, w: thin.w * (1 + 0.6 * u), h: thin.h * (1 - 0.14 * u), frame: FRAME.blink }, true); });
      contact("pop", h.x1, h.cy, 1, null, "left");
      const from = now.x;
      await tween(70, (t) => show({ x: mix(from, exit.x + thin.w * 0.5 * dir, t), y: h.cy, w: thin.w * (1.6 - 0.6 * t), h: thin.h, rot: 0.1 * t, frame: FRAME.cheer }, t < 0.45));
    } else {
      await crawl(mouth.x, exit.x, 420, 2);
    }
    // 4. out: spring back to shape, then leave the words at once
    const out = { x: now.x, y: now.y };
    await tween(90, (t) => {
      const u = back(t);
      show({ y: mix(out.y, stand(FRAME.cheer), Math.min(1, t * 1.0)), x: mix(out.x, h.cx, io3(t)), w: mix(thin.w, small.w, u), h: mix(thin.h, small.h, u), frame: FRAME.cheer });
    });
    contact("land", p.topX, p.top, p.stuck ? 0.9 : 0.5);
    const on = { x: now.x };                                             // take the weight before jumping off
    await tween(150, (t) => { const { q } = landing(t * 0.15, p.stuck ? 0.9 : 0.5); show({ x: on.x, y: stand(FRAME.cheer, 1 - q), w: small.w * (1 + q * 0.6), h: small.h * (1 - q), frame: FRAME.cheer }); });
    await hop({ x: now.x, y: now.y }, home || { x: -full.w, y: h.cy - 40 }, 320, small, full, 62, FRAME.hop);
  },
};
