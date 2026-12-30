// Behaviour "tightrope": walk a rule or the top edge of a card or picture, arms out, wobbling; nearly fall, windmill,
// recover, take a bow. Only along the stretch of the edge with blank paper above it.
import { warmRig } from "./ledge.js";
import { solesOf } from "./touch.js";
import { landing } from "../landing.js";
import { MIN_BODY } from "./room.js";
import { NO, mix, io, clamp, edgesOf, blank, seen, watchOf, puppet, hop, say } from "./perch-kit.js";

export default {
  name: "tightrope",
  weight: 1.2,

  /** opts: { in: css selector, edge: "top" | "bottom" } */
  features(map, ctx, opts = {}) {
    const v = map.view, out = [];
    for (const e of edgesOf(map)) {
      // under a picture there is no ledge: standing on its bottom edge reads as standing inside the photo
      for (const [side, y, ok] of [["top", e.top, e.over], ["bottom", e.bottom, e.under && e.el.tagName !== "IMG"]]) {
        if (!ok || (opts.edge && side !== opts.edge) || (opts.in && !e.el.closest(opts.in))) continue;
        if (y < v.top + 66 || y > v.bottom - 50) continue;
        for (const tall of [48, MIN_BODY]) {
          const run = blank(map, Math.max(v.left + 4, e.left + 4), Math.min(v.right - 4, e.right - 4), y - tall * 1.15, y - 3, tall * 2.6);
          if (!run) continue;
          if (seen(e.el, (run[0] + run[1]) / 2, y + (side === "top" ? 2 : -2))) out.push({ e, y, run, tall, el: e.el, score: tall * 3 + Math.min(220, run[1] - run[0]) + Math.random() * 60 });
          break;
        }
      }
    }
    return out.sort((a, b) => b.score - a.score);
  },

  plan(f, ctx) {
    let [a, b] = f.run;
    a += f.tall * 0.6; b -= f.tall * 0.6;                       // room to lean
    if (b - a < f.tall) return null;
    b = Math.min(b, a + 200);
    // walk towards the far side from where it came
    const back = ctx.from && ctx.from.x < (a + b) / 2;
    return { y: f.y, tall: f.tall, a: back ? b : a, b: back ? a : b, watch: watchOf(f.e.el), area: { left: f.run[0], right: f.run[1], top: f.y - f.tall * 1.1, bottom: f.y + 2 } };
  },

  bounds(p, ctx) {
    const xs = [p.a, p.b, ctx.from?.x ?? p.a], ys = [p.y, ctx.from?.y ?? p.y];
    return { left: Math.min(...xs) - ctx.cell, right: Math.max(...xs) + ctx.cell, top: Math.min(...ys) - ctx.cell, bottom: Math.max(...ys) + ctx.cell / 2 };
  },

  async run(p, { actor, tween, contact, look }) {
    const { full } = actor;
    const study = await warmRig(look, actor.meta);
    const me = puppet(actor, p.tall), { small } = me;
    const dir = Math.sign(p.b - p.a), leg = p.tall * 0.1, half = small.h / 2 + leg;
    const home = p.from || { x: p.a - 100 * dir, y: p.y - 90 };
    // the body leans about the point of its feet on the line
    const at = (x, lean, sq = 0) => ({ x: x + Math.sin(lean) * half, y: p.y - Math.cos(lean) * half * (1 - sq * 0.5), w: small.w * (1 + sq * 0.6), h: small.h * (1 - sq), rot: lean });
    // one foot in front of the other: `step` is the gait's phase, `up` lifts one foot high
    const feet = (x, step, up = 0) => [0, 1].map((i) => {
      const s = Math.sin(step + i * Math.PI);
      return { x: x + s * p.tall * 0.14 * dir + (i ? 2 : -2), y: p.y - 2 - Math.max(0, Math.cos(step + i * Math.PI)) * p.tall * 0.09 - (i ? up : 0) };
    });
    // walking: a foot that is down stays where it was put while the body passes over it; the other swings to its next place
    const stride = p.tall * 0.42;
    const gait = (x, d) => [0, 1].map((i) => {
      const c = d / stride + i * 0.5, n = Math.floor(c), u = io(Math.max(0, c - n - 0.5) * 2);
      return { x: x + ((n - i * 0.5 + 0.25 + u) * stride - d) * dir, y: p.y - 2 - Math.sin(Math.PI * u) * p.tall * 0.1 };
    });
    const out = (s, tilt, flap = [0, 0]) => [-1, 1].map((d, i) => {
      const sh = me.at(s, i ? 0.9 : 0.1, 0.55), ang = tilt * d + s.rot + flap[i];
      return { x: sh.x + d * Math.cos(ang) * p.tall * 0.34, y: sh.y + Math.sin(ang) * p.tall * 0.34, bend: d * 2 };
    });
    const walk = (from, to, ms, face, lively = 1) => tween(ms, (k) => {
      const x = mix(from, to, k), stand = feet(x, 0), on = Math.min(1, k * 6, (1 - k) * 6);
      const wob = (Math.sin(k * ms / 1000 * 7.3) * 0.13 + Math.sin(k * ms / 1000 * 3.1) * 0.06) * lively * Math.min(1, k * 4, (1 - k) * 4);
      const s = at(x, wob);
      me.draw(s, { face, arms: out(s, -wob * 1.4), legs: gait(x, Math.abs(x - from)).map((q, i) => ({ x: mix(stand[i].x, q.x, on), y: mix(stand[i].y, q.y, on) })) });
    });

    // 1. hop onto the line
    await hop(actor, tween, { x: home.x, y: home.y, w: full.w, h: full.h }, { ...at(p.a, 0), y: p.y - solesOf(study, actor.meta, 3, small.h) }, 44, 3, { rest: 3, ...(p.from ? {} : { fade: "in" }) });
    contact("land", p.a, p.y, 0.45);
    await tween(420, (k) => { const s = at(p.a, 0, landing(k * 0.42, 0.45).q); me.draw(s, { face: k < 0.5 ? "blink" : "idle", arms: out(s, 0.7 * (1 - io(k))), legs: feet(p.a, 0) }); });
    // 2. careful steps
    const len = Math.abs(p.b - p.a), mid = p.a + (p.b - p.a) * 0.55;
    const pace = (d) => clamp(d * 14, 700, 1400);
    await walk(p.a, mid, pace(len * 0.55), "idle");
    // 3. nearly over: lean, one foot up, arms going round
    await tween(280, (k) => {
      const lean = dir * 0.62 * io(k), s = at(mid, lean);
      me.draw(s, { face: "speak", arms: out(s, -0.5 * k), legs: feet(mid, 0, p.tall * 0.2 * k), extra: (g, t) => say(g, "!", s.x, s.y - p.tall * 0.62, t.dark, k * 0.5) });
    });
    await tween(760, (k) => {
      const lean = dir * (0.62 + 0.1 * Math.sin(k * 20)), s = at(mid, lean), spin = k * 26;
      me.draw(s, { face: "speak", arms: out(s, 0, [Math.sin(spin) * 1.1, Math.sin(spin + 2) * 1.1]), legs: feet(mid, 0, p.tall * (0.2 + 0.05 * Math.sin(k * 30))), extra: (g, t) => say(g, "whoa", s.x - dir * p.tall * 0.3, s.y - p.tall * 0.6, t.dark, 0.2 + k * 0.6) });
    });
    // 4. and back: overshoot the other way, stamp the foot down, settle
    await tween(300, (k) => {
      const lean = dir * mix(0.62, -0.24, io(k)), s = at(mid, lean);
      me.draw(s, { face: "blink", arms: out(s, 0.4 * (1 - k), [-0.4 * (1 - k), -0.4 * (1 - k)]), legs: feet(mid, 0, p.tall * 0.2 * (1 - k * k)) });
    });
    contact("land", mid, p.y, 0.4);
    await tween(420, (k) => { const s = at(mid, -dir * 0.24 * Math.cos(k * 8) * (1 - k), landing(k * 0.42, 0.4).q); me.draw(s, { face: k < 0.55 ? "blink" : "cheer", arms: out(s, 0.15 * Math.sin(k * 9)), legs: feet(mid, 0), extra: k > 0.35 ? (g, t) => say(g, "phew", s.x, s.y - p.tall * 0.62, t.dark, (k - 0.35) / 0.65) : undefined }); });
    // 5. the rest of the way, a bit cocky, and a bow
    await walk(mid, p.b, pace(len * 0.45), "cheer", 0.5);
    await tween(520, (k) => {
      const bow = Math.sin(Math.PI * k), s = at(p.b, dir * 0.38 * bow, 0.1 * bow);
      me.draw(s, { face: bow > 0.5 ? "blink" : "cheer", arms: out(s, -0.9 * bow), legs: feet(p.b, 0) });
    });
    await hop(actor, tween, me.last, { x: home.x, y: home.y, w: full.w, h: full.h }, 50, 4, { settle: !!p.from, fade: p.from ? "" : "out" });
  },
};
