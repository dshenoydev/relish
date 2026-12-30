// Do the eyes stay in their sockets, and do the lids shut completely? Every act (idle, the walk's moves, the letter
// tricks' acts) on every body, with the pointer's gaze pushed to its extremes. Run against the dev server:
//   node scripts/guide/three/eyes-check.mjs [bodies=all] [--save=before|after] [--base=http://localhost:4741]
// --save writes one sheet of the worst frames to ../shots/eyes/<name>-*.png. Exit 1 if anything is out of tolerance.
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";
import { MODELS } from "../../../src/guide/three/support.js";
import { animator, squashed, BLINK_LEN } from "../../../src/guide/three/acts.js";

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const bodies = (process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2].split(",") : MODELS);
const base = arg("base", "http://localhost:4741"), save = arg("save", "");
const SHOTS = "D:/scratch/relish-sprite-world/shots/eyes";

// world units; the guide's square is 3 across, so 0.01 is under half a pixel on a 140 px guide
export const TOL = { out: 0.008, slip: 0.02, leak: 0, bite: 0.02 };      // bite: fraction of an iris hidden with the lids open
const pupilsOnly = process.argv.includes("--pupils-only");

const sides = [-1, 1], aim = (ys) => sides.flatMap((x) => ys.map((y) => ({ x, y })));
const AIMS = { point: aim([-0.9, -0.3, 0.4]), touch: aim([-1]), reach: aim([-0.6, 0.4]), tug: aim([-0.6, 0.4]), dust: aim([0]), fly: [{ dirX: -1 }, { dirX: 1 }] };
const LOOKS = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];
// stage.turn: the letter tricks tip the whole body (play.js)
const TURNS = [[0, 0, 0], [0, 0, 0.5], [0, 0, -0.5]];

function specsFor(acts) {
  const specs = [];
  for (const [act, dur] of Object.entries(acts))
    for (const opts of AIMS[act] || [{}]) {
      const len = dur || 2.4;
      for (let t = 0; t <= len + 1e-6; t += 0.08) specs.push({ act, t: +t.toFixed(2), opts, bt: +(0.2 + t * 7.3).toFixed(2) });
      for (const t of [0.1, 0.3, 0.5, 0.8].map((u) => u * len)) {
        for (const look of LOOKS) specs.push({ act, t: +t.toFixed(2), opts, look, bt: 6.3 });
        for (const turn of TURNS.slice(1)) specs.push({ act, t: +t.toFixed(2), opts, turn });
      }
    }
  // shut: a blink on top of every act, the gaze anywhere. Nothing of an eye may show.
  for (const act of Object.keys(acts)) for (const look of LOOKS) specs.push({ act, t: 0.4, look, face: { lid: 1 }, shut: true, opts: (AIMS[act] || [{}])[0] });
  for (const happy of [0.5, 1]) for (const lookY of [-1, 0, 1]) specs.push({ face: { lid: 1, happy, lookY }, shut: true });
  return specs;
}

// bitten pupils: every gaze extreme (and half way) at every yaw the page can show, then every act with the pointer's gaze on top
function pupilSpecs(acts) {
  const specs = [], g = [-2, -1, -0.5, 0, 0.5, 1, 2];
  for (const x of g) for (const y of g) specs.push({ face: { lookX: x, lookY: y } });
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const yaw of [-0.56, -0.28, 0.28, 0.56]) specs.push({ face: { lookX: x, lookY: y }, turn: [0, yaw, 0] });
  for (const [act, dur] of Object.entries(acts))
    for (const opts of AIMS[act] || [{}]) for (const u of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]) {
      const t = +(u * (dur || 2.4)).toFixed(2);
      for (const look of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]) specs.push({ act, t, opts, look });
    }
  return specs;
}
const SHEET = [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2]].map(([x, y]) => [`look ${x},${y}`, { face: { lookX: x, lookY: y } }])
  .concat([["look 2,1 yaw .56", { face: { lookX: 2, lookY: 1 }, turn: [0, 0.56, 0] }], ["touch", { act: "touch", t: 0.7, opts: { x: -1 } }], ["cheer", { act: "cheer", t: 0.5 }], ["clap", { act: "clap", t: 0.7 }]]);

// Blink timing, on the animator itself (no browser), at 30 frames a second, ten minutes each. Two runs: `rest` (nothing but
// breathing, so the gaps are the rest gaps the design sets) and `acts` (every act played over and over, so the gaze and
// landing blinks mix in and the gaps are not the rest gaps).
function blinkRun(withActs) {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const a = animator(rand), dt = 1 / 30, acts = ["land", "hop", "cheer", "talk", "wave", "think", "point", "touch", "giggle", "clap", "fly"];
  const starts = [], ends = [], full = [], closing = [], opening = [];
  let on = false, t = 0, began = 0, shutAt = -1, openAt = -1, prev = 0, badSquash = 0, startSquash = 0, lastAct = 0, i = 0;
  for (; t < 600; t += dt) {
    if (withActs && t - lastAct > 4.3) { lastAct = t; a.stop(); a.play(acts[i++ % acts.length]); }
    const p = a.step(dt);
    if (a.blinking && !on) { began = t; shutAt = -1; starts.push(t); if (squashed(p)) startSquash++; }
    if (a.blinking && shutAt < 0 && p.face.lid >= 0.999) { shutAt = t; openAt = -1; }   // fully shut: the hold starts here
    if (a.blinking && shutAt >= 0 && openAt < 0 && p.face.lid < 0.999) openAt = t;      // the lid has begun to open
    if (on && !a.blinking) { ends.push(t); full.push(t - began); if (shutAt >= 0) { closing.push(shutAt - began); if (openAt >= 0) opening.push(t - openAt); } }
    if (a.blinking && squashed(p) && p.face.lid > prev + 0.01) badSquash++;       // lids coming down on a squashed head
    on = a.blinking; prev = p.face.lid;
  }
  // the interval between blinks: from one blink's end to the next one's start (the rest gap, or the double's short wait)
  const gaps = starts.slice(1).map((x, j) => x - ends[j]).filter((g) => g > 0), singles = gaps.filter((g) => g > 1), doubles = gaps.filter((g) => g <= 1);
  const mean = (l) => +(l.reduce((s, x) => s + x, 0) / (l.length || 1)).toFixed(3);
  const r = { blinks: starts.length, seconds: mean(full), closeToShut: mean(closing), shutToOpen: mean(opening),
    restGapMin: +Math.min(...singles).toFixed(2), restGapMean: mean(singles), restGapMax: +Math.max(...singles).toFixed(2),
    doubles: doubles.length, doubleWaitMin: +Math.min(...doubles, 9).toFixed(2), doubleWaitMax: +Math.max(...doubles, 0).toFixed(2),
    startedSquashed: startSquash, closingSquashed: badSquash, designed: BLINK_LEN };
  r.bad = startSquash + badSquash;
  // the timing targets are judged on the rest run. Gaps under 2 s and waits under 0.3 s can be gaze or landing blinks
  // (they are triggered on purpose), which this run does not separate from the timer's, so only the mean and the top are judged.
  if (!withActs) {
    r.bad += (r.closeToShut < 0.06 || r.closeToShut > 0.1 ? 1 : 0) + (r.shutToOpen < 0.1 || r.shutToOpen > 0.14 ? 1 : 0)
      + (r.restGapMean < 3.5 || r.restGapMean > 6 || r.restGapMax > 8.05 ? 1 : 0);
  }
  return r;
}
const blink = { rest: blinkRun(false), acts: blinkRun(true) };
console.log("BLINK", JSON.stringify(blink));

const c = await open({ w: 500, h: 500 });
await c.go(`${base}/scripts/guide/three/eyes-check.html`, 1500);
for (let i = 0; i < 120 && !(await c.ev("window.ready === true")); i++) await sleep(500);
if (!(await c.ev("window.ready === true"))) { console.log("harness did not load", c.errs.slice(0, 5)); await c.close(); process.exit(2); }
const ACTNAMES = await c.ev("window.acts");
const bspecs = pupilSpecs(ACTNAMES), bitten = { checked: 0, bad: 0, max: 0, bodies: {} };
for (const body of bodies) {
  const res = [];
  for (let i = 0; i < bspecs.length; i += 100) {
    const r = await c.ev(`bite(${JSON.stringify(body)}, ${JSON.stringify(bspecs.slice(i, i + 100))})`);
    if (!Array.isArray(r)) { console.log("failed", body, String(r).slice(0, 600)); process.exit(2); }
    res.push(...r);
  }
  let n = 0, max = 0, at = null;
  res.forEach((r, i) => { if (!r) return; bitten.checked++; const w = Math.max(...r); if (w > TOL.bite) n++; if (w > max) { max = w; at = bspecs[i]; } });
  bitten.bad += n; bitten.max = Math.max(bitten.max, max); bitten.bodies[body] = { bad: n, max };
  console.log(body.padEnd(11), `pupils bitten ${n} (worst ${(max * 100).toFixed(1)}% ${n ? JSON.stringify(at) : ""})`);
}
console.log("PUPILS", JSON.stringify({ checked: bitten.checked, bad: bitten.bad, max: bitten.max, tol: TOL.bite }));
if (save) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await c.ev("window.tiles = []");
  for (const body of bodies) for (const [cap, s] of SHEET)
    await c.ev(`(async () => window.tiles.push([await face(${JSON.stringify(body)}, ${JSON.stringify(s)}), ${JSON.stringify(`${body} ${cap}`)}]))()`);
  const url = await c.ev(`sheetOf(window.tiles, ${SHEET.length}, 180)`);
  fs.writeFileSync(`${SHOTS}/pupils-${save}.png`, Buffer.from(url.split(",")[1], "base64"));
}
if (pupilsOnly) { if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5)); await c.close(); process.exit(bitten.bad ? 1 : 0); }
const specs = specsFor(ACTNAMES);
// The scroll sandwich (src/guide/world/scroll-sandwich.js) is not in three/acts.js, so it was never in the list above and
// its dizzy frames were never looked at. Its DIZZY step runs from 0.75 s to 1.35 s; those frames are named "dizzy" here, so
// the harness answers with the named exemption instead of a measurement. Its other steps are flat sprite art, not 3D eyes.
for (let t = 0.75; t < 1.35 - 1e-6; t += 0.08) specs.push({ act: "scroll-sandwich", t: +t.toFixed(2), opts: {}, eyes: "dizzy" });
const total = { frames: 0, out: 0, slip: 0, centre: 0, leak: 0 }, exempt = {};
const worst = { out: null, slip: null, leak: null }, rows = [], perBody = [];
for (const body of bodies) {
  const res = [];
  for (let i = 0; i < specs.length; i += 250) {
    const r = await c.ev(`measure(${JSON.stringify(body)}, ${JSON.stringify(specs.slice(i, i + 250))})`);
    if (!Array.isArray(r)) { console.log("failed", body, String(r).slice(0, 600)); process.exit(2); }
    res.push(...r);
  }
  const n = { out: 0, slip: 0, centre: 0, leak: 0 }, max = { out: 0, slip: 0, leak: 0 }, acts = new Set();
  res.forEach((r, i) => {
    if (typeof r === "string") { exempt[r] = (exempt[r] || 0) + 1; return; }      // a named exemption, never a silent pass
    const [out, slip, centre, leak] = r;
    const bad = { out: out > TOL.out, slip: slip > TOL.slip, centre: !!centre, leak: leak > TOL.leak };
    for (const k in bad) if (bad[k]) { n[k]++; acts.add(`${k}:${specs[i].act}`); }
    for (const [k, val] of [["out", out], ["slip", slip], ["leak", leak]]) {
      max[k] = Math.max(max[k], val);
      if (bad[k] && val > (worst[k]?.val ?? 0)) worst[k] = { val, body, spec: specs[i] };
    }
  });
  total.frames += res.filter((r) => typeof r !== "string").length; for (const k in n) total[k] += n[k];
  perBody.push({ body, ...n, max });
  console.log(body.padEnd(11), `frames ${res.length} (exempt ${res.filter((r) => typeof r === "string").length})  out ${n.out} (max ${max.out})  slip ${n.slip} (max ${max.slip})  centre ${n.centre}  leak ${n.leak} (max ${max.leak}px)`);
  // the worst frame of each kind on this body, for the sheet
  if (save) for (const [k, j] of [["out", 0], ["slip", 1], ["leak", 3]]) {
    let bi = -1; res.forEach((r, i) => { if (typeof r !== "string" && (bi < 0 || r[j] > res[bi][j])) bi = i; });
    rows.push({ k, body, spec: specs[bi], val: res[bi][j] });
  }
}
console.log("EXEMPT", JSON.stringify(exempt), "(deliberate non-eyes, not checked)");
console.log("TOTAL", JSON.stringify(total), `acts ${Object.keys(await c.ev("window.acts")).length}, bodies ${bodies.length}`);
if (save) {
  fs.mkdirSync(SHOTS, { recursive: true });
  // the same frames before and after: "before" picks them and remembers them, "after" draws those
  const list = `${SHOTS}/frames.json`;
  const pick = save !== "before" && fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")) : rows;
  if (save === "before") fs.writeFileSync(list, JSON.stringify(rows));
  for (const k of ["out", "slip", "leak"]) {
    await c.ev("window.tiles = []");
    for (const r of pick.filter((x) => x.k === k)) {
      const s = r.spec, cap = `${r.body} ${s.act} t=${s.t ?? 0}${s.look ? " look " + s.look : ""}${s.shut ? " SHUT" : ""}`;
      await c.ev(`(async () => window.tiles.push([await snap(${JSON.stringify(r.body)}, ${JSON.stringify(s)}), ${JSON.stringify(cap)}]))()`);
    }
    const url = await c.ev("sheetOf(window.tiles, 4)");
    fs.writeFileSync(`${SHOTS}/${save}-${k}.png`, Buffer.from(url.split(",")[1], "base64"));
  }
  fs.writeFileSync(`${SHOTS}/${save}.json`, JSON.stringify({ total, blink, exempt, perBody, worst, TOL }, null, 1));
}
if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5));
await c.close();
process.exit(total.out + total.slip + total.centre + total.leak + blink.rest.bad + blink.acts.bad + bitten.bad ? 1 : 0);
