// Is anything cut off? Steps every act of every body and costume and compares how far the drawing reaches with the
// canvas the page gives it (Live3D.jsx: 0.22 of a square each side, 0.4 above, 0.06 below).
//   node scripts/guide/three/frame.mjs [bodies|all] [costumes|all] [base]     (vite dev server running)
import { open, sleep } from "./chrome.mjs";
import { MODELS, WEARS } from "../../../src/guide/three/support.js";

const [, , bodies = "all", wears = "none", base = "http://localhost:4731"] = process.argv;
const BOX = [-0.22, 1.22, -0.4, 1.06];
// standing acts only: swim, skid, peek, touch and tug move the whole guide or lean it on purpose
const ACTS = { idle: 1, wave: 1.7, talk: 2, cheer: 1.6, clap: 1.5, giggle: 1.1, hop: 0.62, land: 0.85, leap: 0.2, fly: 0.8, float: 1.4, crawl: 1.5, proud: 0.9, hold: 0.3, toss: 0.75 };
const jobs = Object.entries(ACTS).flatMap(([act, d]) => Array.from({ length: Math.floor(d / 0.06) + 1 }, (_, i) => ({ act, t: +(i * 0.06).toFixed(2) })));
const c = await open({ w: 500, h: 500 });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 240 && !(await c.ev("window.ready === true")); i++) await sleep(500);
const worst = [9, -9, 9, -9], who = [];
let bad = 0;
for (const body of bodies === "all" ? MODELS : bodies.split(",")) for (const wear of wears === "all" ? WEARS : wears.split(",")) {
  const res = await c.ev(`bounds(${JSON.stringify(body)}, ${JSON.stringify(wear)}, ${JSON.stringify(jobs)})`);
  if (!res || typeof res !== "object") { console.log("failed", body, wear, String(res).slice(0, 300)); bad++; continue; }
  const over = [];
  for (const [act, b] of Object.entries(res)) for (const [i, edge] of ["left", "right", "top", "bottom"].entries()) {
    const low = i === 0 || i === 2;
    if (low ? b[i] < worst[i] : b[i] > worst[i]) { worst[i] = b[i]; who[i] = `${body} ${wear} ${act}`; }
    if (low ? b[i] < BOX[i] : b[i] > BOX[i]) over.push(`${act} ${edge} ${b[i].toFixed(2)}`);
  }
  if (over.length) { bad++; console.log(body, wear, over.join(", ")); }
}
console.log("extremes left,right,top,bottom:", worst.map((v) => v.toFixed(3)).join(" "), "| canvas", BOX.join(" "), "|", who.join(" ; "));
console.log(bad ? `${bad} body+costume reach past the canvas` : "nothing reaches past the canvas", `(${jobs.length} moments each)`);
if (c.errs.length) console.log(c.errs.filter((e) => !/favicon/.test(e)).slice(0, 4));
await c.close();
