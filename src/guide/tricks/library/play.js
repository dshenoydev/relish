// Letters as everyday things, part 1: a c as a cup, a t as a table (an o for the plate), an s as a slide, an o as a
// hula hoop, a u as a little boat, a q as a bubble wand, an n as a trampoline, an n and an l as an umbrella.
// Body-agnostic: only the kit and the body adapter. See named.js for the shape of a trick.
import { mix, io, out, hump, clamp, dots } from "../kit.js";

const BASE = 0.77;   // where the baseline sits in a letter's box (top 0, bottom 1), near enough for these fonts
/** put a letter's baseline on a floor (scaled sy), centred on x */
const stand = (L, x, floor) => L.at(x, floor - (BASE - 0.5) * L.h * L.sy);
/** the top of a letter's ink standing on a floor: a tall letter (t, l) reaches about 0.72 of its box above the baseline */
const topOf = (L, floor, share = 0.5) => floor - share * L.h * L.sy;

export const cup = {
  name: "cup", title: "A c turned up as a cup of tea", want: ["c"], width: 1.8,
  async run(k, [c]) {
    const { body, tall } = k;
    await k.pluck(c, "R");
    k.holding.R = null;
    const mouth = () => { const h = body.head(); return { x: h.x + tall * 0.34, y: h.y + tall * 0.5 }; };
    const s = k.big(c, 0.42);
    await k.fly(c, mouth, 360, { s, rot: -Math.PI / 2 });     // a quarter turn: the opening faces up
    const steam = [];
    k.paint((g, t) => {
      g.save(); g.strokeStyle = t.dark; g.lineWidth = 1.2; g.lineCap = "round";
      for (const w of steam) {
        g.globalAlpha = w.a; g.beginPath();
        for (let i = 0; i <= 8; i++) { const y = w.y - i * 2.2, x = w.x + Math.sin(i * 0.9 + w.p) * 2; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.restore();
    });
    let last = 0;
    await k.act(2200, (u) => {
      const t = u * 2.2, dt = t - last; last = t;
      const sip = hump(clamp((u - 0.35) / 0.35, 0, 1));
      body.set({ rot: -0.16 * sip, face: sip > 0.3 ? "blink" : u > 0.8 ? "cheer" : "idle" });
      const m = mouth();
      c.at(m.x - sip * tall * 0.06, m.y - sip * tall * 0.08); c.rot = -Math.PI / 2 - 0.55 * sip;
      body.reach(null, { x: c.cx + c.w * 0.2, y: c.cy + c.h * 0.2 });
      for (const w of steam) { w.y -= 14 * dt; w.a -= dt * 0.8; w.p += dt * 3; }
      while (steam.length && steam[0].a <= 0) steam.shift();
      if (sip < 0.2 && Math.random() < dt * 5) steam.push({ x: c.cx + (Math.random() - 0.5) * c.h * s * 0.3, y: c.cy - c.w * s * 0.5, a: 0.7, p: Math.random() * 6 });
      k.say(u > 0.78 ? "ahh" : null, (u - 0.78) / 0.22);
    });
    k.say(null); k.paint(null); body.set({ rot: 0 });
    await k.homeAll([c]);
  },
};

export const table = {
  name: "table", title: "A t set down as a table, an o as the plate", want: ["t", "o"], width: 2.2,
  async run(k, [t, o]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(t, "R");
    k.holding.R = null;
    const tx = S.x + tall * 0.62, s = k.big(t, 0.62);
    await k.act(380, (u) => { const e = out(u); t.sx = t.sy = mix(t.sx, s, e); t.rot = 0; stand(t, mix(t.cx, tx, e), S.feet - hump(u) * 20); body.reach(null, { x: t.cx - t.w * 0.2, y: t.cy }); });
    stand(t, tx, S.feet);
    await k.act(180, (u) => body.set({ sy: 1 - 0.1 * hump(u), face: "cheer" }));
    await k.pluck(o, "L");
    k.holding.L = null;
    const top = () => ({ x: tx + t.w * s * 0.08, y: topOf(t, S.feet, 0.46) - 2 });
    await k.fly(o, top, 360, { arc: 16, s: k.big(o, 0.34), ease: out });
    await k.act(160, (u) => { o.sy = o.sx * mix(1, 0.42, u); });           // a plate lies flat
    // two little pats on the table, a happy look
    await k.act(900, (u) => {
      const pat = Math.abs(Math.sin(u * Math.PI * 2));
      body.reach(null, { x: tx - t.w * s * 0.3, y: topOf(t, S.feet, 0.46) - pat * 8 });
      body.set({ face: u > 0.6 ? "cheer" : "idle" });
      k.say(u > 0.5 ? "tea time" : null, (u - 0.5) / 0.5);
    });
    k.say(null);
    await k.homeAll([o, t]);
  },
};

export const slide = {
  name: "slide", title: "An s stood up as a slide", want: ["s"], width: 2.4,
  async run(k, [sl]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(sl, "R");
    k.holding.R = null;
    const s = clamp((tall * 1.15) / (sl.h * 0.55), 2, 8), x0 = S.x + tall * 0.7;
    await k.act(420, (u) => { const e = out(u); sl.sx = sl.sy = mix(sl.sx, s, e); stand(sl, mix(sl.cx, x0, e), S.feet); body.reach(null, { x: sl.cx, y: sl.cy }); });
    body.reach(null, null);
    const H = sl.h * s * 0.53, W = sl.w * s * 0.8;
    const top = { x: x0, feet: S.feet - H };
    // up to the top, then down the curve of the s
    await body.hop(top, 26);
    const path = (u) => ({ x: x0 - Math.sin(u * Math.PI * 2) * W * 0.32, y: S.feet - H + u * H });
    await k.act(1100, (u) => {
      const e = io(u), p = path(e), q = path(Math.min(1, e + 0.02));
      const lean = clamp(Math.atan2(q.x - p.x, 0.0001 + q.y - p.y) * 0.4, -0.5, 0.5);
      body.set({ x: p.x, feet: p.y, rot: -lean, face: "cheer" });
      body.reach({ x: p.x - tall * 0.4, y: p.y - tall * 1.1 }, { x: p.x + tall * 0.4, y: p.y - tall * 1.1 });
      k.say("whee", u);
    });
    k.say(null); body.reach(null, null);
    await k.act(260, (u) => body.set({ rot: 0, sy: 1 - 0.18 * hump(u), sx: 1 + 0.12 * hump(u) }));
    await body.hop({ x: S.x, feet: S.feet }, 20);
    await k.homeAll([sl]);
  },
};

export const hula = {
  name: "hula-hoop", title: "An o stretched into a hula hoop", want: ["o"], width: 1.8,
  async run(k, [o]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(o, "R");
    k.holding.R = null;
    const wide = (body.small.w * 1.5) / (o.w * 0.8), waist = () => S.feet - tall * 0.5;
    await k.act(320, (u) => { const e = io(u); o.sx = mix(o.sx, wide, e); o.sy = mix(o.sy, wide * 0.26, e); o.at(mix(o.cx, S.x, e), mix(o.cy, waist(), e)); });
    const T = 2200;
    await k.act(T, (u) => {
      const t = u * T / 1000, sw = Math.cos(t * 11);
      o.at(S.x + sw * body.small.w * 0.14, waist() + Math.sin(t * 11) * 1.5); o.rot = 0.12 * Math.sin(t * 11);
      body.set({ x: S.x - sw * 3, rot: -0.05 * sw, face: u > 0.75 ? "cheer" : "idle" });
      body.reach({ x: S.x - tall * 0.5, y: S.feet - tall * 1.35 }, { x: S.x + tall * 0.5, y: S.feet - tall * 1.35 });
      k.say(u > 0.7 ? "hoop!" : null, (u - 0.7) / 0.3);
    });
    k.say(null); body.set({ x: S.x, rot: 0 }); body.reach(null, null);
    await k.act(300, (u) => { o.at(S.x, mix(waist(), S.feet, u * u)); });       // it drops round the feet
    await k.homeAll([o]);
  },
};

export const boat = {
  name: "boat", title: "A u as a little boat on the waves", want: ["u"], width: 2.0,
  async run(k, [u_]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(u_, "R");
    k.holding.R = null;
    const wide = (body.small.w * 1.6) / (u_.w * 0.8);
    const hull = () => ({ x: S.x, y: S.feet - u_.h * u_.sy * 0.18 });
    await k.act(340, (e) => { const v = io(e); u_.sx = mix(u_.sx, wide, v); u_.sy = mix(u_.sy, wide * 0.62, v); const h = hull(); u_.at(mix(u_.cx, h.x, v), mix(u_.cy, h.y, v)); });
    // in it goes: sits low, the boat in front of its legs
    await k.act(220, (e) => body.set({ feet: S.feet - u_.h * u_.sy * 0.12 * e }));
    k.paint((g, t) => {
      g.save(); g.strokeStyle = t.dark; g.lineWidth = 1.3; g.globalAlpha = 0.6; g.beginPath();
      const y = S.feet + 2, ph = performance.now() / 260;
      for (let x = S.x - tall * 0.95; x <= S.x + tall * 0.95; x += 3) { const yy = y + Math.sin(x * 0.18 + ph) * 2; x === S.x - tall * 0.95 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
      g.stroke(); g.restore();
    });
    const sit = S.feet - u_.h * u_.sy * 0.12;
    await k.act(2200, (e) => {
      const t = e * 2.2, rock = 0.16 * Math.sin(t * 4.2), bob = Math.sin(t * 8.4) * 1.5;
      const h = hull(); u_.at(h.x, h.y + bob); u_.rot = rock;
      body.set({ feet: sit + bob, rot: rock, face: e > 0.7 ? "cheer" : "idle" });
      body.reach({ x: S.x - tall * 0.46, y: sit - tall * 0.5 + bob }, e > 0.5 ? { x: S.x + tall * 0.5, y: sit - tall * 1.15 + Math.sin(t * 14) * 5 } : null);
      k.say(e > 0.5 ? "ahoy" : null, (e - 0.5) / 0.5);
    });
    k.say(null); k.paint(null); body.reach(null, null);
    await k.act(200, (e) => body.set({ feet: mix(sit, S.feet, e), rot: 0 }));
    await k.homeAll([u_]);
  },
};

export const bubbles = {
  name: "bubble-wand", title: "A q held up as a bubble wand", want: ["qp"], width: 2.0,
  async run(k, [q]) {
    const { body, tall } = k;
    await k.pluck(q, "R");
    k.holding.R = null;
    const s = k.big(q, 0.5);
    const at = () => { const h = body.head(); return { x: h.x + tall * 0.42, y: h.y + tall * 0.42 }; };
    await k.fly(q, at, 320, { s });
    const B = [];
    k.paint((g, t) => dots(g, B, t.dark));
    let last = 0;
    await k.act(2600, (u) => {
      const t = u * 2.6, dt = t - last; last = t;
      const blow = Math.sin(t * 3.4) > 0.2;
      body.set({ face: blow ? "speak" : "idle" });
      const p = at(); q.at(p.x, p.y); q.rot = 0.1 * Math.sin(t * 2);
      body.reach(null, { x: q.cx, y: q.cy + q.h * s * 0.3 });
      for (const b of B) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 4 * dt; b.r += dt * 1.5; b.a -= dt * 0.35; if (b.pop) b.a -= dt * 3; }
      while (B.length && B[0].a <= 0) B.shift();
      if (blow && Math.random() < dt * 7) B.push({ x: q.cx + q.w * s * 0.1, y: q.cy - q.h * s * 0.2, r: 2 + Math.random() * 3, vx: 14 + Math.random() * 18, vy: -10 - Math.random() * 14, a: 0.85, pop: Math.random() < 0.3 });
      k.say(u > 0.75 ? "pop!" : null, (u - 0.75) / 0.25);
    });
    k.say(null); k.paint(null);
    await k.homeAll([q]);
  },
};

export const trampoline = {
  name: "trampoline", title: "An n stretched into a trampoline", want: ["n"], width: 2.0,
  async run(k, [n]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(n, "R");
    k.holding.R = null;
    const wide = (body.small.w * 1.7) / (n.w * 0.8), hi = k.big(n, 0.5);
    await k.act(340, (u) => { const e = io(u); n.sx = mix(n.sx, wide, e); n.sy = mix(n.sy, hi, e); stand(n, mix(n.cx, S.x, e), S.feet); });
    const top = () => topOf(n, S.feet, 0.5);
    await body.hop({ x: S.x, feet: top() }, 18);
    // three bounces, higher each time; a flip on the last
    for (let i = 0; i < 3; i++) {
      const H = tall * (0.45 + i * 0.25), T = 380 + i * 90;
      await k.act(150, (u) => { const d = hump(u) * 6; n.sy = hi * (1 - d / 30); stand(n, S.x, S.feet); body.set({ feet: top() + d * 0.6, sy: 1 - hump(u) * 0.14, sx: 1 + hump(u) * 0.1 }); });
      await k.act(T, (u) => {
        body.set({ feet: top() - 4 * u * (1 - u) * H, sy: 1, sx: 1, rot: i === 2 ? u * Math.PI * 2 : 0, face: "cheer" });
        k.say(i === 2 ? "boing" : null, u);
      });
    }
    k.say(null);
    await k.act(150, (u) => body.set({ feet: top(), rot: 0, sy: 1 - hump(u) * 0.12 }));
    await body.hop({ x: S.x - tall * 0.1, feet: S.feet }, 14);
    await k.homeAll([n]);
  },
};

export const umbrella = {
  name: "umbrella", title: "An n and an l as an umbrella in the rain", want: ["n", "l"], width: 1.8,
  async run(k, [n, l]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(l, "R");
    await k.pluck(n, "L");
    k.holding.L = k.holding.R = null;
    const wide = (body.small.w * 1.6) / (n.w * 0.8);
    const shaftTop = () => ({ x: S.x + tall * 0.12, y: S.feet - tall * 1.55 });
    const len = tall * 0.95;
    await k.act(420, (u) => {
      const e = io(u), st = shaftTop();
      n.sx = mix(n.sx, wide, e); n.sy = mix(n.sy, wide * 0.5, e); n.at(mix(n.cx, st.x, e), mix(n.cy, st.y, e));
      l.sy = mix(l.sy, len / (l.h * 0.72), e); l.sx = mix(l.sx, 1.3, e); l.at(mix(l.cx, st.x, e), mix(l.cy, st.y + len / 2, e)); l.rot = 0;
      body.reach(null, { x: l.cx, y: l.cy + len * 0.3 });
    });
    const drops = [];
    k.paint((g, t) => {
      g.save(); g.strokeStyle = t.dark; g.lineWidth = 1.2; g.lineCap = "round";
      for (const d of drops) { g.globalAlpha = d.a; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - 1, d.y + 5); g.stroke(); }
      g.restore();
    });
    let last = 0;
    await k.act(2400, (u) => {
      const t = u * 2.4, dt = t - last; last = t;
      const sway = 0.06 * Math.sin(t * 3), st = shaftTop();
      n.at(st.x + sway * 10, st.y); n.rot = sway; l.at(st.x + sway * 4, st.y + len / 2); l.rot = sway * 0.4;
      body.reach(null, { x: l.cx, y: l.cy + len * 0.3 });
      body.set({ face: u > 0.7 ? "cheer" : u > 0.4 && u < 0.45 ? "blink" : "idle" });
      const edge = n.w * n.sx * 0.45;
      for (const d of drops) { d.y += 120 * dt; if (Math.abs(d.x - n.cx) < edge && d.y > n.cy - n.h * n.sy * 0.25 && !d.hit) { d.hit = true; d.x = n.cx + Math.sign(d.x - n.cx) * edge; } if (d.y > S.feet) d.a = 0; }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].a <= 0) drops.splice(i, 1);
      if (u < 0.85 && Math.random() < dt * 22) drops.push({ x: S.x + (Math.random() - 0.5) * tall * 2, y: S.feet - tall * 2.1, a: 0.6 });
      k.say(u > 0.6 ? "cosy" : null, (u - 0.6) / 0.4);
    });
    k.say(null); k.paint(null);
    await k.homeAll([n, l]);
  },
};

export default [cup, table, slide, hula, boat, bubbles, trampoline, umbrella];
