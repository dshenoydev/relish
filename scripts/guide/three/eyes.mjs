// Is an eye ever covered by an arm or a held thing? Steps through every act for every costume (flat-colour renders).
//   node scripts/guide/three/eyes.mjs <bodies> [costumes|all] [base] [--fine | --coarse]     (vite dev server running)
// Lists every costume and act whose worst moment hides more than 4% of one eye, and writes the worst moments as jobs for
// shots.mjs to D:/scratch/relish-sprite/tmp/props/worst-<body>.json.
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const ALL = "none,boxing,climbing,cricket,running,swimming,dancing,music,gardening,reading,gaming,football";
const [, , bodies = "cardamom", wears = "all", base = "http://localhost:4731"] = process.argv.filter((a) => !a.startsWith("--"));
const fine = process.argv.includes("--fine"), coarse = process.argv.includes("--coarse");

// each act: how long to step through, and the directions it can be aimed
const sides = [-1, 1], aim = (ys) => sides.flatMap((x) => ys.map((y) => ({ x, y })));
const ACTS = {
  idle: [1], fly: [1.2], skid: [0.7], wave: [1.7], talk: [5], think: [1.6], point: [1.1, aim([-0.9, -0.3, 0.4])], touch: [1.8, aim([-1])],
  cheer: [1.6], clap: [1.5], giggle: [1.1], doze: [3], hop: [0.62], peek: [1.9], crawl: [1.5], swim: [1.6], float: [1.5],
  reach: [1, aim([-0.6, 0.4])], tug: [0.6, aim([-0.6, 0.4])], hold: [0.5], toss: [0.75], proud: [0.9], dust: [1.1, aim([0])],
  leap: [0.3], land: [0.85],
};
const jobs = [];
for (const [act, [dur, aims = [{}]]] of Object.entries(ACTS))
  for (const opts of aims)
    for (let t = 0; t <= dur + 1e-6; t += fine ? 0.04 : coarse ? 0.16 : 0.08)
      for (const k of t === 0 ? [1] : coarse ? [1, 0.5] : [1, 0.6, 0.3]) jobs.push({ act, t: +t.toFixed(3), k, opts });

// the head also turns a little towards the pointer (stage.js)
jobs.push(...jobs.filter((j) => j.k === 1 && ["wave", "fly", "think", "cheer", "clap"].includes(j.act)).flatMap((j) => [-0.28, 0.28].map((yaw) => ({ ...j, yaw }))));

const c = await open({ w: 500, h: 500, gl: process.env.GL || "swiftshader-webgl" });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 240 && !(await c.ev("window.ready === true")); i++) await sleep(500);
if (!(await c.ev("window.ready === true"))) { console.log("harness did not load", c.errs.slice(0, 5)); await c.close(); process.exit(1); }
const worst = [];
let bad = 0;
for (const body of bodies.split(",")) {
  for (const costume of (wears === "all" ? ALL : wears).split(",")) {
    const res = await c.ev(`eyes(${JSON.stringify(body)}, ${JSON.stringify(costume)}, ${JSON.stringify(jobs)})`);
    if (!Array.isArray(res)) { console.log("failed", body, costume, String(res).slice(0, 500)); process.exitCode = 1; continue; }
    const by = {};
    res.forEach((v, i) => { if (v > (by[jobs[i].act]?.v ?? 0.04)) by[jobs[i].act] = { v, j: jobs[i] }; });
    const list = Object.entries(by);
    bad += list.length;
    console.log(body, costume, list.length ? list.map(([a, w]) => `${a} ${Math.round(w.v * 100)}% @${w.j.t}/${w.j.k}`).join(", ") : "clear");
    for (const [a, w] of list) worst.push({ name: `${body}-${costume}-${a}`, body, costume, ...w.j, v: +w.v.toFixed(2) });
  }
}
fs.mkdirSync("D:/scratch/relish-sprite/tmp/props", { recursive: true });
fs.writeFileSync(`D:/scratch/relish-sprite/tmp/props/worst-${bodies.split(",")[0]}.json`, JSON.stringify(worst));
if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5));
console.log(`${jobs.length} moments each; ${bad} costume+act with a covered eye`);
await c.close();
