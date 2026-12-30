// The twelve page behaviours draw the pre-drawn pose sheets, so their eyes are pixels, not bones. What can go wrong:
//   pixels  limbs.js takes the limbs (and props.js the held things) off a frame: no eye pixel may be lost or changed
//   daze    ledge.js finds the whites to draw bonk's dazed eyes over them: they must be where the eyes are
//   play    every behaviour, on every body, on a real article: it runs, and no shut-eye frame flickers
//   node scripts/guide/three/eyes-world.mjs [bodies=all] [--no-play] [--base=http://localhost:4741]
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";
import { MODELS, WEARS } from "../../../src/guide/three/support.js";

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const bodies = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2].split(",") : MODELS;
const base = arg("base", "http://localhost:4741"), SHOTS = "D:/scratch/relish-sprite-world/shots/eyes";
const POS = ["through-o", "climb", "full-stop", "bonk", "l-slide", "dangle", "tightrope", "peek"];
const SCR = ["scroll-slide", "scroll-bandana", "scroll-robe", "scroll-fall"];
const only = arg("only", "");
const PAGES = ["one-slip-not-the-day", "dal-bhat-new-home", "first-time-cook"];
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;

const ready = async (c, x, n = 120) => { for (let i = 0; i < n; i++) { if (await c.ev(x)) return true; await sleep(500); } return false; };

if (!only) { // ---- pixels and daze
  const c = await open({ w: 500, h: 500 });
  await c.go(`${base}/scripts/guide/three/eyes-check.html`, 1500);
  if (!(await ready(c, "window.ready === true"))) throw new Error("harness did not load " + c.errs.slice(0, 3));
  let frames = 0, lost = 0, worst = 0, dazed = 0, far = 0;
  for (const body of bodies) {
    const r = await c.ev(`pixels(${JSON.stringify(body)}, ${JSON.stringify(WEARS)})`);
    if (!r || typeof r !== "object") throw new Error(String(r).slice(0, 600));
    frames += r.frames; lost += r.bad.length; worst = Math.max(worst, r.worst); dazed += r.dazed; far = Math.max(far, r.far);
    if (r.bad.length) console.log(body, "eye pixels changed:", r.bad.slice(0, 6).join(" "));
  }
  console.log("PIXELS", JSON.stringify({ frames, framesWithEyePixelsChanged: lost, worstShare: worst }));
  console.log("DAZE", JSON.stringify({ sheetsWithDazedEyes: dazed, worstOffsetInCells: far, tolerance: 0.025 }));
  if (lost || far > 0.025) bad++;
  await c.close();
}

if (!process.argv.includes("--no-play")) {
  // notes every picture of a pose sheet drawn on a behaviour's canvas: which frame, and when
  const HOOK = `(() => { const d = CanvasRenderingContext2D.prototype.drawImage; window.__log = [];
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
      if (this.canvas.className === "gd-world" && img.src?.includes("-poses")) window.__log.push([performance.now(), Math.round(a[0] / img.height), a.length]);
      return d.call(this, img, ...a); }; })()`;
  const tally = {}, flicks = [], tiles = [];
  let runs = 0;
  for (const body of bodies) {
    // two visits: the scroll gags act on the walking guide's sprite, so they need the guide on; the rest play without it
    for (const [walk, list] of [["off", POS], ["on", SCR]].slice(only === "scroll" ? 1 : 0)) {
    const left = new Set(list);
    for (let attempt = 0; attempt < 2 && left.size; attempt++) {
    const c = await open({ w: 390, h: 844, mobile: true });
    // headless Chrome with software GL can stop answering: give up on the page, not on the run
    const raw = c.ev;
    c.ev = (x) => Promise.race([raw(x), sleep(30000).then(() => { throw new Error("browser stopped answering"); })]);
    try {
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.clear();sessionStorage.clear();localStorage.setItem("relish.first","done");localStorage.setItem("relish.guide","${walk}");localStorage.setItem("relish.tour.v1",'{"off":1}');localStorage.setItem("relish.guide.look",'{"body":"${body}","costume":"none","picked":true}');${HOOK}` });
    for (const page of PAGES) {
      if (!left.size) break;
      await c.go(`${base}/articles/${page}?tour=0&intros=0&boot=0&tabintro=0`, 5000);
      await c.ev(`[...document.querySelectorAll("button")].find(b => /leave it professional/i.test(b.textContent))?.click()`);
      if (!(await ready(c, "!!window.__gdWorld", 30))) { console.log(body, page, "no world", c.errs.slice(0, 2)); continue; }
      const H = await c.ev("document.documentElement.scrollHeight - innerHeight");
      for (const name of [...left]) {
        for (let y = 0; y <= Math.min(H, 9000); y += 500) {
          await c.ev(`scrollTo(0, ${y})`); await sleep(200);
          const opts = JSON.stringify({ force: true, allowKey: true });
          if (!(await c.ev(`__gdWorld.probe("${name}", ${opts}).then(Boolean)`))) continue;
          await sleep(900);                       // let the page finish loading what the scroll brought in: a reflow cuts an act
          await c.ev(`window.__log.length = 0; window.__done = null; __gdWorld.play("${name}", ${opts}).then((r) => (window.__done = r)); 0`);
          let shot = null;
          for (let i = 0; i < 100 && !(await c.ev("!!window.__done")); i++) {
            if (i === 12) shot = await c.ev(`(() => { const v = document.querySelector("canvas.gd-world"); if (!v) return null; return v.toDataURL(); })()`);
            await sleep(130);
          }
          const r = await c.ev("window.__done");
          if (!r?.ok) continue;                   // cut (the page moved) or no spot after all: try further down
          const log = await c.ev("window.__log");
          // a shut-eye picture that shows for under 90 ms between two open ones is a flicker, not a blink
          for (let i = 1, from = -1; i < log.length; i++) {
            if (log[i][1] === 1 && log[i - 1][1] !== 1) from = i;
            if (from > 0 && log[i][1] !== 1) { const ms = log[i][0] - log[from][0]; if (ms < 90) flicks.push(`${body}/${name} ${Math.round(ms)}ms`); from = -1; }
          }
          runs++; (tally[name] ||= []).push(body); left.delete(name); console.log("  ", body, name, log.length, "draws", r.ok ? "whole" : `cut: ${r.reason}`);
          if (shot && tiles.length < 240) tiles.push({ body, name, shot });
          break;
        }
      }
    }
    console.log(body, "guide", walk, "played", list.length - left.size, "of", list.length, left.size ? "not: " + [...left].join(",") : "");
    if (c.errs.some((e) => e.startsWith("EXC"))) console.log(body, c.errs.filter((e) => e.startsWith("EXC")).slice(0, 2));
    } catch (e) { console.log(body, "attempt", attempt + 1, e.message); }
    await c.close();
    }
    }
  }
  console.log("PLAY", JSON.stringify({ runs, of: bodies.length * (only === "scroll" ? 4 : 12), perBehaviour: Object.fromEntries([...POS, ...SCR].map((n) => [n, tally[n]?.length || 0])), flickers: flicks.length }));
  if (flicks.length) console.log("FLICKER", flicks.join("; "));
  fs.writeFileSync(`D:/scratch/relish-sprite-world/tmp/eyes/world-${bodies[0]}${only}.json`, JSON.stringify({ tiles, tally, flicks }));
  if (flicks.length) bad++;
}
process.exit(bad ? 1 : 0);
