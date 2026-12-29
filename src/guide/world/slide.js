// Behaviour "l-slide": hop up onto the tip of a tall stroke (l, b, h, d, k), wobble, slip, hang on to its side and
// scrape down it, land on its seat on the baseline. The stroke's place and height come from the letter's own ink, and
// the letter is drawn in front of the sprite's arm (the same masking as through.js), so it holds on to the real print.
import { FRAME } from "./actor.js";
import { mix, io, stem, rig } from "./ledge.js";

const PREF = { l: 3, L: 1, b: 2, h: 2, k: 2, d: 2, I: 1.2, t: 0.4, 1: 1 };
const MIN_STEM = 17;       // px: a shorter stroke is no slide (body text is about 13)
const RIGHT = "d1";        // the upright is on the right of these

export default {
  name: "l-slide",

  /** Tall strokes, best first. opts: { letter, in: css selector, allowKey } */
  features(map, ctx, opts = {}) {
    const v = map.view, mid = ctx.from ? ctx.from.y : (v.top + v.bottom) / 2;
    const size = new Map();
    const sizeOf = (el) => { let s = size.get(el); if (s === undefined) size.set(el, (s = parseFloat(getComputedStyle(el).fontSize))); return s; };
    return map.chars(/[lLbdhkIt1]/)
      .filter((c) => (!opts.letter || c.ch === opts.letter) && (!opts.in || c.el.closest(opts.in)))
      .filter((c) => (opts.allowKey || !c.el.closest("[data-gd-key]")) && !c.el.closest("a, summary, label"))
      .filter((c) => c.rect.top > v.top + 30 && c.rect.bottom < v.bottom - 90 && c.rect.left > v.left + 4 && c.rect.right < v.right - 8 && sizeOf(c.el) >= 22)
      .map((c) => {
        // the sprite hangs beside the stroke: best where that side is a space
        const open = !/\S/.test(c.node.nodeValue[RIGHT.includes(c.ch) ? c.i + 1 : c.i - 1] || "");
        return { ...c, map, entry: c, score: (PREF[c.ch] || 0.5) * sizeOf(c.el) + (open ? 30 : 0) - Math.abs(c.rect.top - mid) / 50 };
      })
      .sort((a, b) => b.score - a.score);
  },

  plan(c) {
    const ink = c.map.place(c.entry);
    if (!ink) return null;
    const s = stem(ink);
    if (!s || ink.base - s.top < MIN_STEM) return null;
    const tall = ink.base - s.top;
    const side = RIGHT.includes(ink.ch) ? 1 : -1;
    const h = Math.max(30, Math.min(46, tall * 1.15));
    const face = side < 0 ? s.x0 : s.x1;
    return {
      ch: ink.ch, size: ink.size, glyph: c.entry, stem: s, base: ink.base, tall, side, h,
      area: { left: Math.min(face, face + side * h), right: Math.max(face, face + side * h), top: s.top - h, bottom: ink.base },
      mask: { ...ink.mask, splitX: ink.mask.x + ink.mask.w },
    };
  },

  bounds(p, ctx) {
    const x = p.stem.x0, fx = ctx.from?.x ?? x, fy = ctx.from?.y ?? p.base - 160, pad = ctx.cell;
    return { left: Math.min(x, fx) - pad, right: Math.max(x, fx) + pad, top: Math.min(p.stem.top, fy) - pad, bottom: Math.max(p.base, fy) + pad * 0.8 };
  },

  async run(p, { actor, tween, contact, look }) {
    const r = await rig(actor, look, p.h), { full } = actor, H = r.H;
    const big = full.h / H;
    const { stem: s, base, side, tall } = p;
    const top = s.top, cx = (s.x0 + s.x1) / 2;
    const face = side < 0 ? s.x0 : s.x1;                          // the face of the stroke it slides down
    const hang = face + side * H * 0.27;                          // body just over that face
    const home = p.from || { x: -full.w, y: top - 80 };
    const homeSoles = home.y + full.h / 2;
    r.pose({ x: home.x, soles: homeSoles, k: big });
    const hop = (ax, ay, bx, by, ak, bk, ms, lift) => tween(ms, (t) => {
      const u = io(t), q = Math.sin(Math.PI * t);
      r.pose({ x: mix(ax, bx, u), soles: mix(ay, by, u) - q * lift, k: mix(ak, bk, u), sx: 1 - 0.08 * q, sy: 1 + 0.12 * q, rot: 0.14 * q * Math.sign(bx - ax), frame: t < 1 ? FRAME.hop : FRAME.idle });
      if (t === 1 && by === top) contact("land", cx, top, 0.35);  // soles on the tip of the stroke, this frame
    });

    // 1. up onto the tip of the letter
    await hop(home.x, homeSoles, cx, top, big, 1, 560, 30);
    // 2. tiptoe, arms going
    await tween(380, (t) => {
      const w = Math.sin(t * Math.PI * 4) * (0.08 + 0.2 * t);
      r.pose({ x: cx + w * H * 0.12, soles: top, rot: w, frame: Math.floor(t * 7) % 2 ? FRAME.cheer : FRAME.hop });
    });
    // 3. feet shoot out; a hand catches the side of the stroke
    const caught = top + tall * 0.3;
    await tween(170, (t) => {
      r.pose({ x: mix(cx, hang, io(t)), soles: mix(top, caught, t * t), rot: -side * 0.5 * Math.sin(Math.PI * t * 0.8), frame: FRAME.hop }, t > 0.5 ? p.mask : null);
      if (t === 1) contact("grab", face, caught - H * 0.4, 0.4);
    });
    // 4. down it: sticks, slips, sticks, goes. Scrape marks where it rubs
    const scrape = (y, amount) => (g) => {
      g.strokeStyle = `rgba(150,110,60,${0.75 * amount})`; g.lineWidth = 1.2; g.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const yy = y - H * (1.02 + 0.17 * i), x = face + side * (1.5 + (i % 2) * 2);
        g.beginPath(); g.moveTo(x, yy); g.lineTo(x + side * 2.5, yy - 4 - 2 * i); g.stroke();
      }
    };
    const leg = async (from, to, ms, ease, shiver) => tween(ms, (t) => {
      const y = mix(from, to, ease(t));
      r.pose({ x: hang + Math.sin(t * 40) * shiver, soles: y, sx: 0.94, sy: 1.07, rot: side * 0.07, frame: FRAME.idle }, p.mask, scrape(y, shiver > 0.3 ? 1 : 0.4));
    });
    const stuckAt = top + tall * 0.58;
    await leg(caught, stuckAt, 250, (t) => t * t, 0.9);
    await tween(200, (t) => r.pose({ x: hang, soles: stuckAt + t * 1.2, sx: 0.96, sy: 1.04, rot: side * 0.07, frame: FRAME.blink }, p.mask));
    await tween(210, (t) => {
      const y = mix(stuckAt + 1.2, base, t * t);
      r.pose({ x: hang, soles: y, sx: 0.92, sy: 1.1, rot: side * 0.05, frame: FRAME.speak }, p.mask, t < 1 ? scrape(y, 1) : null);
      if (t === 1) contact("land", face + side * 3, base, 0.8);   // on the baseline, this frame
    });
    // 5. splat, blink, laugh
    await tween(280, (t) => {
      const k = Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * 0.3);
      r.pose({ x: hang + side * 2 * t, soles: base, sx: 1 + 0.3 * k, sy: 1 - 0.32 * k, frame: FRAME.blink });
    });
    await tween(330, (t) => r.pose({ x: hang + side * 2, soles: base - Math.abs(Math.sin(t * Math.PI * 2)) * 5, frame: FRAME.cheer }));
    // 6. leave the words at once
    await hop(hang + side * 2, base, home.x, homeSoles, 1, big, 500, 44);
  },
};
