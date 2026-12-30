// Behaviour "peek": slip behind a card or picture, fingers on its edge, peek, duck, peek again somewhere else, wave,
// and pop out. Over the top edge, or upside down under the bottom one; only where the paper on that side is blank.
import { NO, mix, io, clamp, edgesOf, blank, seen, watchOf, puppet, hop, say } from "./perch-kit.js";
import { MIN_BODY } from "./room.js";

export default {
  name: "peek",
  weight: 1.2,

  /** opts: { edge: "top" | "bottom", in: css selector } */
  features(map, ctx, opts = {}) {
    const v = map.view, out = [];
    for (const e of edgesOf(map)) {
      for (const [side, y, ok] of [["top", e.top, e.over], ["bottom", e.bottom, e.under]]) {
        if (!ok || e.el.tagName === "HR" || e.bottom - e.top < 46 || (opts.edge && side !== opts.edge) || (opts.in && !e.el.closest(opts.in))) continue;
        if (y < v.top + 56 || y > v.bottom - 56) continue;
        const up = side === "top" ? -1 : 1;
        for (const tall of [50, MIN_BODY]) {
          const h = tall * 0.82;
          const run = blank(map, Math.max(v.left + 4, e.left + 6), Math.min(v.right - 4, e.right - 6), Math.min(y + up * 3, y + up * h), Math.max(y + up * 3, y + up * h), tall * 1.2);
          if (!run) continue;
          if (seen(e.el, (run[0] + run[1]) / 2, y - up * 3)) out.push({ e, side, up, y, run, tall, el: e.el, score: tall * 3 + (e.el.tagName === "IMG" ? 50 : 0) + Math.min(100, run[1] - run[0]) / 2 + Math.random() * 60 });
          break;
        }
      }
    }
    return out.sort((a, b) => b.score - a.score);
  },

  plan(f) {
    const a = f.run[0] + f.tall * 0.55, b = f.run[1] - f.tall * 0.55;
    if (b < a - f.tall * 0.1) return null;
    const x1 = clamp(a, f.run[0], f.run[1]), x2 = clamp(Math.min(b, a + 110), x1, f.run[1]);
    return {
      up: f.up, y: f.y, tall: f.tall, x1, x2, left: f.e.left, right: f.e.right, depth: f.e.bottom - f.e.top, watch: watchOf(f.e.el),
      area: { left: f.run[0], right: f.run[1], top: f.up < 0 ? f.y - f.tall : f.y - 8, bottom: f.up < 0 ? f.y + 8 : f.y + f.tall },
    };
  },

  bounds(p, ctx) {
    const xs = [p.x1, p.x2, ctx.from?.x ?? p.x1], ys = [p.y, ctx.from?.y ?? p.y];
    return { left: Math.min(...xs) - ctx.cell, right: Math.max(...xs) + ctx.cell, top: Math.min(...ys) - ctx.cell, bottom: Math.max(...ys) + ctx.cell };
  },

  async run(p, { actor, tween, contact }) {
    const { full } = actor;
    const me = puppet(actor, p.tall), { small } = me;
    const up = p.up, turn = up < 0 ? 0 : Math.PI;
    const home = p.from || { x: p.x1 - 120, y: p.y - 90 };
    // everything past the edge, on the card's side, is behind it
    const deep = small.h * 2.2;
    const behind = { x: p.left, y: up < 0 ? p.y : p.y - deep, w: p.right - p.left, h: deep };
    // `out` 0: fully hidden; 0.6: eyes and a bit of chin; 1: all of it
    const at = (x, out, tilt = 0) => ({ x, y: p.y + up * small.h * (out - 0.5), ...small, rot: turn + tilt });
    // fingers on the edge: just the mitts, so nothing of a hidden arm lies on the card
    const grip = (g, t, x, skip) => {
      g.fillStyle = t.dark;
      for (const d of [-1, 1]) {
        if (d === skip) continue;
        g.beginPath(); g.ellipse(x + d * small.w * 0.34, p.y + up * me.size * 0.3, me.size * 1.05, me.size * 0.85, 0, 0, 7); g.fill();
      }
    };
    const show = (x, out, o = {}) => {
      const s = at(x, out, o.tilt || 0);
      const grips = o.hands === 0 || o.arms ? null : [-1, 1].map((d) => ({ x: x + d * small.w * 0.34, y: p.y + up * me.size * 0.3 }));
      me.draw(s, { face: o.face || "idle", clear: behind, arms: o.arms, grips, extra: (g, t) => { if (o.hands !== 0) grip(g, t, x, o.free); o.extra?.(g, t); } });
      return s;
    };

    // 1. a hop to the edge, and down behind it
    const lip = { x: p.x1, y: p.y + up * small.h * 0.7, ...small, rot: turn };
    await hop(actor, tween, { x: home.x, y: home.y, w: full.w, h: full.h }, lip, 40, 3, p.from ? {} : { fade: "in" });
    await tween(220, (k) => show(p.x1, mix(1.2, -0.1, k * k), { face: "cheer", hands: 0 }));
    await tween(160, () => show(p.x1, -0.3, { hands: 0 }));
    // 2. fingers, then eyes, slowly
    contact("grab", p.x1, p.y, 0.3);
    await tween(240, () => show(p.x1, -0.3));
    await tween(360, (k) => show(p.x1, mix(-0.1, 0.56, io(k))));
    await tween(520, (k) => show(p.x1, 0.56, { tilt: 0.2 * Math.sin(k * Math.PI * 2), face: k > 0.45 && k < 0.6 ? "blink" : "idle" }));
    // 3. seen! duck
    await tween(120, (k) => show(p.x1, mix(0.56, -0.3, k * k), { face: "speak" }));
    await tween(300, () => show(p.x1, -0.3, { hands: 0 }));
    // 4. peek again, somewhere else
    contact("grab", p.x2, p.y, 0.3);
    await tween(150, () => show(p.x2, -0.3));
    await tween(220, (k) => show(p.x2, mix(-0.1, 0.64, io(k)) + 0.06 * Math.sin(Math.PI * k), {}));
    // 5. wave
    await tween(900, (k) => {
      const wave = Math.sin(k * 30), out = 0.72 + 0.03 * Math.sin(k * 18);
      const s = at(p.x2, out, 0.1 * Math.sin(k * 15));
      const sh = me.at(s, up < 0 ? 0.88 : 0.12, 0.5);
      const side = Math.sign(sh.x - s.x) || 1;
      const hand = { x: sh.x + side * p.tall * (0.2 + 0.09 * wave), y: p.y + up * p.tall * (0.55 - 0.05 * wave), bend: side * 3 };
      show(p.x2, out, { tilt: 0.1 * Math.sin(k * 15), face: k > 0.6 ? "cheer" : "speak", free: side, arms: up < 0 ? [null, hand] : [hand, null], extra: (g, t) => say(g, "peek!", p.x2 - side * p.tall * 0.62, p.y + up * p.tall * 0.5 + 4, t.dark, k) });
    });
    // 6. a teasing duck, then spring right out
    await tween(200, (k) => show(p.x2, mix(0.72, 0.2, io(k)), { face: "blink" }));
    await tween(230, (k) => show(p.x2, mix(0.2, 1.05, io(k)), { face: "cheer", hands: 0 }));
    contact("pop", p.x2, p.y, 0.4);
    await hop(actor, tween, at(p.x2, 1.05), { x: home.x, y: home.y, w: full.w, h: full.h, rot: 0 }, 30, 3, { settle: !!p.from, fade: p.from ? "" : "out" });
  },
};
