// Behaviour "l-slide": hop up onto the tip of a tall stroke (l, b, h, d, k), wobble, slip, hang on to its side and
// scrape down it, land on its seat on the baseline. The stroke's place and height come from the letter's own ink, and
// the letter is drawn in front of the sprite's arm (the same masking as through.js), so it holds on to the real print.
import { FRAME } from "./actor.js";
import { landingScale } from "../landing.js";
import { mix, io, clamp, stem, rig } from "./ledge.js";
import { edged } from "./map.js";
import { free, MIN_BODY } from "./room.js";
import { leapFeet } from "./flight.js";
import { ground, sideSeen } from "./touch.js";

const PREF = { l: 3, L: 1, b: 2, h: 2, k: 2, d: 2, I: 1.2, t: 0.4, 1: 1 };
const MIN_STEM = 17;       // px: a shorter stroke is no slide (body text is about 13)
const RIGHT = "d1";        // the upright is on the right of these

function cardPlan({ map, b, side, margin, el }) {
  const v = map.view;
  const face = side > 0 ? b.right : b.left, top = b.top + 1, base = Math.min(b.bottom - 4, b.top + 150, v.bottom - 50);
  const h = clamp(margin * 1.9, MIN_BODY, 48), tall = base - top;
  if (tall < 66) return null;
  // the edge must be the one seen (no sheet or bar over it), and the paper beside it blank all the way down
  for (const y of [top + 6, base - 4]) {
    const hit = document.elementFromPoint(face - side * 3 - scrollX, y - scrollY);
    if (!hit || (hit !== el && !el.contains(hit))) return null;
  }
  const out = face + side * h * 0.75;
  if (!free(map, { left: Math.min(face, out), right: Math.max(face, out), top: top + 4, bottom: base })) return null;
  return {
    ch: "|", side, h, tall, base, stem: { x0: face, x1: face, top },
    // in a narrow margin it hugs the edge, over the card's own padding
    lean: clamp((margin - 2) / h - 0.4, -0.15, 0.27),                  // the whole body on the screen
    watch: () => { const r = el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; },
    area: { left: Math.min(face, out), right: Math.max(face, out), top: top - h, bottom: base },
    mask: null,
  };
}

export default {
  name: "l-slide",

  /** Tall strokes, best first. opts: { letter, in: css selector, allowKey } */
  features(map, ctx, opts = {}) {
    const v = map.view, mid = ctx.from ? ctx.from.y : (v.top + v.bottom) / 2;
    const size = new Map();
    const sizeOf = (el) => { let s = size.get(el); if (s === undefined) size.set(el, (s = parseFloat(getComputedStyle(el).fontSize))); return s; };
    const letters = map.chars(/[lLbdhkIt1]/)
      .filter((c) => (!opts.letter || c.ch === opts.letter) && (!opts.in || c.el.closest(opts.in)))
      .filter((c) => (opts.allowKey || !c.el.closest("[data-gd-key]")) && !c.el.closest("a, summary, label"))
      .filter((c) => c.rect.top > v.top + 30 && c.rect.bottom < v.bottom - 90 && c.rect.left > v.left + 4 && c.rect.right < v.right - 8 && sizeOf(c.el) >= 22)
      .map((c) => {
        // the sprite hangs beside the stroke: best where that side is a space
        const open = !/\S/.test(c.node.nodeValue[RIGHT.includes(c.ch) ? c.i + 1 : c.i - 1] || "");
        return { ...c, map, entry: c, score: (PREF[c.ch] || 0.5) * sizeOf(c.el) + (open ? 30 : 0) - Math.abs(c.rect.top - mid) / 50 };
      })
      .sort((a, b) => b.score - a.score);
    // the outer edge of a card: big type is only the title, so this is what there is further down the page
    const cards = [];
    for (const b of opts.letter ? [] : map.blocks) {
      if (b.width < 140 || b.top < v.top + 45 || Math.min(b.bottom, v.bottom - 50) - b.top < 70) continue;
      if (b.el.closest("a, summary, label, [data-gd-key]") || (opts.in && !b.el.closest(opts.in)) || !edged(b.el)) continue;
      for (const side of [1, -1]) {
        const margin = side > 0 ? v.right - b.right : b.left - v.left;
        if (margin >= 8 && (b.el.tagName !== "IMG" || sideSeen(b.el, side))) cards.push({ kind: "card", map, b, side, margin, el: b.el, score: margin * 3 + Math.min(150, b.height) + Math.random() * 60 });
      }
    }
    cards.sort((a, b) => b.score - a.score);
    // a few letters first, then cards: the planner only tries the first twelve
    return opts.what === "card" ? cards : [...letters.slice(0, 4), ...cards, ...letters.slice(4)];
  },

  plan(c) {
    if (c.kind === "card") return cardPlan(c);
    const ink = c.map.place(c.entry);
    if (!ink) return null;
    const s = stem(ink);
    if (!s || ink.base - s.top < MIN_STEM) return null;
    const tall = ink.base - s.top;
    const side = RIGHT.includes(ink.ch) ? 1 : -1;
    const h = Math.max(MIN_BODY, Math.min(48, tall * 1.15));
    const face = side < 0 ? s.x0 : s.x1;
    // a tip landing stands on the stroke's top with both feet, about 0.25 h either side of its centre. If the ink under
    // a foot lies lower (an x-height neighbour beside an ascender), that foot would hang 5-7 px over it: not a landing here
    const mid = (s.x0 + s.x1) / 2;
    if (ground(c.map, mid - h * 0.25, mid + h * 0.25, s.top + 2.5, s.top + 16)) return null;
    // the words beside the stroke: it comes down onto their tops, not through them
    const x = face + side * h * 0.27;
    if (x - h * 0.42 < c.map.view.left || x + h * 0.42 > c.map.view.right) return null;
    const below = ground(c.map, x - h * 0.18, x + h * 0.18, s.top + tall * 0.45, ink.base + 2);
    return {
      ch: ink.ch, size: ink.size, glyph: c.entry, stem: s, base: below ? below.y : ink.base, stands: !!below, tall, side, h,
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
    const hang = face + side * H * (p.lean ?? 0.27);             // body just over that face
    const slow = clamp(tall / 55, 1, 1.5);                        // a long way down takes longer
    const home = p.from || { x: -full.w, y: top - 80 };
    const homeSoles = home.y + full.h / 2;
    r.pose({ x: home.x, soles: homeSoles, k: big });
    const hop = async (ax, ay, bx, by, ak, bk, lift, opts) => {
      await leapFeet(tween, { x: ax, feet: ay, w: ak, h: ak }, { x: bx, feet: by, w: bk, h: bk }, { lift, frame: FRAME.hop, ...opts },
        (s) => r.pose({ x: s.x, soles: s.feet, k: s.w, sx: s.sx, sy: s.sy, rot: s.rot, frame: s.frame, alpha: s.alpha }));
      if (by === top) contact("land", p.mask ? cx : cx - side * 8, top, 0.35);   // (in from a card's rounded corner)
    };

    // 1. up onto the tip of the letter
    await hop(home.x, homeSoles, cx, top, big, 1, 30, p.from ? {} : { fade: "in" });
    await tween(50, (t) => r.pose({ x: cx, soles: top, ...landingScale(t * 0.05, 0.35, -0.1) }));
    // 2. tiptoe, arms going
    await tween(50, (t) => {
      const w = Math.sin(t * Math.PI * 4) * (0.08 + 0.2 * t);
      r.pose({ x: cx + w * H * 0.12, soles: top, rot: w, frame: Math.floor(t * 7) % 2 ? FRAME.cheer : FRAME.hop });
    });
    // 3. feet shoot out; a hand catches the side of the stroke
    const caught = top + tall * 0.3;
    await tween(60, (t) => {
      r.pose({ x: mix(cx, hang, io(t)), soles: mix(top, caught, t * t), rot: -side * 0.5 * Math.sin(Math.PI * t * 0.8), frame: FRAME.hop }, t > 0.5 ? p.mask : null);
      if (t === 1) contact("grab", face, Math.max(top + 2, caught - H * 0.2), 0.4);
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
    await leg(caught, stuckAt, 120 * slow, (t) => t * t, 0.9);
    await tween(40, (t) => r.pose({ x: hang, soles: stuckAt + t * 1.2, sx: 0.96, sy: 1.04, rot: side * 0.07, frame: FRAME.blink }, p.mask));
    await tween(130 * slow, (t) => {
      const y = mix(stuckAt + 1.2, base, t * t);
      r.pose({ x: hang, soles: y, sx: 0.92, sy: 1.1, rot: side * 0.05, frame: FRAME.speak }, p.mask, t < 1 ? scrape(y, 1) : null);
      // on the words beside it, this frame; with none there it is still holding the stroke
      if (t === 1) contact(p.stands ? "land" : "grab", p.stands ? face + side * H * 0.27 : face, p.stands ? base : base - 2, 0.8);
    });
    // 5. splat, blink, laugh
    await tween(150, (t) => r.pose({ x: hang + side * 2 * Math.min(1, t * 2), soles: base, ...landingScale(t * 0.15, 0.8, -0.1), frame: FRAME.blink }));
    // 6. leave the words at once
    await hop(hang + side * 2, base, home.x, homeSoles, 1, big, 36, { crouch: false, settle: !!p.from, fade: p.from ? "" : "out" });
  },
};
