// Credit check: (1) no credit text drawn on any thumbnail or on a picture; (2) every article photo has a credit reachable in the page.
// Usage: node check-credits.mjs <base> <out.json>
import { createRequire } from "module";
import fs from "fs";
const require = createRequire("C:/Temp/tools/site-check/package.json");
const puppeteer = require("puppeteer-core");
const [base, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true, args: ["--no-sandbox"] });
const problems = [], seen = { thumbs: 0, photos: 0, articles: 0 };
const load = async (page, path) => { await page.goto(base + path, { waitUntil: "networkidle2", timeout: 60000 }); await new Promise((r) => setTimeout(r, 1200)); };
try {
  const page = await browser.newPage(); await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem("rl-intro-v1", "1"); } catch {} });
  // (1) thumbnails on listing and home pages
  for (const path of ["/", "/articles"]) {
    await load(page, path);
    const r = await page.evaluate(() => { const t = [...document.querySelectorAll(".ar-thumb, .pk-vis")]; const bad = t.filter((x) => /credit|Photo:|©|CC (BY|0)/i.test(x.textContent || "")).length;
      const overlay = [...document.querySelectorAll(".ar-thumb-credit, .fin-credit:not(details)")].filter((x) => getComputedStyle(x).position === "absolute").length; return { thumbs: t.length, bad, overlay }; });
    seen.thumbs += r.thumbs; if (r.bad || r.overlay) problems.push({ path, kind: "credit drawn on thumbnail", ...r });
  }
  // (2) article pictures: find article slugs from the listing, visit each, check its photos have a reachable credit
  const slugs = JSON.parse(fs.readFileSync(process.env.SLUGS || "D:/scratch/relish/credits/slugs.json", "utf8"));
  for (const path of slugs) {
    await load(page, path); seen.articles++;
    const r = await page.evaluate(() => { const imgs = [...document.querySelectorAll("img")].filter((i) => /\/articles\/real\//.test(i.getAttribute("src") || ""));
      return imgs.map((i) => { const fig = i.closest("figure, .ar2-fig, .fin-pic, .ar-thumb"); const credited = !!(fig && (fig.querySelector(".rl-credit, figcaption, .fin-credit details, details") || /Photo|CC|licen|Commons|Wikimedia/i.test(fig.textContent || ""))); return { src: i.getAttribute("src"), credited }; }); });
    for (const x of r) { seen.photos++; if (!x.credited) problems.push({ path, kind: "photo without reachable credit", src: x.src }); }
  }
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(out, JSON.stringify({ seen, problems }, null, 1));
console.log(JSON.stringify(seen), "problems:", problems.length); console.log(JSON.stringify(problems.slice(0, 12)));
