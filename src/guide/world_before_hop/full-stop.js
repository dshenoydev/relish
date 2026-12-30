// Behaviour "full-stop": hop onto a full stop and sit on it, legs dangling over the line below, kicking idly.
import { FRAME } from "./actor.js";
import { landing } from "../landing.js";
import { torso, pointOn, limb } from "./limbs.js";
import { place } from "./map.js";
import { free, MIN_BODY } from "./room.js";
import { leap } from "./flight.js";
import { inHands } from "./props.js";
import { underside } from "./touch.js";

const NO = "[data-gd-key], a, summary, label, button";
const mix = (a, b, t) => a + (b - a) * t;
const io = (t) => t * t * (3 - 2 * t);

export default {
  name: "full-stop",
  weight: 1,

  /** opts: { in: css selector }. Dots that end a paragraph come first (nothing to their right), big type next. */
  features(map, ctx, opts = {}) {
    const v = map.view, out = [], rg = document.createRange();
    for (const c of map.chars(/\./)) {
      const r = c.rect;
      if (r.top < v.top + 50 || r.bottom > v.bottom - 45 || r.left < v.left + 18 || r.right > v.right - 10) continue;
      const next = c.node.nodeValue[c.i + 1];
      if ((next && !/\s/.test(next)) || c.el.closest(NO) || (opts.in && !c.el.closest(opts.in))) continue;   // not 3.5, not "e.g."
      const block = c.el.closest("p, li, h1, h2, h3, h4, figcaption, blockquote") || c.el;
      rg.selectNodeContents(block);
      const rects = rg.getClientRects(), end = rects[rects.length - 1];
      const last = end && Math.abs(end.right + scrollX - r.right) < 2 && Math.abs(end.top + scrollY - r.top) < 8;
      out.push({ c, map, el: block, score: (last ? 100 : 0) + r.height + Math.random() * 40 });
    }
    return out.sort((a, b) => b.score - a.score);
  },

  plan(f, ctx) {
    const p = place(f.c);
    if (!p) return null;
    const tall = Math.max(MIN_BODY, Math.min(60, p.size * 2.1));
    const cx = (p.ink.left + p.ink.right) / 2;
    if (cx - tall * 0.6 < f.map.view.left || cx + tall * 0.7 > f.map.view.right) return null;   // all of it on the screen
    // blank paper above and to the right of the dot: it may sit and stay. Otherwise a quick sit and away
    const roomy = free(f.map, { left: cx - 4, right: cx + tall * 0.9, top: p.ink.top - tall, bottom: p.ink.bottom + tall * 0.35 });
    return {
      // where it comes from when the real sprite is off screen: the side with room for it
      home: { x: cx + 140 < f.map.view.right - 60 ? cx + 140 : cx - 140, y: p.ink.top - 121 },
      ch: ".", size: p.size, glyph: f.c, cx, half: (p.ink.right - p.ink.left) / 2,
      seat: p.ink.top - 2.5, under: p.ink.bottom, tall, roomy,   // measured: the body's underside sat 3-4 px inside the dot's top edge at +1
      area: { left: cx - tall * 0.5, right: cx + tall * 0.5, top: p.ink.top - tall, bottom: p.ink.bottom + tall * 0.2 },
    };
  },

  bounds(p, ctx) {
    const from = ctx.from || p.home, xs = [p.cx, from.x], ys = [p.seat, from.y];
    return { left: Math.min(...xs) - ctx.cell, right: Math.max(...xs) + ctx.cell, top: Math.min(...ys) - ctx.cell, bottom: Math.max(...ys) + ctx.cell / 2 };
  },

  async run(p, { actor, tween, contact }) {
    const { full } = actor;
    const t = torso(actor.sheet, 0), shut = torso(actor.sheet, 1), open = torso(actor.sheet, 2);
    const small = { w: full.w * (p.tall / full.h), h: p.tall };
    const size = Math.max(3.4, p.tall * 0.1);
    // how far the bottom of the torso is below the centre of the sprite's box, as drawn at this size
    const restX = p.cx + small.w * (p.roomy ? 0.22 : 0.08);
    const low = underside(actor.meta, t.art, { x: restX, ...small }, p.cx);     // the underside right over the dot
    const rest = { x: restX, y: p.seat - low };
    const off = rest.x - p.cx - small.w * 0.08;        // the legs go with the body
    const d = p.roomy ? 1 : 0;
    const home = p.from || p.home;
    let now = { x: home.x, y: home.y, w: full.w, h: full.h };

    // sitting: thighs come forward over the dot, shins hang; `a`, `b` are each leg's swing
    const sit = (s, a, b, art = t, hands = 1) => {
      now = s;
      const leg = (g, fx, swing, dx) => {
        const hip = pointOn(actor, s, art, fx, 0.9);
        const knee = { x: p.cx + off + dx, y: p.seat - size * 0.4 };       // thighs out sideways along the seat: that reads as sitting
        const toe = { x: knee.x + Math.sin(swing) * small.h * 0.36, y: knee.y + Math.cos(swing) * small.h * 0.36 };
        limb(g, art, hip, knee, size);
        limb(g, art, knee, toe, size, 0, true);
      };
      actor.draw({ ...s, art: art.art }, null, {
        over: (g) => {
          leg(g, 0.3, a, -small.w * 0.34);
          leg(g, 0.7, b, small.w * 0.42);
          if (!hands) return;
          inHands(g, actor, s, [[0.08, -1], [0.92, 1]].map(([fx, side]) => {
            const sh = pointOn(actor, s, art, fx, 0.6), end = { x: p.cx + side * (p.half + size * 0.6), y: p.seat + size * 0.3 };
            limb(g, art, sh, end, size, side * -4);   // hands resting beside the seat
            return { ...end, from: sh };
          }));
        },
      });
    };

    // the bottom stays on the dot while the body squashes and settles
    const seated = (sq, rot, dy = 0) => { const box = { x: rest.x, w: small.w * (1 + sq * 0.7), h: small.h * (1 - sq), rot }; return { ...box, y: p.seat - underside(actor.meta, t.art, box, p.cx) + dy }; };
    // 1. hop up and drop onto it from above
    await leap(tween, actor, { x: home.x, y: home.y, w: full.w, h: full.h }, { ...rest, ...small }, { lift: p.tall * 0.9, frame: FRAME.hop, fade: p.from ? "" : "in" });
    sit(seated(-0.1, 0), 0.5, 0.5);                  // the same frame as the touch: seated, not standing through the dot
    contact("land", p.cx, p.seat, 0.45);
    await tween(d ? 450 : 300, (k) => sit(seated(landing(k * (d ? 0.45 : 0.3), 0.45, -0.1).q, 0), 0.9 * (1 - k), -0.5 * (1 - k)));
    // 2. sit: kick idly, breathe, look about, blink
    const linger = d ? 2600 : 150;
    await tween(linger, (k) => {
      const w = k * linger / 1000, ease = Math.min(1, k * 4);
      const blink = d && ((k > 0.3 && k < 0.34) || (k > 0.62 && k < 0.66));
      const look = k > 0.45 && k < 0.8 ? Math.sin((k - 0.45) / 0.35 * Math.PI) : 0;
      sit(seated(0.018 * Math.sin(w * 4), 0.11 * look), Math.sin(w * 6.5) * 0.55 * ease, Math.sin(w * 6.5 + 2.4) * 0.55 * ease, blink ? shut : look > 0.5 ? open : t);
    });
    // 3. a big swing back, then push off
    await tween(d ? 300 : 80, (k) => sit(seated(0.14 * io(k), -0.12 * io(k)), -0.9 * io(k), -0.9 * io(k), open));
    contact("pop", p.cx, p.seat, 0.3);
    await leap(tween, actor, { x: now.x, y: now.y, ...small, rot: now.rot }, { x: home.x, y: home.y, w: full.w, h: full.h }, { lift: 46, frame: FRAME.cheer, rest: FRAME.idle, settle: !!p.from, fade: p.from ? "" : "out" });
  },
};
