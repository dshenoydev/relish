#!/usr/bin/env node
// Words visible per page at 390 px. Usage: node words-on-screen.mjs <base-url> <out.json> [shotsDir]
// One browser, one page at a time. Closed folds and info notes do not count: they are not on screen.
import { createRequire } from "node:module";
import fs from "node:fs";
const puppeteer = createRequire("C:/Temp/tools/site-check/x.js")("puppeteer-core");

export const PAGES = ["/", "/articles", "/articles/after-a-bad-night", "/for", "/plate", "/plate/build", "/nutrients",
  "/nutrients/iron", "/foods", "/play", "/mysteries", "/certified", "/certified/compare", "/consult", "/diya",
  "/account", "/privacy", "/start", "/glossary", "/atlas", "/fields", "/active", "/festivities", "/survey", "/lean"];

const [, , base, out, shots] = process.argv;
if (!base || !out) { console.error("usage: words-on-screen.mjs <base> <out.json> [shotsDir]"); process.exit(2); }
if (shots) fs.mkdirSync(shots, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const result = {};
for (const look of ["real", "cozy"]) {
  for (const route of PAGES) {
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.evaluateOnNewDocument((l) => { localStorage.setItem("relish.first", "done"); localStorage.setItem("relish.world", l); localStorage.setItem("relish.guide", "off"); }, look);
      await page.goto(base.replace(/\/$/, "") + route, { waitUntil: "networkidle2", timeout: 60000 });
      await wait(1800);
      await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => /leave it professional/i.test(b.textContent))?.click());
      await wait(400);
      result[`${look} ${route}`] = await page.evaluate(() => (document.body.innerText.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’.-]*/gu) || []).length);
      if (shots) await page.screenshot({ path: `${shots}/${look}${route.replace(/\W+/g, "-") || "-home"}.png`, fullPage: true });
    } catch (e) { result[`${look} ${route}`] = "error: " + e.message.slice(0, 80); }
    await page.close();
  }
}
await browser.close();
fs.writeFileSync(out, JSON.stringify(result, null, 1));
console.log(JSON.stringify(result));
