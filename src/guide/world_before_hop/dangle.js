// Behaviour "dangle": catch the tail of a g, y or p (or an underline rule), hang from it, swing higher and higher,
// let go with one hand to wave, slip, drop onto whatever is below. It only plays where the paper under it is blank.
import { place } from "./map.js";
import { ground } from "./touch.js";
import { landing } from "../landing.js";
import { MIN_BODY } from "./room.js";
import { NO, mix, io, clamp, edgesOf, blank, seen, watchOf, puppet, hop, say } from "./perch-kit.js";

const TAILS = /[gypqj]/;
const FRAME_HOP = 3;

// where the lowest ink of the tail is: the middle of its bottom two rows
function tip(p) {
  const c = p.mask.ink, k = c.width / p.mask.w, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) {
    let sum = 0, n = 0;
    for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] >= 110) { sum += x; n++; }
    if (n) return { x: p.mask.x + (sum / n) / k, y: p.mask.y + (y + 1) / k };
  }
  return null;
}

// how much blank paper hangs under a grip point: the sprite's height that fits, or 0
function roomUnder(map, x, y) {
  for (const tall of [46, MIN_BODY]) {
    if (blank(map, x - tall * 0.85, x + tall * 0.85, y + 4, y + tall * 1.3, tall * 1.7 - 1)) return tall;
  }
  return 0;
}

export default {
  name: "dangle",
  weight: 1,

  /** opts: { what: "letter" | "rule", in: css selector } */
  features(map, ctx, opts = {}) {
    const v = map.view, out = [];
    const near = (x) => (ctx.from ? Math.abs(ctx.from.x - x) / 20 : 0);
    if (opts.what !== "rule") {
      for (const c of map.chars(TAILS)) {
        const r = c.rect, x = (r.left + r.right) / 2;
        if (r.top < v.top + 30 || r.bottom > v.bottom - 75 || x < v.left + 34 || x > v.right - 34) continue;
        if (c.el.closest(NO) || (opts.in && !c.el.closest(opts.in))) continue;
        if (!roomUnder(map, x, r.bottom - (r.bottom - r.top) * 0.12)) continue;
        out.push({ kind: "letter", map, c, el: c.el, score: 30 + r.height - near(x) + Math.random() * 30 });
      }
    }
    if (opts.what !== "letter") {
      for (const e of edgesOf(map)) {
        const y = e.bottom;
        if (!e.under || y < v.top + 50 || y > v.bottom - 80 || (opts.in && !e.el.closest(opts.in))) continue;
        // the whole swing: the body hangs about 1.5 tall below the rule and sways about 17 px to each side
        const run = blank(map, e.left + 14, e.right - 14, y + 4, y + MIN_BODY * 1.5, 84);
        if (run && seen(e.el, (run[0] + run[1]) / 2, y - 2)) out.push({ kind: "rule", map, e, run, el: e.el, score: 40 - near(run[0]) + Math.random() * 30 });
      }
    }
    return out.sort((a, b) => b.score - a.score);
  },

  plan(f, ctx) {
    let x, y, ch, glyph, watch;
    if (f.kind === "letter") {
      const p = place(f.c);
      const t = p && p.size >= 24 && tip(p);        // small print: the mitts would sit on the word for the whole hang
      if (!t || t.y < p.base + p.size * 0.08) return null;      // no tail below the line in this font
      ({ x, y } = t); y -= 1; ch = p.ch; glyph = f.c;
    } else {
      x = clamp(ctx.from?.x ?? f.run[0], f.run[0] + 40, f.run[1] - 40); y = f.e.bottom - 1; watch = watchOf(f.e.el);
    }
    const tall = roomUnder(f.map, x, y);
    if (!tall) return null;
    // the next line or card below: somewhere to land
    const below = ground(f.map, x - tall * 0.2, x + tall * 0.2, y + tall * 1.3, y + 150);
    let floor = below?.y ?? null;
    if (floor && (floor > scrollY + innerHeight - 20 || !blank(f.map, x - tall * 0.5, x + tall * 0.5, y + 4, floor - 1, tall - 1))) floor = null;
    return { kind: f.kind, x, y, tall, floor, ch, glyph, watch, area: { left: x - tall, right: x + tall, top: y - 8, bottom: floor ?? y + tall * 1.3 } };
  },

  bounds(p, ctx) {
    const xs = [p.x, ctx.from?.x ?? p.x], ys = [p.y, p.floor ?? p.y + p.tall * 2.2, ctx.from?.y ?? p.y];
    return { left: Math.min(...xs) - ctx.cell, right: Math.max(...xs) + ctx.cell, top: Math.min(...ys) - ctx.cell, bottom: Math.max(...ys) + ctx.cell / 2 };
  },

  async run(p, { actor, tween, contact }) {
    const { full } = actor;
    const me = puppet(actor, p.tall), { small } = me;
    const arm = p.tall * 0.14, L = arm + small.h * 0.5;          // grip to body centre
    const home = p.from || { x: p.x + 110, y: p.y - 90 };
    const at = (r, stretch = 0) => ({ x: p.x - Math.sin(r) * (L + stretch), y: p.y + Math.cos(r) * (L + stretch), ...small, rot: r });
    const hands = [{ x: p.x - 3, y: p.y, bend: -5 }, { x: p.x + 3, y: p.y, bend: 5 }];
    // legs trail behind the swing
    const legs = (s, lag, kick = 0) => [0, 1].map((i) => {
      const hip = me.at(s, i ? 0.66 : 0.34, 0.9), a = lag + (i ? -1 : 1) * kick;
      return { x: hip.x - Math.sin(a) * p.tall * 0.2, y: hip.y + Math.cos(a) * p.tall * 0.2 };
    });
    const hang = (s, { lag = 0, kick = 0, face = "idle", arms = hands, extra } = {}) => me.draw(s, { face, arms, legs: legs(s, s.rot + lag, kick), extra });

    // 1. leap for it
    const first = at(0);
    await hop(actor, tween, { x: home.x, y: home.y, w: full.w, h: full.h }, first, 36, FRAME_HOP, p.from ? {} : { fade: "in" });
    contact("grab", p.x, p.y, 0.5);
    // the grip takes its weight: a stretch and a bounce
    await tween(240, (k) => hang(at(0.1 * Math.sin(k * 7), Math.sin(k * Math.PI * 2) * 4 * (1 - k)), { face: "cheer" }));
    // 2. swing, higher each time
    await tween(1350, (k) => {
      const a = 0.62 * io(Math.min(1, k * 1.6)), phase = k * Math.PI * 4;
      hang(at(a * Math.sin(phase)), { lag: -0.55 * a * Math.cos(phase), kick: 0.2 * Math.sin(phase * 2), face: k > 0.55 ? "cheer" : "idle" });
    });
    // 3. look, no hands! well, one
    await tween(650, (k) => {
      const r = 0.12 * Math.sin(k * 9) * (1 - k * 0.5), s = at(r);
      const sh = me.at(s, 0.9, 0.5), wave = Math.sin(k * 26);
      hang(s, { face: "speak", kick: 0.35 * Math.sin(k * 20), arms: [hands[0], { x: sh.x + p.tall * (0.2 + 0.07 * wave), y: sh.y - p.tall * (0.16 - 0.05 * wave), bend: 3 }],
        extra: (g, t) => say(g, "hee!", s.x + p.tall * 0.52, s.y - p.tall * 0.05, t.dark, k) });
    });
    // 4. the other hand slips
    await tween(320, (k) => {
      const s = at(0.2 * k, 5 * k * k);
      hang(s, { face: "blink", kick: 0.5 * Math.sin(k * 30), arms: hands.map((h) => ({ x: h.x + Math.sin(k * 40) * 1.5, y: h.y + 4 * k * k, bend: h.bend })), extra: (g, t) => say(g, "!", s.x + p.tall * 0.5, s.y - p.tall * 0.3, t.dark, k) });
    });
    // 5. drop: arms up, legs running
    const from = me.last;
    const feet = small.h * 0.5 + p.tall * 0.08;
    const to = { x: p.x + (home.x > p.x ? 6 : -6), y: p.floor ? p.floor - feet : from.y + p.tall * 0.3 };
    const fall = Math.round(clamp(Math.sqrt(Math.max(1, to.y - from.y)) * 38, 180, 340));
    const flail = (s, k) => [-1, 1].map((d) => { const sh = me.at(s, d < 0 ? 0.12 : 0.88, 0.45); return { x: sh.x + d * p.tall * 0.17, y: sh.y - p.tall * (0.2 + 0.06 * Math.sin(k * 30 + d)), bend: d * 3 }; });
    await tween(fall, (k) => {
      const s = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k * k), w: small.w * (1 - 0.08 * k), h: small.h * (1 + 0.14 * k), rot: from.rot * (1 - k) };
      hang(s, { face: "speak", kick: 0.6 * Math.sin(k * 26), arms: flail(s, k) });
    });
    if (p.floor) {
      const stood = (sq) => ({ x: to.x, y: p.floor - small.h * (1 - sq) * 0.5 - p.tall * 0.08 * (1 - sq), w: small.w * (1 + sq * 0.7), h: small.h * (1 - sq), rot: 0 });
      const feetAt = [{ x: to.x - small.w * 0.2, y: p.floor - 2 }, { x: to.x + small.w * 0.2, y: p.floor - 2 }];
      me.draw(stood(-0.14), { face: "blink", legs: feetAt });
      contact("land", to.x, p.floor, 0.7);
      await tween(450, (k) => me.draw(stood(landing(k * 0.45, 0.7, -0.14).q), { face: k < 0.55 ? "blink" : "idle", legs: feetAt }));
      await tween(300, (k) => { const s = stood(0.06 * Math.abs(Math.sin(k * 12))); me.draw(s, { face: "cheer", legs: feetAt, extra: (g, t) => say(g, "again!", s.x, s.y - p.tall * 0.62, t.dark, k) }); });
    }
    const last = me.last;
    await hop(actor, tween, last, { x: home.x, y: home.y, w: full.w, h: full.h }, 44, p.floor ? 4 : 3, { settle: !!p.from, fade: p.from ? "" : "out" });
  },
};
