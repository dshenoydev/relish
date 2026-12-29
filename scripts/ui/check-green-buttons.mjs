// Finds green-filled controls on each page and reports text colour and white-text contrast. Usage: node sweep.mjs <base> <out.json>
import { createRequire } from "module";
import fs from "fs";
const require = createRequire("C:/Temp/tools/site-check/package.json");
const puppeteer = require("puppeteer-core");
const [base, out] = process.argv.slice(2);
const PAGES = ["/", "/plate", "/plate/build", "/nutrients", "/articles", "/articles/first-time-cook", "/diya", "/atlas", "/play"];
const browser = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true, args: ["--no-sandbox"] });
const results = [];
try {
  for (const path of PAGES) for (const [w, h] of [[390, 844], [1280, 800]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(() => { try { localStorage.setItem("rl-intro-v1", "1"); } catch {} });
    try { await page.goto(base + path, { waitUntil: "networkidle2", timeout: 60000 }); } catch (e) { results.push({ path, w, error: String(e) }); await page.close(); continue; }
    await new Promise((r) => setTimeout(r, 1200));
    const rows = await page.evaluate(() => {
      const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const out = [];
      for (const el of document.querySelectorAll("button, a, [role=button], input[type=submit]")) {
        const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") continue;
        const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
        const bg = parse(cs.backgroundColor); const fg = parse(cs.color); if (!bg || !fg || cs.backgroundColor.endsWith(", 0)")) continue;
        const [br, bgn, bb] = bg; const isGreen = bgn > br + 25 && bgn > bb + 10 && lum(bg) < 0.45;
        if (!isGreen) continue;
        out.push({ text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40), cls: String(el.className).slice(0, 60), bg: cs.backgroundColor, fg: cs.color, whiteContrast: +cr([255, 255, 255], bg).toFixed(2), fgWhite: fg.every((v) => v >= 250) });
      }
      return out;
    });
    for (const row of rows) results.push({ path, w, ...row });
    await page.close();
  }
} finally { await browser.close(); }
fs.writeFileSync(out, JSON.stringify(results, null, 1));
const bad = results.filter((r) => r.fgWhite === false || (r.whiteContrast !== undefined && r.whiteContrast < 4.5));
console.log("green controls:", results.filter((r) => r.bg).length, "failing:", bad.length);
console.log(JSON.stringify(bad.slice(0, 20)));
