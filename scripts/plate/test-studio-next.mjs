// Click test: in the Studio view, "Next" must show the new meal AND drop its food onto the plate.
//   node scripts/plate/test-studio-next.mjs <base url>        exit 0 = pass
// Needs puppeteer-core (PUPPETEER_CORE = path to its ESM entry) and a Chrome (CHROME = path).
import fs from "fs";
const base = process.argv[2] || "http://localhost:4173";
const entry = process.env.PUPPETEER_CORE || "file:///C:/Temp/tools/site-check/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
const chrome = process.env.CHROME || (fs.readFileSync("C:/Temp/tools/site-check/ntl-shot.mjs", "utf8").match(/executablePath:\s*['"]([^'"]+)/) || [])[1];
const { default: puppeteer } = await import(entry);
const browser = await puppeteer.launch({ headless: true, executablePath: chrome });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
for (const [width, height] of [[390, 844], [1280, 800]]) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, hasTouch: width < 500, isMobile: width < 500 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await page.goto(base + "/plate/build?dir=c&tour=0&intros=0", { waitUntil: "networkidle2" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("relish.guide", "off"); });   // the walk-through invite would cover the button
  await page.reload({ waitUntil: "networkidle2" });
  await sleep(1500);
  const state = () => page.evaluate(() => ({ title: document.querySelector(".rp-title")?.textContent, food: document.querySelectorAll(".rp-food").length, macro: document.querySelector(".rp-macro b")?.textContent }));
  // on a phone Meals is its own window: open it from its tile
  if (await page.$eval('[data-tile=meals]', (e) => e.offsetParent !== null).catch(() => false)) { await page.click('[data-tile=meals]'); await sleep(600); }
  const press = async () => { await page.$eval('[aria-label="Next meal"]', (e) => e.scrollIntoView({ block: "center" })); await sleep(300); await page.click('[aria-label="Next meal"]'); await page.$eval(".rp", (e) => e.scrollIntoView({ block: "start" })); };
  const check = (ok, what, s) => { console.log(`${ok ? "PASS" : "FAIL"} ${width}px ${what} ${JSON.stringify(s)}`); if (!ok) bad++; };
  const before = await state();
  await press(); await sleep(7000);
  const one = await state();
  check(one.title !== before.title && one.food > 0 && !/–/.test(one.macro), "Next: new meal, food on the plate", one);
  await sleep(3500);
  const still = await state();
  check(still.title === one.title, "after Next the chosen meal stays", still);
  await press(); await sleep(7000);
  const two = await state();
  check(two.title !== one.title && two.food > 0, "second Next", two);
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
