// Behaviour "climb": up the upright of a tall letter, or up the edge of a card. Grip, scrabble (and one slip), reach the
// top, enjoy it, hop home. Hands and feet stay on the edge while the body moves, which is what reads as climbing.
import { FRAME } from "./actor.js";
import { landing } from "../landing.js";
import { torso, pointOn, limb } from "./limbs.js";
import { place, edged } from "./map.js";
import { warmRig } from "./ledge.js";
import { solesOf, leftInk, sideSeen } from "./touch.js";
import { free, MIN_BODY } from "./room.js";
import { leap, G } from "./flight.js";
import { inHands } from "./props.js";

const STEMS = /[lhbkHIBDEFKLMNPR]/;       // an upright on the left side, which is the side it climbs
const NO = "[data-gd-key], a, summary, label, button";
const mix = (a, b, t) => a + (b - a) * t;
const io = (t) => t * t * (3 - 2 * t);

export default {
  name: "climb",
  weight: 1,

  /** opts: { what: "letter" | "card", in: css selector } */
  features(map, ctx, opts = {}) {
    const v = map.view, out = [];
    if (opts.what !== "card") {
      for (const c of map.chars(STEMS)) {
        const r = c.rect;
        if (r.height < 30 || r.top < v.top + 40 || r.bottom > v.bottom - 70 || r.left < v.left + 14 || r.right > v.right - 24) continue;
        if (c.el.closest(NO) || (opts.in && !c.el.closest(opts.in))) continue;
        const first = c.i === 0 || /\s/.test(c.node.nodeValue[c.i - 1]);      // room beside the first letter of a word
        out.push({ kind: "letter", map, c, el: c.el, score: r.height + (first ? 30 : 0) + (r.left < v.left + 40 ? 25 : 0) + Math.random() * 25 });
      }
    }
    if (opts.what !== "letter") {
      for (const b of map.blocks) {
        const low = Math.min(b.bottom, v.bottom - 30);
        if (b.width < 140 || low - b.top < 70 || b.top < v.top + 45) continue;
        if (b.el.closest("a, summary, [data-gd-key]") || (opts.in && !b.el.closest(opts.in)) || !edged(b.el)) continue;
        // either edge: -1 it hangs left of the card, 1 right of it. The roomier margin first
        for (const side of [1, -1]) {
          const margin = side > 0 ? v.right - b.right : b.left - v.left;
          if (margin >= 14 && (!opts.side || opts.side === side) && (b.el.tagName !== "IMG" || sideSeen(b.el, side))) out.push({ kind: "card", map, b, side, margin, el: b.el, score: 60 + Math.random() * 60 + (side > 0 ? 5 : 0) });
        }
      }
    }
    return out.sort((a, b) => b.score - a.score);
  },

  plan(f, ctx) {
    const ratio = 0.78;       // sprite width / height, near enough for placing
    if (f.kind === "letter") {
      const p = place(f.c);          // traced here, so only the few letters actually tried are rasterised
      if (!p) return null;
      const h = p.ink.bottom - p.ink.top;
      if (h < 20) return null;
      const tall = Math.max(MIN_BODY, Math.min(56, h * 1.15));
      const edge = leftInk(p, (p.ink.top + p.ink.bottom) / 2), wide = tall * ratio;
      // it hangs here for seconds: only beside blank paper, and at most a third of it off the screen
      if (edge - wide * 0.92 < f.map.view.left + 2 || !free(f.map, { left: edge - wide * 0.9, right: edge - 2, top: p.ink.top - tall * 0.1, bottom: p.ink.bottom })) return null;
      const perch = leftInk(p, p.ink.top + 2) + 2;
      const face = (y) => leftInk(p, y);
      return {
        what: "letter", hx: edge - wide * 0.4, home: { x: Math.max(f.map.view.left + 70, edge - 120), y: p.ink.top - 80 },
        stand: free(f.map, { left: perch - wide / 2, right: perch + wide / 2, top: p.ink.top - tall - 7, bottom: p.ink.top - 2 }), ch: p.ch, size: p.size, glyph: f.c, edge, foot: p.ink.bottom, top: p.ink.top,
        tall, wide, perch, face,
        area: { left: p.ink.left - tall, right: p.ink.right + 8, top: p.ink.top - tall, bottom: p.ink.bottom },
      };
    }
    const { b, side, margin } = f, v = { bottom: scrollY + innerHeight };
    // no more than about a third of it off a narrow margin
    const tall = Math.max(MIN_BODY, Math.min(52, margin * 1.9)), edge = side < 0 ? b.left + 1 : b.right - 1;
    const uncovered = (y) => { const hit = document.elementFromPoint(edge - side * 3 - scrollX, y - scrollY); return !!hit && (hit === b.el || b.el.contains(hit)); };
    // start no lower than the card can be seen: a sheet or a floating bar may lie over its foot
    let foot = Math.min(b.bottom, v.bottom - 30, b.top + 190);
    while (foot - b.top >= 70 && !uncovered(foot + 8)) foot -= 14;
    if (foot - b.top < 70 || !uncovered(b.top + 6)) return null;
    const wide = tall * ratio;
    // the whole body on the screen: in a narrow margin it hangs partly over the card's own padding
    const half = wide / 2, hx = side > 0 ? Math.min(edge + wide * 0.4, scrollX + document.documentElement.clientWidth - half - 2) : Math.max(edge - wide * 0.4, scrollX + half + 2);
    if ((hx - edge) * side < -wide * 0.12) return null;     // (never mostly on top of the card)
    const out = hx + side * half, perch = edge - side * 24;
    if (!free(f.map, { left: Math.min(out, hx - side * half), right: Math.max(out, hx - side * half), top: b.top - tall * 0.1, bottom: foot })) return null;
    const round = parseFloat(getComputedStyle(b.el).borderTopLeftRadius) || 0;
    return {
      round: Math.min(round, 24),
      stand: free(f.map, { left: perch - wide / 2, right: perch + wide / 2, top: b.top - tall - 7, bottom: b.top - 2 }),
      what: "card", hx, home: { x: edge - side * 120, y: b.top - 80 }, side, edge, foot, top: b.top, tall, wide, perch,
      watch: () => { const r = b.el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; },
      area: { left: Math.min(edge + side * tall * 0.7, edge - side * 40), right: Math.max(edge + side * tall * 0.7, edge - side * 40), top: b.top - tall, bottom: foot },
    };
  },

  bounds(p, ctx) {
    const from = ctx.from || p.home, xs = [p.edge - p.tall, p.perch + p.tall, from.x], ys = [p.top - p.tall * 2, p.foot, from.y];
    return { left: Math.min(...xs) - ctx.cell / 2, right: Math.max(...xs) + ctx.cell / 2, top: Math.min(...ys) - ctx.cell, bottom: Math.max(...ys) + ctx.cell / 2 };
  },

  async run(p, { actor, tween, contact, look }) {
    const { full } = actor;
    const study = await warmRig(look, actor.meta);
    const onTop = (frame, h) => p.top - solesOf(study, actor.meta, frame, h);        // centre of the body, soles on the top
    const face = p.face || (() => p.edge);
    const grip = p.top + Math.max(1, (p.round || 0) * 0.6);      // the highest a hand can hold: below a rounded corner
    const t = torso(actor.sheet, 0), shut = torso(actor.sheet, 1), glad = torso(actor.sheet, 4), open = torso(actor.sheet, 2);
    const small = { w: full.w * (p.tall / full.h), h: p.tall };
    const size = Math.max(3.6, p.tall * 0.1);
    // body centre when hanging beside the edge with its feet at y
    const side = p.side || -1, q = -side;                  // q = 1: the edge is to its right, -1: to its left
    const fx = (v) => (q > 0 ? v : 1 - v);
    const hangX = p.hx, centre = (feet) => feet - small.h * 0.5;
    const home = p.from || p.home;
    let now = { x: home.x, y: home.y, w: full.w, h: full.h, rot: 0 };

    // hands and feet: fixed points on the edge (document y), the body moves between them
    const climbing = (s, hands, feet, art = t, extra) => {
      now = s;
      s = { ...s, rot: s.rot * q };
      actor.draw({ ...s, art: art.art }, null, {
        under: (g) => {
          limb(g, art, pointOn(actor, s, art, fx(0.72), 0.9), { x: face(feet[1]) - q, y: feet[1] }, size, 3 * q, true);
          limb(g, art, pointOn(actor, s, art, fx(0.88), 0.58), { x: face(hands[1]) + 2 * q, y: hands[1] }, size, -4 * q);
        },
        over: (g) => {
          limb(g, art, pointOn(actor, s, art, fx(0.45), 0.92), { x: face(feet[0]) - q, y: feet[0] }, size, 3 * q, true);
          limb(g, art, pointOn(actor, s, art, fx(0.6), 0.6), { x: face(hands[0]) + 2 * q, y: hands[0] }, size, -5 * q);
          // the near hand (hands[0]) takes a lone bat or book; the far one has the second glove
          inHands(g, actor, s, [[1, 0.88, 0.58], [0, 0.6, 0.6]].map(([n, x, y]) => ({ x: face(hands[n]) + 2 * q, y: hands[n], from: pointOn(actor, s, art, fx(x), y) })));
          extra?.(g);
        },
      });
    };
    const fly = async (a, b, s0, s1, lift, opts) => {
      await leap(tween, actor, { ...a, ...s0 }, { ...b, ...s1 }, { lift, frame: FRAME.hop, ...opts });
      now = { x: b.x, y: b.y, ...s1, rot: 0, frame: FRAME.idle };
    };

    // 1. jump at the edge and catch it
    let feet = p.foot, y = centre(feet);
    await fly(home, { x: hangX, y }, full, small, 40, p.from ? {} : { fade: "in" });
    contact("grab", face(y - small.h * 0.06), y - small.h * 0.06, 0.5);
    let hands = [y - small.h * 0.24, y - small.h * 0.06], toes = [feet - 2, feet - small.h * 0.14];
    // the arms and legs reach out of the body to the edge, then the weight swings and settles
    await tween(360, (k) => {
      const r = io(Math.min(1, k * 3.5)), s = { x: hangX, y: y + Math.sin(k * Math.PI) * 4, ...small, rot: 0.1 * Math.sin(k * 9) * (1 - k) };
      climbing(s, hands.map((v) => mix(y, v, r)), toes.map((v) => mix(y + small.h * 0.35, v, r)));
    });

    // 2. up, one hand then the other; half way the grip slips
    const goal = p.top - small.h * 0.1;            // feet level when the chin is over the top
    const rise = feet - goal, step = Math.max(9, small.h * 0.24);
    const steps = Math.max(2, Math.min(8, Math.round(rise / step)));
    const each = rise / steps, slipAt = Math.ceil(steps / 2);
    for (let i = 0; i < steps; i++) {
      const y0 = centre(feet), y1 = centre(feet - each), side = i % 2;
      const h0 = [...hands], t0 = [...toes];
      const h1 = [...hands], t1 = [...toes];
      h1[side] = Math.max(grip, y1 - small.h * 0.3); t1[1 - side] = feet - each - 2;
      await tween(230, (k) => {
        const reach = io(Math.min(1, k * 1.8)), haul = io(Math.max(0, k * 1.8 - 0.8));
        climbing({ x: hangX - Math.sin(k * Math.PI) * 2 * q, y: mix(y0, y1, haul), w: small.w * (1 - 0.06 * Math.sin(k * Math.PI)), h: small.h * (1 + 0.08 * Math.sin(k * Math.PI)), rot: (side ? 1 : -1) * 0.09 * Math.sin(k * Math.PI) },
          h0.map((v, n) => mix(v, h1[n], reach)), t0.map((v, n) => mix(v, t1[n], haul)), t);
      });
      hands = h1; toes = t1; feet -= each;
      contact("grab", face(h1[side]), h1[side], 0.2);
      if (i + 1 === slipAt) {
        const at = centre(feet), drop = Math.min(each * 1.4, 14);
        // slip: the body drops, the hands drag down the edge
        await tween(170, (k) => climbing({ x: hangX - 3 * k * q, y: at + drop * k * k, ...small, rot: -0.22 * k }, hands.map((v) => v + drop * k * k), toes.map((v, n) => v + drop * k - n * 3), shut));
        // scrabble: the feet run on the wall
        await tween(620, (k) => {
          const run = Math.sin(k * 38);
          climbing({ x: hangX - (3 - run) * q, y: at + drop, ...small, rot: -0.22 + 0.06 * run }, hands.map((v) => v + drop), [feet + drop - 4 + run * 6, feet + drop - 8 - run * 6], open);
        });
        await tween(260, (k) => { const u = io(k); climbing({ x: hangX - 3 * (1 - u) * q, y: at + drop * (1 - u), ...small, rot: -0.22 * (1 - u) }, hands.map((v) => v + drop * (1 - u)), toes.map((v) => v + drop * (1 - u)), t); });
      }
    }
    // 3. heave over the top and stand on it
    const lip = { x: hangX, y: centre(feet) }, up = { x: p.perch, y: onTop(FRAME.hop, small.h) };
    // words above the top: a glad look with its chin over the edge, and away, rather than standing on them
    if (!p.stand) {
      await tween(300, (k) => climbing({ x: hangX, y: lip.y - Math.sin(Math.PI * k) * 3, ...small, rot: 0.08 * Math.sin(k * 9) }, hands, toes, glad));
      await fly(lip, home, small, full, 24, { settle: !!p.from, fade: p.from ? "" : "out" });
      return;
    }
    // the hop onto the top: one gravity (flight.js G), x even in time, y on a parabola that clears the lip by 6 px
    const A = Math.min(lip.y, up.y) - 6, t1 = Math.sqrt((2 * (lip.y - A)) / G), T = t1 + Math.sqrt((2 * (up.y - A)) / G);
    await tween(T * 1000, (k) => {
      const tt = k * T, u = tt / T;                       // (not t: that is the torso sheet below)
      const s = { x: mix(lip.x, up.x, u), y: A + (G / 2) * (tt - t1) ** 2, ...small, rot: 0.3 * Math.sin(Math.PI * u) };
      const tuck = io(Math.max(0, k - 0.35) / 0.2);       // the hands let go into the body before the pose changes
      if (k < 0.55) climbing(s, [grip, grip + 2].map((v) => mix(v, s.y, tuck)), [s.y + small.h * 0.45, s.y + small.h * 0.3], t);
      else { now = s; actor.draw({ ...s, frame: FRAME.hop }); }
    });
    contact("land", up.x, p.top, 0.5);
    await tween(850, (k) => {
      // lands, takes the weight, then a glad little hop
      const s = k < 0.5 ? 0 : Math.sin((k - 0.5) * 2 * Math.PI), h = small.h * (1 - landing(k * 0.85, 0.5).q);
      const frame = k < 0.75 ? FRAME.cheer : FRAME.idle;
      now = { x: up.x, y: onTop(frame, h) - 7 * s, w: small.w, h, rot: 0.1 * Math.sin(k * 12) * s, frame };
      actor.draw(now);
    });
    await fly({ x: now.x, y: now.y }, home, small, full, 60, { settle: !!p.from, fade: p.from ? "" : "out" });
  },
};
