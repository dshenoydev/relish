// Drives /plate/scan in a fresh browser at 390 and 1280: photo -> guesses -> tap -> confirm -> fill the plate.
// Fails on a page error, a request that sends anything (the photo must stay here), a sideways scroll, or an empty plate.
// Usage: node scripts/scan/check-scan.mjs <base> <photo.jpg> <shots dir>
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const require = createRequire("C:/Temp/tools/site-check/package.json");
const puppeteer = require("puppeteer-core");
const [base, photo, shots] = process.argv.slice(2);
if (!shots) { console.log("usage: check-scan.mjs <base> <photo> <shots dir>"); process.exit(2); }
mkdirSync(shots, { recursive: true });

const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--no-sandbox"] });
let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"}  ${what}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clickText = (page, sel, text) => page.evaluate((s, t) => { const el = [...document.querySelectorAll(s)].find((e) => e.textContent.trim().startsWith(t) && !e.disabled); if (el) el.click(); return !!el; }, sel, text);
try {
  for (const w of [390, 1280]) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: w, height: 844 });
    const errs = [], sent = [], logs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    page.on("console", (m) => { if (/scan:/.test(m.text())) logs.push(m.text()); });
    page.on("request", (r) => { if (r.method() !== "GET" && r.method() !== "HEAD" && r.method() !== "OPTIONS") sent.push(r.method() + " " + r.url() + " " + (r.postData() || "").length); });
    // past the first-visit welcome
    await page.goto(base + "/plate/scan", { waitUntil: "networkidle2", timeout: 90000 });
    await sleep(1500);
    await page.screenshot({ path: `${shots}/${w}-1-start.png`, fullPage: true });
    const input = await page.$$(".sc-pick input[type=file]");
    say(input.length === 2, `${w}px two ways to give a photo`);
    await input[1].uploadFile(photo);
    await page.waitForSelector(".sc-photo", { timeout: 30000 });
    const t0 = Date.now();
    await page.waitForFunction(() => /Running on this|could not load/.test(document.body.innerText), { timeout: 240000 });
    say(!(await page.evaluate(() => /could not load/.test(document.body.innerText))), `${w}px model loaded in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    const t1 = Date.now();
    await clickText(page, "button", "Guess the foods for me");
    await page.waitForFunction(() => !/Looking over/.test(document.body.innerText), { timeout: 240000, polling: 500 });
    const n = await page.$$eval(".sc-items li", (l) => l.length);
    console.log(`      ${w}px suggestions: ${n} in ${((Date.now() - t1) / 1000).toFixed(1)} s`);
    await clickText(page, "button", "Add a food");
    await page.waitForFunction((k) => document.querySelectorAll(".sc-items li").length > k && !/Looking…/.test(document.body.innerText), { timeout: 120000 }, n);
    await sleep(800);
    await page.screenshot({ path: `${shots}/${w}-2-guesses.png`, fullPage: true });
    // confirm: first guess of every open item
    for (let i = 0; i < 8; i++) {
      const did = await page.evaluate(() => { const b = document.querySelector(".sc-items li:not(.is-ok) .sc-chips button"); if (b) b.click(); return !!b; });
      if (!did) break;
      await sleep(250);
    }
    await clickText(page, "button", "+ 1 tsp ghee");
    await sleep(600);
    const sum = await page.evaluate(() => document.querySelector(".sc-sum")?.innerText || "");
    say(/Protein[\s\S]*\d+–\d+ g/.test(sum), `${w}px macros shown as ranges`);
    await page.screenshot({ path: `${shots}/${w}-3-confirmed.png`, fullPage: true });
    await page.click(".sc-hide input");
    say(!(await page.evaluate(() => /\d\s?g\b/.test(document.querySelector(".sc-sum").innerText + [...document.querySelectorAll(".sc-items li")].map((e) => e.innerText).join(" ")))), `${w}px "Hide numbers" hides grams`);
    await page.click(".sc-hide input");
    say(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${w}px no sideways scroll`);
    const small = await page.evaluate(() => [...document.querySelectorAll(".sc-main button, .sc-main select, .sc-main label.rl-btn")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 40).map((e) => e.textContent.trim().slice(0, 20)));
    say(!small.length, `${w}px buttons at least 40 px tall ${small.join(", ")}`);
    const sure = await page.$$eval(".sc-items li.is-ok", (l) => l.length);
    await clickText(page, ".sc-sum button", "Put");
    await sleep(4000);
    const got = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem("relish-plates-v1")).draft.items; } catch { return []; } });
    say(page.url().endsWith("/plate/build") && got.length === sure && sure > 0, `${w}px ${got.length} of ${sure} confirmed foods on the plate: ${got.map((i) => i.k + " " + i.q + " " + i.unit).join("; ")}`);
    await page.screenshot({ path: `${shots}/${w}-4-plate.png` });
    await page.reload({ waitUntil: "networkidle2" });
    await sleep(2500);
    say(!(await page.content()).includes("This page didn't open"), `${w}px the filled plate survives a reload`);
    say(!sent.length, `${w}px nothing was sent ${sent.join(" | ")}`);
    say(!errs.length, `${w}px no page errors ${errs.slice(0, 3).join(" | ")}`);
    if (logs.length) console.log("      " + logs.join(" | "));
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(bad ? `FAIL  ${bad}` : "PASS");
process.exit(bad ? 1 : 0);
