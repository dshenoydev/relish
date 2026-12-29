#!/usr/bin/env node
// Records the picture strips playing on a phone-width page, as numbered PNG frames plus a timing list
// (scripts/articles/pics-gif.py turns them into a GIF).
//   node scripts/articles/pics-record.mjs --base http://localhost:4391 --slug swap-it-in --out <dir> [--width 390]
// What it does, as a reader would: scrolls to the first plan step and lets its strip play, taps another "I have"
// choice, lets that play, then scrolls to the second plan step and lets it play.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const base = opt("--base", "http://localhost:4391"), slug = opt("--slug", "swap-it-in"), out = opt("--out", "./pics-rec");
const width = Number(opt("--width", "390"));
const puppeteer = createRequire("C:/Temp/tools/site-check/x.js")("puppeteer-core");
const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const b = await puppeteer.launch({ executablePath: exe, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const page = await b.newPage();
await page.setViewport({ width, height: 760, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
// Windows Server reports "reduce motion" to the browser; a phone does not
await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
// a returning reader: look already chosen, seasonal snow hidden
await page.evaluateOnNewDocument(() => { try { localStorage.setItem("relish.world", "real"); localStorage.setItem("relish.xmas.hide", "1"); } catch { /* */ } });
await page.goto(`${base}/articles/${slug}?motion=1`, { waitUntil: "networkidle2", timeout: 90000 });
await sleep(2500);
// first visit: the guide says hello over the lower half; answer it as a reader who wants to read alone
await page.evaluate(() => { [...document.querySelectorAll("button")].find((x) => /read myself/i.test(x.textContent))?.click(); });
await sleep(600);

const times = []; let n = 0; const t0 = Date.now();
const shoot = async (ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const f = path.join(out, `f${String(n).padStart(4, "0")}.png`);
    await page.screenshot({ path: f });
    times.push(Date.now() - t0); n++;
    await sleep(60);
  }
};
const toStrip = async (k) => page.evaluate((k) => {
  const el = document.querySelector(`[data-pic="${k}"]`);
  if (!el) return false;
  const li = el.closest("li") || el;
  window.scrollTo({ top: li.getBoundingClientRect().top + scrollY - 70, behavior: "instant" });
  return true;
}, k);

await shoot(900);
if (!(await toStrip("plan.0"))) { console.error("no strip plan.0"); await b.close(); process.exit(1); }
await shoot(16500);
await page.evaluate(() => { [...document.querySelectorAll('[data-pic="plan.0"] .pic-have button')].find((x) => /dahi/i.test(x.textContent))?.click(); });
await shoot(7000);
await toStrip("plan.1");
await shoot(7500);
fs.writeFileSync(path.join(out, "times.json"), JSON.stringify(times));
console.log(`${n} frames in ${Math.round((Date.now() - t0) / 100) / 10}s -> ${out}`);
await b.close();
