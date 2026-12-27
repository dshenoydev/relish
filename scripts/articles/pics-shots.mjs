#!/usr/bin/env node
// Photographs every picture strip of an article, one PNG per strip, as storyboards (all frames, motion off).
//   node scripts/articles/pics-shots.mjs --base http://localhost:4391 --slug swap-it-in --out <dir> [--width 390] [--world real|cozy] [--motion 1] [--page 1]
// --motion 1 leaves motion on (one frame per strip, as a reader first sees it); --page 1 also saves the whole page.
// Prints one line per strip (key, frames, width, any sideways overflow) and page errors. Exit 1 on an error or overflow.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const base = opt("--base", "http://localhost:4391"), slug = opt("--slug", "swap-it-in"), out = opt("--out", "./pics-shots");
const width = Number(opt("--width", "390")), world = opt("--world", "real"), motion = opt("--motion", "0") === "1";
const puppeteer = createRequire("C:/Temp/tools/site-check/x.js")("puppeteer-core");
const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
fs.mkdirSync(out, { recursive: true });

const b = await puppeteer.launch({ executablePath: exe, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const page = await b.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|same key/.test(m.text())) errs.push(m.text()); });
await page.setViewport({ width, height: width < 700 ? 844 : 900, deviceScaleFactor: 2, isMobile: width < 700, hasTouch: width < 700 });
await page.evaluateOnNewDocument((world, motion) => {
  try { localStorage.setItem("relish.world", world); if (!motion) localStorage.setItem("relish.still", "1"); localStorage.setItem("relish.guide.off", "1"); localStorage.setItem("relish.tour.v1", JSON.stringify({ off: true })); } catch { /* */ }
}, world, motion);
if (motion) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
await page.goto(`${base}/articles/${slug}${motion ? "?motion=1" : ""}`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((r) => setTimeout(r, 2500));
await page.evaluate(() => { document.querySelectorAll("details:not(.rl-menu)").forEach((d) => { d.open = true; }); });
await new Promise((r) => setTimeout(r, 2500));
const tag = `${slug}-${width}-${world}${motion ? "-motion" : ""}`;
const strips = await page.$$(".pic");
let bad = 0;
for (const el of strips) {
  const info = await el.evaluate((n) => ({ k: n.dataset.pic, frames: n.querySelectorAll(".pic-svg").length, w: Math.round(n.getBoundingClientRect().width), over: n.scrollWidth > n.clientWidth + 1,
    small: [...n.querySelectorAll("svg text")].filter((t) => t.getBoundingClientRect().height < 9).length }));
  const r = await el.evaluate((n) => { const q = n.getBoundingClientRect(); return { x: Math.max(0, q.left + scrollX - 6), y: q.top + scrollY - 6, width: q.width + 12, height: q.height + 12 }; });
  await page.screenshot({ path: path.join(out, `${tag}-${info.k}.png`), clip: r, captureBeyondViewport: true });
  if (info.over) bad++;
  console.log(`${info.k}\tframes ${info.frames}\twidth ${info.w}${info.over ? "\tOVERFLOW" : ""}`);
}
// the finale's row of doors scrolls sideways by design; everything else must fit
const side = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll("main *")].filter((n) => !n.closest(".fin")).map((n) => Math.round(n.getBoundingClientRect().right - innerWidth))));
if (side > 1) console.log("WIDE", await page.evaluate(() => [...document.querySelectorAll("main *")].filter((n) => !n.closest(".fin") && n.getBoundingClientRect().right > innerWidth + 1).slice(0, 6).map((n) => n.tagName + "." + String(n.className.baseVal ?? n.className).slice(0, 40) + " " + Math.round(n.getBoundingClientRect().right)).join(" | ")));
if (opt("--page", "0") === "1") await page.screenshot({ path: path.join(out, `${tag}-page.png`), fullPage: true });
console.log(`${strips.length} strips; page sideways scroll ${side}px; errors ${errs.length}`);
errs.slice(0, 8).forEach((e) => console.log("ERR", e));
await b.close();
process.exit(errs.length || bad || side > 1 ? 1 : 0);
