// The three tricks Amit named (31 Dec): several letters at once, two o's as binoculars, an l as a jump rope.
// A trick: { name, title, want (one string of usable characters per letter), pair, width (stage width in body
// heights), run(k, L) }. k is the kit (kit.js); L the borrowed letters as clones, not yet lifted. Body-agnostic.
import { mix, io, out, hump, clamp } from "../kit.js";

const LOWER = "abcdeghkmnopqrsuvwxyz";

export const handful = {
  name: "handful",
  title: "Three letters at once, juggled",
  want: [LOWER, LOWER, LOWER],
  width: 2.0,
  async run(k, L) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(L[0], "R");
    await k.pluck(L[1], "L");
    // the third comes by itself when beckoned: a little hop out of its word and up over the head
    L[2].lift();
    const over = () => ({ x: S.x, y: S.feet - tall * 1.55 });
    body.set({ face: "speak" });
    await k.fly(L[2], over, 420, { arc: 26, s: k.big(L[2], 0.32), spin: 1, ease: out });
    // a three-letter cascade: each letter on its own loop, the hands rising to meet whichever comes down
    const s = k.big(L[0], 0.32), T = 2200;
    const hy = S.feet - tall * 0.78;
    k.holding.L = k.holding.R = null;
    const start = L.map((x) => ({ x: x.cx, y: x.cy, s: x.sx }));
    await k.act(T, (u) => {
      const t = u * T / 1000, blend = Math.min(1, u * 6);
      L.forEach((x, i) => {
        const ph = t * 5.2 + (i * Math.PI * 2) / 3;
        const px = S.x + Math.cos(ph) * tall * 0.42, py = hy - Math.abs(Math.sin(ph)) * tall * 0.75;
        x.at(mix(start[i].x, px, blend), mix(start[i].y, py, blend));
        x.sx = x.sy = mix(start[i].s, s, blend); x.rot = ph * 0.6;
      });
      const low = (side) => L.reduce((b, x) => ((side < 0 ? x.cx < S.x : x.cx >= S.x) && (!b || x.cy > b.cy) ? x : b), null);
      const l = low(-1), r = low(1);
      body.reach(l ? { x: l.cx, y: Math.max(l.cy, hy - tall * 0.15) } : null, r ? { x: r.cx, y: Math.max(r.cy, hy - tall * 0.15) } : null);
      body.set({ face: u > 0.85 ? "cheer" : "speak", rot: 0.04 * Math.sin(t * 5.2) });
      k.say(u > 0.8 ? "ta-da" : null, (u - 0.8) / 0.2);
    });
    k.say(null);
    body.set({ rot: 0 });
    await k.homeAll(L);
  },
};

export const binoculars = {
  name: "binoculars",
  title: "Two o's held up as binoculars",
  want: ["o", "o"],
  pair: true,
  width: 1.8,
  async run(k, L) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(L[0], "R");
    await k.pluck(L[1], "L");
    // up to the eyes: each o a lens, sized to the gap between the eyes
    const lens = () => {
      const a = body.eye("L"), b = body.eye("R"), gap = Math.hypot(b.x - a.x, b.y - a.y);
      return { a, b, s: clamp((gap * 1.08) / Math.max(4, L[0].w * 0.8), 0.8, 6) };
    };
    const f = L.map((x) => ({ x: x.cx, y: x.cy, s: x.sx }));
    k.holding.L = k.holding.R = null;
    await k.act(320, (u) => {
      const e = io(u), z = lens();
      [z.a, z.b].forEach((p, i) => { const x = L[i ? 0 : 1]; x.at(mix(f[i ? 0 : 1].x, p.x, e), mix(f[i ? 0 : 1].y, p.y, e)); x.sx = x.sy = mix(f[i ? 0 : 1].s, z.s, e); x.rot = 0; });
      body.reach({ x: L[1].cx - L[1].w * 0.3, y: L[1].cy + tall * 0.08 }, { x: L[0].cx + L[0].w * 0.3, y: L[0].cy + tall * 0.08 });
    });
    // look out: a slow sweep left and right, the lenses staying on the eyes
    await k.act(2000, (u) => {
      const t = u * 2;
      const lean = 0.2 * Math.sin(t * Math.PI * 1.25) * (u < 0.85 ? 1 : (1 - u) / 0.15);
      body.set({ rot: lean, face: u > 0.62 && u < 0.7 ? "blink" : "idle" });
      const z = lens();
      L[1].at(z.a.x, z.a.y); L[0].at(z.b.x, z.b.y);
      L.forEach((x) => { x.sx = x.sy = z.s; x.rot = lean; });
      body.reach({ x: L[1].cx - L[1].w * 0.3, y: L[1].cy + tall * 0.08 }, { x: L[0].cx + L[0].w * 0.3, y: L[0].cy + tall * 0.08 });
    });
    // spotted something: lenses down, a happy bounce
    body.set({ rot: 0 });
    await k.act(520, (u) => {
      body.set({ face: "cheer", sy: 1 - 0.12 * hump(u * 2), sx: 1 + 0.08 * hump(u * 2) });
      k.say("ooh!", u);
      const z = lens();
      L[1].at(z.a.x, z.a.y + tall * 0.3 * io(u)); L[0].at(z.b.x, z.b.y + tall * 0.3 * io(u));
    });
    k.say(null); body.set({ sx: 1, sy: 1 });
    await k.homeAll(L);
  },
};

export const jumpRope = {
  name: "jump-rope",
  title: "An l stretched into a jump rope",
  want: ["l"],
  width: 2.0,
  async run(k, L) {
    const { body, tall, layer } = k, S = { ...body.st };
    const l = L[0];
    await k.pluck(l, "R");
    // stretch it out between both hands: it lies across, long and thin
    const hy = S.feet - tall * 0.62, span = tall * 0.62;
    const ends = (lift = 0) => [{ x: S.x - span, y: hy - lift }, { x: S.x + span, y: hy - lift }];
    const len = span * 2;
    const f = { x: l.cx, y: l.cy, s: l.sx };
    k.holding.R = null;
    await k.act(420, (u) => {
      const e = io(u), [a, b] = ends();
      l.at(mix(f.x, S.x, e), mix(f.y, hy, e)); l.rot = (Math.PI / 2) * e;
      l.sx = mix(f.s, 1.2, e); l.sy = mix(f.s, len / (l.h * 0.72), e);
      body.reach({ x: mix(S.x - tall * 0.2, a.x, e), y: a.y }, { x: mix(l.cx, b.x, e), y: b.y });
      body.set({ face: "speak" });
    });
    // it becomes a rope: a chain of thin l's along a curve that turns round the body
    const N = 11, rope = Array.from({ length: N }, () => layer.twin(l));
    const segLen = (len * 1.25) / N;
    const curve = (th, [a, b]) => {
      const top = S.feet - tall * 1.55, bottom = S.feet + 3;
      const mid = { x: S.x, y: (top + bottom) / 2 - ((bottom - top) / 2) * Math.cos(th) };
      const c = { x: 2 * mid.x - (a.x + b.x) / 2, y: 2 * mid.y - (a.y + b.y) / 2 };
      return (u) => {
        const v = 1 - u;
        return { x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y, tx: 2 * v * (c.x - a.x) + 2 * u * (b.x - c.x), ty: 2 * v * (c.y - a.y) + 2 * u * (b.y - c.y) };
      };
    };
    const lay = (th, o, hands) => {
      const C = curve(th, hands);
      rope.forEach((x, i) => {
        const p = C((i + 0.5) / N);
        x.at(p.x, p.y); x.rot = Math.atan2(p.ty, p.tx) - Math.PI / 2;
        x.sx = 1.15; x.sy = segLen / (l.h * 0.62);
        x.o = o * (Math.sin(th) < 0 ? 0.5 : 1);         // behind the body on the way over: fainter
      });
    };
    await k.act(220, (u) => { lay(Math.PI * 0.5 * 0 + 0.0001, u, ends()); l.o = 1 - u; });
    // four turns; it jumps as the rope passes under its feet
    const turns = 4, T = 2600;
    await k.act(T, (u) => {
      const th = u * turns * Math.PI * 2 * (0.85 + 0.15 * u);
      const hands = ends().map((p, i) => ({ x: p.x + Math.cos(th) * tall * 0.06 * (i ? 1 : -1), y: p.y + Math.sin(th) * tall * 0.06 }));
      const jump = Math.max(0, -Math.cos(th)) ** 2 * tall * 0.4;
      body.set({ feet: S.feet - jump, face: jump > tall * 0.1 ? "cheer" : "idle", sy: jump > 0 ? 1.04 : 0.94, sx: jump > 0 ? 0.97 : 1.05 });
      // knees tucked in the air
      if (jump > tall * 0.05) body.legs({ x: S.x - tall * 0.2, y: S.feet - jump - tall * 0.05 }, { x: S.x + tall * 0.2, y: S.feet - jump - tall * 0.05 });
      else body.legs(undefined);
      body.reach(hands[0], hands[1]);
      lay(th, 1, hands);
      k.say(u > 0.86 ? "phew" : null, (u - 0.86) / 0.14);
    });
    k.say(null);
    body.set({ feet: S.feet, sx: 1, sy: 1 }); body.legs(undefined);
    // and back to one l: the rope fades into the straight letter, which shrinks and goes home
    await k.act(220, (u) => { lay(0.0001, 1 - u, ends()); l.o = u; });
    rope.forEach((x) => { x.o = 0; });
    await k.act(260, (u) => { l.sy = mix(len / (l.h * 0.72), 1.4, io(u)); l.rot = (Math.PI / 2) * (1 - io(u)); });
    await k.homeAll([l]);
  },
};

export default [handful, binoculars, jumpRope];
