// Unit checks for the sprite tricks' pure parts (no browser): the water settles every letter back home exactly,
// a swimmer really parts the letters, the tap reaction pushes away from the tapped side and ends at rest,
// the safe-letter rules, and every trick in the library has the right shape. Run: node scripts/guide/tricks/test-tricks.mjs
import { makePool, swimPath, WATER } from "../../../src/guide/tricks/water.js";
import { reaction, zoneOf } from "../../../src/guide/tricks/nudge.js";
import { CARE, PRICE, NEVER } from "../../../src/guide/tricks/safe.js";

let fails = 0, n = 0;
const ok = (cond, what) => { n++; if (!cond) { fails++; console.log("FAIL", what); } };

// 1. water: a row of 40 letters, a swimmer crossing at 160 px/s, then nobody
{
  const letters = Array.from({ length: 40 }, (_, i) => ({ cx: 10 + i * 9, cy: 100, w: 8 }));
  const pool = makePool(letters);
  const path = swimPath({ left: -20, right: 380, y: 100, amp: 12, dir: 1 });
  let maxSpread = 0;
  const T = 2.5, dt = 1 / 60;
  for (let t = 0; t < T; t += dt) {
    const p = path(t / T);
    pool.step(dt, [{ x: p.x, y: p.y, r: 20, vx: p.vx / T, vy: p.vy / T }]);
    maxSpread = Math.max(maxSpread, pool.spread());
  }
  ok(maxSpread > 6, `swimmer parts the letters (max ${maxSpread.toFixed(1)} px)`);
  ok(maxSpread <= WATER.max + 0.01, `no letter goes past the limit (${maxSpread.toFixed(1)} <= ${WATER.max})`);
  let settleT = 0;
  while (!pool.settled() && settleT < 6) { pool.step(dt, []); settleT += dt; }
  ok(pool.settled(), `all letters settle (${settleT.toFixed(2)} s after the swimmer leaves)`);
  ok(settleT < 3.0, `they settle within 3 s (${settleT.toFixed(2)} s)`);
  ok(pool.floats.every((q) => q.x === 0 && q.y === 0 && q.r === 0), "settled letters are exactly home (0 px, 0 rad)");
  // it should feel like water: at least one letter overshoots home (sways) on the way back
  const pool2 = makePool([{ cx: 0, cy: 0, w: 8 }]);
  pool2.floats[0].x = 10;
  pool2.floats[0].awake = true;
  let crossed = false;
  for (let t = 0; t < 2; t += dt) { pool2.step(dt, []); if (pool2.floats[0].x < -0.2) crossed = true; }
  ok(crossed, "a displaced letter sways past home once (underdamped, like a float)");
  // frame-rate independence: 30 fps and 120 fps give nearly the same path
  const run = (fps) => { const p = makePool([{ cx: 0, cy: 0, w: 8 }]); p.floats[0].x = 10; p.floats[0].awake = true; for (let i = 0; i < Math.round(0.4 * fps); i++) p.step(1 / fps, []); return p.floats[0].x; };
  ok(Math.abs(run(30) - run(120)) < 0.6, `same motion at 30 and 120 fps (${run(30).toFixed(2)} vs ${run(120).toFixed(2)})`);
  // letters far from the swimmer never wake (cheap: only nearby letters cost anything)
  const far = makePool([{ cx: 0, cy: 500, w: 8 }]);
  far.step(0.1, [{ x: 0, y: 0, r: 20, vx: 100, vy: 0 }]);
  ok(!far.floats[0].awake, "a letter far away stays asleep");
}

// 2. tap reaction
{
  ok(zoneOf(0.5, 0.1) === "head" && zoneOf(0.5, 0.95) === "feet" && zoneOf(0.1, 0.5) === "left" && zoneOf(0.9, 0.5) === "right" && zoneOf(0.5, 0.55) === "middle", "zones");
  const parse = (f) => { const m = f.transform.match(/translate\(([-\d.]+)px,([-\d.]+)px\) rotate\(([-\d.]+)deg\) scale\(([-\d.]+),([-\d.]+)\)/); return m.slice(1).map(Number); };
  for (const [zone, fx, fy] of [["left", 0.1, 0.5], ["right", 0.9, 0.5], ["head", 0.5, 0.1], ["feet", 0.5, 0.95], ["middle", 0.5, 0.55]]) {
    const { frames, ms } = reaction(zone, fx, fy);
    ok(frames.length > 10 && ms > 300 && ms < 1200, `${zone}: frames and time`);
    ok(frames.every((f) => /^translate\(.+\) rotate\(.+\) scale\(.+\)$/.test(f.transform)), `${zone}: transform only`);
    const last = parse(frames[frames.length - 1]);
    ok(last.join(",") === "0,0,0,1,1", `${zone}: ends exactly at rest`);
    const early = parse(frames[2]);
    if (zone === "left") ok(early[0] > 0, "tap on the left pushes it right");
    if (zone === "right") ok(early[0] < 0, "tap on the right pushes it left");
    if (zone === "feet") ok(Math.min(...frames.map((f) => parse(f)[1])) < -8, "tap on the feet makes it hop");
    if (zone === "head") ok(Math.min(...frames.map((f) => parse(f)[4])) < 0.9, "tap on the head squashes it");
  }
  const spin = reaction("middle", 0.5, 0.5, 1, true);
  ok(Math.abs(parse(spin.frames[spin.frames.length - 2])[2]) > 300, "three quick taps: a whole turn");
}

// 3. safe rules
{
  ok(CARE.test("Contains peanuts. Allergy warning"), "allergy text is careful");
  ok(!CARE.test("A 2019 study found more fibre"), "citing a study is not careful by itself (the link is kept out on its own)");
  ok(CARE.test("By continuing you consent to cookies"), "consent text is careful");
  ok(PRICE.test("costs $4.50"), "price is careful");
  ok(PRICE.test("₹120 a kilo"), "rupee price is careful");
  ok(!CARE.test("Lentils soak up the flavour of the spices."), "plain prose is fine");
  ok(NEVER.has("dose") && NEVER.has("not"), "never borrow from dose or not");
}

// 4. the library's shape (the modules are loaded without a page: they must not touch the DOM at import)
{
  const { LIBRARY } = await import("../../../src/guide/tricks/library/index.js");
  ok(LIBRARY.length >= 15, `at least 15 letter tricks (${LIBRARY.length})`);
  const names = new Set();
  for (const t of LIBRARY) {
    ok(typeof t.name === "string" && /^[a-z-]+$/.test(t.name) && !names.has(t.name), `name ${t.name}`);
    names.add(t.name);
    ok(typeof t.title === "string" && t.title.length > 8, `${t.name}: title`);
    ok(Array.isArray(t.want) && t.want.length >= 1 && t.want.every((w) => typeof w === "string" && /^[a-z]+$/.test(w)), `${t.name}: want is lowercase letters`);
    ok(typeof t.run === "function", `${t.name}: run`);
    ok(!/sling|bow|arrow|sword|gun|knife|dagger|spear|axe|bomb|cannon/i.test(t.name + t.title), `${t.name}: gentle (no weapon-like objects)`);
  }
  for (const want of ["handful", "binoculars", "jump-rope"]) ok(names.has(want), `named trick ${want}`);
}

console.log(`${n - fails} of ${n} checks pass`);
process.exit(fails ? 1 : 0);
