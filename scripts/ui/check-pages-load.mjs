// Load check: opens article pages in fresh, isolated browser profiles (a first-time visitor: no saved state at all),
// at phone and desktop width, and fails when a page shows "This page didn't open" or throws a JavaScript error.
// This is the check the page gate lacked: the gate measures text and layout, so a broken page can pass it.
// Usage: node scripts/ui/check-pages-load.mjs <base> [slug ...]   (default slugs: five articles of different kinds)
// Exit 1 when any page fails to open. Needs Chrome at the standard path (same as the other UI checks).
import { createRequire } from "node:module";

const require = createRequire("C:/Temp/tools/site-check/package.json");
const puppeteer = require("puppeteer-core");

const base = process.argv[2];
if (!base) { console.log("usage: check-pages-load.mjs <base> [slug ...]"); process.exit(2); }
const DEFAULT = ["first-time-cook", "a-bedroom-you-like", "dementia-at-the-table", "garlic-empty-stomach", "move-today-sleep-tonight"];
const slugs = process.argv.slice(3).length ? process.argv.slice(3) : DEFAULT;
const WIDTHS = [390, 1280];
const BROKEN = "This page didn't open";

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--no-sandbox"],
});
let bad = 0;
try {
  for (const w of WIDTHS) for (const s of slugs) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: w, height: 844 });
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    let status = 0;
    try {
      const r = await page.goto(`${base}/articles/${s}`, { waitUntil: "networkidle2", timeout: 60000 });
      status = r ? r.status() : 0;
    } catch (e) { errs.push("load: " + e.message); }
    await new Promise((r) => setTimeout(r, 1200));
    const html = await page.content();
    const failed = html.includes(BROKEN) || errs.length > 0 || status >= 400;
    if (failed) bad++;
    console.log(`${failed ? "FAIL" : "ok  "}  ${w}px  ${s}  status=${status}${errs.length ? "  errors: " + errs.slice(0, 2).join(" | ") : ""}`);
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(bad ? `FAIL  ${bad} page load(s) did not open` : `PASS  ${slugs.length * WIDTHS.length} page loads open in fresh profiles`);
process.exit(bad ? 1 : 0);
