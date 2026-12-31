// Letters as everyday things, part 2 (letters together): an o and an l as a balloon, an l on an o as a seesaw,
// an o and an l as a unicycle, o-l-o as a little dumbbell, a v upside down as a party hat, a u on an l as a hoop
// for an o. Body-agnostic. See named.js for the shape of a trick.
import { mix, io, out, hump, clamp, dots } from "../kit.js";

const BASE = 0.77;
const stand = (L, x, floor) => L.at(x, floor - (BASE - 0.5) * L.h * L.sy);
const PARTY = ["#e4572e", "#f3a712", "#29bf12", "#4ea5d9", "#a06cd5"];

export const balloon = {
  name: "balloon", title: "An o blown up as a balloon on an l string", want: ["o", "l"], width: 1.8,
  async run(k, [o, l]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(l, "R");
    await k.pluck(o, "L");
    k.holding.L = k.holding.R = null;
    const hand = () => ({ x: body.st.x + tall * 0.45, y: body.st.feet - tall * 0.8 });
    const str = tall * 0.62;
    const lay = (rise = 0, sway = 0) => {
      const h = hand(), top = { x: h.x + sway * 8, y: h.y - str };
      l.sy = str / (l.h * 0.72); l.sx = 1.1; l.at((h.x + top.x) / 2, (h.y + top.y) / 2); l.rot = Math.atan2(top.x - h.x, h.y - top.y);
      o.at(top.x, top.y - o.h * o.sy * 0.22); o.rot = sway * 0.3;
      body.reach(null, h);
    };
    // it blows the o up: three puffs
    for (let i = 0; i < 3; i++) await k.act(300, (u) => { o.sx = o.sy = mix(k.big(o, 0.3) * (1 + i * 0.35), k.big(o, 0.3) * (1 + (i + 1) * 0.35), out(u)); body.set({ face: u < 0.5 ? "speak" : "idle", sx: 1 + 0.06 * hump(u) }); lay(); });
    // it floats, lifting the sprite a little, then lets it down
    await k.act(2000, (u) => {
      const rise = hump(u) * tall * 0.32, sway = Math.sin(u * 9);
      body.set({ feet: S.feet - rise, face: "cheer", sx: 1, rot: sway * 0.04 });
      body.legs(rise > 3 ? { x: S.x - tall * 0.15, y: S.feet - rise + tall * 0.06 } : undefined, rise > 3 ? { x: S.x + tall * 0.12, y: S.feet - rise + tall * 0.1 } : undefined);
      lay(rise, sway);
      k.say(u > 0.3 && u < 0.8 ? "up!" : null, (u - 0.3) / 0.5);
    });
    k.say(null); body.legs(undefined); body.set({ feet: S.feet, rot: 0 });
    await k.act(300, (u) => { o.sx = o.sy = mix(o.sx, 1.2, io(u)); lay(); });      // a slow fssst as it goes down
    await k.homeAll([o, l]);
  },
};

export const seesaw = {
  name: "seesaw", title: "An l laid on an o as a seesaw, an a on the other end", want: ["o", "l", "aemnrsu"], width: 2.8,
  async run(k, [o, l, a]) {
    const { body, tall } = k, S = { ...body.st };
    const px = S.x + tall * 0.75;
    await k.pluck(o, "R");
    k.holding.R = null;
    const os = k.big(o, 0.3);
    await k.act(300, (u) => { o.sx = o.sy = mix(o.sx, os, out(u)); stand(o, mix(o.cx, px, out(u)), S.feet); });
    const pivot = { x: px, y: S.feet - o.h * os * 0.42 };
    await k.pluck(l, "L");
    k.holding.L = null;
    const half = tall * 0.95, ls = half * 2 / (l.h * 0.72);
    const plank = (ang) => { l.sx = 1.6; l.sy = ls; l.rot = Math.PI / 2 + ang; l.at(pivot.x, pivot.y - 2); };
    const endOf = (side, ang) => ({ x: pivot.x + side * Math.cos(ang) * half, y: pivot.y - 3 + side * Math.sin(ang) * half });
    await k.act(320, (u) => { const e = io(u); l.sx = mix(l.sx, 1.6, e); l.sy = mix(l.sy, ls, e); l.rot = mix(l.rot, Math.PI / 2 + 0.3, e); l.at(mix(l.cx, pivot.x, e), mix(l.cy, pivot.y - 2, e)); });
    a.lift();
    const as = k.big(a, 0.32);
    await k.fly(a, () => endOf(1, 0.3), 360, { arc: 20, s: as, spin: 1 });
    // up on the low end... the sprite hops on the high one, and they teeter
    const e0 = endOf(-1, 0.3);
    await body.hop({ x: e0.x, feet: e0.y }, 22);
    await k.act(2400, (u) => {
      const ang = 0.3 * Math.cos(u * Math.PI * 4) * (1 - 0.3 * u);
      plank(ang);
      const me = endOf(-1, ang), it = endOf(1, ang);
      body.set({ x: me.x, feet: me.y, face: ang < 0 ? "cheer" : "idle", rot: ang * 0.3 });
      a.at(it.x, it.y - a.h * as * 0.3); a.rot = ang;
      body.reach({ x: me.x - tall * 0.3, y: me.y - tall * 1.1 }, { x: me.x + tall * 0.35, y: me.y - tall * 1.05 });
      k.say(u > 0.7 ? "wheee" : null, (u - 0.7) / 0.3);
    });
    k.say(null); body.reach(null, null);
    await body.hop({ x: S.x, feet: S.feet }, 20);
    await k.homeAll([a, l, o]);
  },
};

export const unicycle = {
  name: "unicycle", title: "An o and an l as a unicycle", want: ["o", "l"], width: 2.6,
  async run(k, [o, l]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(o, "R");
    await k.pluck(l, "L");
    k.holding.L = k.holding.R = null;
    const r = tall * 0.26, os = (r * 2) / (o.w * 0.85), post = tall * 0.5;
    const ride = (x, wob) => {
      const hub = { x, y: S.feet - r };
      o.sx = o.sy = os; o.at(hub.x, hub.y); o.rot = (x - S.x) / r;
      l.sx = 1.3; l.sy = post / (l.h * 0.72); l.rot = wob * 0.5; l.at(hub.x + Math.sin(wob) * post / 2, hub.y - post / 2);
      return { x: hub.x + Math.sin(wob) * post, feet: hub.y - post };
    };
    await k.act(360, (u) => { const e = io(u); const seat = ride(S.x, 0); o.at(mix(o.cx, S.x, e), o.cy); body.set({ face: "speak" }); void seat; });
    const top = ride(S.x, 0);
    await body.hop(top, 20);
    const span = tall * 0.6;
    await k.act(2600, (u) => {
      const x = S.x + Math.sin(u * Math.PI * 2) * span, wob = 0.18 * Math.sin(u * Math.PI * 7);
      const seat = ride(x, wob);
      body.set({ x: seat.x, feet: seat.feet, rot: wob, face: Math.abs(wob) > 0.15 ? "speak" : "cheer" });
      body.reach({ x: seat.x - tall * 0.62, y: seat.feet - tall * 0.75 - wob * 10 }, { x: seat.x + tall * 0.62, y: seat.feet - tall * 0.75 + wob * 10 });
      body.legs({ x: seat.x - r * 0.5 + Math.cos(o.rot) * 3, y: S.feet - r + Math.sin(o.rot) * r * 0.5 }, { x: seat.x + r * 0.5 - Math.cos(o.rot) * 3, y: S.feet - r - Math.sin(o.rot) * r * 0.5 });
      k.say(Math.abs(wob) > 0.16 ? "whoa" : null, 0.5);
    });
    k.say(null); body.legs(undefined); body.reach(null, null);
    await body.hop({ x: S.x - tall * 0.5, feet: S.feet }, 20);
    await k.homeAll([o, l]);
  },
};

export const dumbbell = {
  name: "dumbbell", title: "o-l-o as a little dumbbell, lifted", want: ["o", "l", "o"], width: 1.8,
  async run(k, [o1, l, o2]) {
    const { body, tall } = k, S = { ...body.st };
    for (const [x, side] of [[o1, "R"], [l, "L"], [o2, "R"]]) await k.pluck(x, side, { keep: false });
    const half = body.small.w * 0.62, os = k.big(o1, 0.3);
    const bar = (y, tilt = 0) => {
      l.sx = 1.5; l.sy = (half * 2) / (l.h * 0.72); l.rot = Math.PI / 2 + tilt; l.at(S.x, y);
      o1.sx = o1.sy = os; o1.at(S.x - Math.cos(tilt) * half, y - Math.sin(tilt) * half);
      o2.sx = o2.sy = os; o2.at(S.x + Math.cos(tilt) * half, y + Math.sin(tilt) * half);
      body.reach({ x: S.x - half * 0.45, y: y - Math.sin(tilt) * half * 0.45 }, { x: S.x + half * 0.45, y: y + Math.sin(tilt) * half * 0.45 });
    };
    await k.act(360, (u) => bar(mix(S.feet - tall * 0.35, S.feet - tall * 0.45, io(u))));
    // strain... and up!
    await k.act(700, (u) => { bar(S.feet - tall * 0.45 - Math.sin(u * 40) * 1.5, Math.sin(u * 30) * 0.05); body.set({ face: "speak", sy: 0.94 }); k.say("hup", u); });
    await k.act(320, (u) => { bar(mix(S.feet - tall * 0.45, S.feet - tall * 1.45, out(u))); body.set({ sy: mix(0.94, 1.04, u) }); });
    await k.act(900, (u) => { bar(S.feet - tall * 1.45 + Math.sin(u * 20) * 1.2, Math.sin(u * 12) * 0.04); body.set({ face: "cheer", sy: 1 }); k.say("strong!", u); });
    k.say(null);
    await k.act(320, (u) => bar(mix(S.feet - tall * 1.45, S.feet - tall * 0.4, io(u))));
    await k.homeAll([o1, l, o2]);
  },
};

export const partyHat = {
  name: "party-hat", title: "A v turned over as a party hat, and a little dance", want: ["v"], width: 1.8,
  async run(k, [v]) {
    const { body, tall } = k, S = { ...body.st };
    await k.pluck(v, "R");
    k.holding.R = null;
    const s = (body.small.w * 0.5) / (v.w * 0.85);
    const crown = () => { const h = body.head(); return { x: h.x, y: h.y - v.h * s * 0.12, rot: Math.PI + body.st.rot }; };
    await k.act(360, (u) => { const e = out(u), c = crown(); v.sx = v.sy = mix(v.sx, s, e); v.at(mix(v.cx, c.x, e), mix(v.cy, c.y, e) - hump(u) * 22); v.rot = mix(0, c.rot, e); body.reach(null, { x: v.cx, y: v.cy }); });
    body.reach(null, null);
    const bits = [];
    k.paint((g) => { for (const b of bits) dots(g, [b], b.fill); });
    let last = 0;
    await k.act(2200, (u) => {
      const t = u * 2.2, dt = t - last; last = t;
      const step = Math.sin(t * Math.PI * 3);
      body.set({ x: S.x + step * 4, rot: step * 0.12, flip: Math.sin(t * Math.PI * 1.5) < 0, feet: S.feet - Math.abs(step) * 5, face: "cheer" });
      body.reach({ x: S.x - tall * 0.55, y: S.feet - tall * (1.1 + 0.2 * step) }, { x: S.x + tall * 0.55, y: S.feet - tall * (1.1 - 0.2 * step) });
      const c = crown(); v.at(c.x, c.y); v.rot = c.rot;
      for (const b of bits) { b.y += b.vy * dt; b.x += b.vx * dt; b.vy += 60 * dt; b.a -= dt * 0.6; }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].a <= 0) bits.splice(i, 1);
      if (u < 0.6 && Math.random() < dt * 30) bits.push({ x: S.x + (Math.random() - 0.5) * tall, y: S.feet - tall * 1.7, r: 1.6, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, a: 0.9, fill: PARTY[(Math.random() * PARTY.length) | 0] });
      k.say(u > 0.5 ? "yay!" : null, (u - 0.5) / 0.5);
    });
    k.say(null); k.paint(null); body.set({ x: S.x, rot: 0, flip: false, feet: S.feet }); body.reach(null, null);
    await k.homeAll([v]);
  },
};

export const hoop = {
  name: "hoop", title: "A u on an l as a hoop; an o goes in", want: ["o", "u", "l"], width: 2.6,
  async run(k, [o, u_, l]) {
    const { body, tall } = k, S = { ...body.st };
    const px = S.x + tall * 0.95, pole = tall * 1.3;
    await k.pluck(l, "R");
    k.holding.R = null;
    await k.act(300, (e) => { const v = out(e); l.sx = mix(l.sx, 1.6, v); l.sy = mix(l.sy, pole / (l.h * 0.72), v); l.rot = 0; l.at(mix(l.cx, px, v), mix(l.cy, S.feet - pole / 2, v)); });
    await k.pluck(u_, "L");
    k.holding.L = null;
    const us = (tall * 0.55) / (u_.w * 0.8), rim = { x: px - tall * 0.2, y: S.feet - pole };
    await k.fly(u_, rim, 340, { arc: 18, s: us });
    await k.pluck(o, "R");
    const os = k.big(o, 0.26);
    // dribble twice, then a shot up and in
    for (let i = 0; i < 2; i++) await k.act(380, (e) => { const h = body.hand("R"); o.sx = o.sy = os; o.at(S.x + tall * 0.42, mix(S.feet - tall * 0.75, S.feet - o.h * os * 0.25, 1 - Math.abs(1 - e * 2))); body.set({ face: "speak" }); void h; });
    k.letGo("R");
    const from = { x: o.cx, y: o.cy };
    await k.act(700, (e) => {
      o.at(mix(from.x, rim.x, e), mix(from.y, rim.y - 4, e) - Math.sin(Math.PI * e) * tall * 0.9); o.rot = e * 6;
      body.reach(null, e < 0.3 ? { x: S.x + tall * 0.4, y: S.feet - tall * 1.3 } : null);
    });
    await k.act(360, (e) => { o.at(rim.x, rim.y + e * tall * 0.4); o.o = 1; });
    await k.act(800, (e) => { body.set({ face: "cheer", feet: S.feet - hump(e * 2) * tall * 0.2 }); k.say("swish!", e); });
    k.say(null); body.set({ feet: S.feet });
    await k.homeAll([o, u_, l]);
  },
};

export default [balloon, seesaw, unicycle, dumbbell, partyHat, hoop];
