// Text on fills, by machine: every visible text and control icon on every route, at rest, hover, with each tab
// selected and dialogs open, in both looks.
//   rule "fill"     text or icon on a dark saturated fill (green or brand) must be white, at 4.5:1 (3:1 large)
//   rule "contrast" any other text must reach 4.5:1 (3:1 large) against what is painted behind it
// Text over a picture or canvas cannot be measured and is not judged.
// Usage (preview or live server): node scripts/ui/check-fills.mjs <base> [--routes=/a,/b] [--out=dir] [--shots]
// Routes come from dist/sitemap.xml plus the app's unlisted pages. Exit 1 when there is any offender.
import { createRequire } from "node:module";
import fs from "node:fs";

const require = createRequire("C:/Temp/tools/site-check/package.json");
const puppeteer = require("puppeteer-core");
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const base = process.argv[2];
const out = arg("out", "fills-report");
const shots = process.argv.includes("--shots");
const EXTRA = ["/home-next", "/home-diya", "/home", "/article", "/creator", "/lean", "/strength", "/longevity", "/start", "/welcome", "/consult", "/diya", "/digestion", "/fields", "/mysteries", "/for", "/survey", "/hi/survey", "/certified/compare", "/deep/niacin", "/deep/iron", "/deep/vitamin-b12", "/shop", "/plate/build"];
const sitemap = () => [...fs.readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
// --part=2/3 takes every third route, so a long run fits inside a time limit
const [part, parts] = arg("part", "1/1").split("/").map(Number);
const routes = (arg("routes", null)?.split(",") || [...new Set([...sitemap(), ...EXTRA])]).filter((_, i) => i % parts === part - 1);
fs.mkdirSync(out, { recursive: true });

function measure(state) {
  const parse = (c) => { const m = String(c).match(/[\d.]+/g); if (!m) return null; const v = m.map(Number);
    if (/^color\(srgb/.test(c)) return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1]; return [v[0], v[1], v[2], v[3] ?? 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  // what is painted behind an element: its own and its ancestors' backgrounds, composited; null over a picture
  const behind = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement || e.getRootNode().host) {
      const cs = getComputedStyle(e);
      if (/url\(/.test(cs.backgroundImage)) return null;
      const c = parse(cs.backgroundColor);
      if (c && c[3] > 0) { let o = 1; for (let f = e; f; f = f.parentElement) o *= +getComputedStyle(f).opacity; layers.push([c[0], c[1], c[2], c[3] * o]); if (c[3] * o >= 0.99) break; }
    }
    return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255, 1]);
  };
  const res = [];
  const all = document.body.querySelectorAll("*");
  for (const el of all) {
    const isIcon = el.tagName.toLowerCase() === "svg" && el.closest("button, a, [role=tab], [role=button]") && !el.closest("svg svg") && el.getBoundingClientRect().height <= 40; // larger ones are drawings
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent)).map((n) => n.textContent.trim()).join(" ");
    if (!own && !isIcon) continue;
    if (el.closest("[aria-hidden=true]") && !isIcon) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3 || r.right <= 0 || r.left >= innerWidth) continue;
    let opacity = 1;
    for (let e = el; e; e = e.parentElement) opacity *= +getComputedStyle(e).opacity;
    if (opacity < 0.05) continue;
    const inSvg = el instanceof SVGElement;
    if (inSvg && !isIcon) continue; // drawing labels sit on drawn shapes, which computed styles cannot see
    const bg = behind(el);
    if (!bg) continue;
    let fg = parse(cs.color);
    if (isIcon) { const p = el.querySelector("path, circle, rect, line, polyline") || el; const ps = getComputedStyle(p); fg = parse(ps.stroke !== "none" ? ps.stroke : ps.fill) || fg; }
    if (!fg || (cs.webkitBackgroundClip === "text")) continue;
    fg = over([fg[0], fg[1], fg[2], fg[3] * opacity], bg);
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const need = isIcon || size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
    const [R, G, B] = bg, green = G > R + 20 && G > B + 8;
    const saturated = Math.max(R, G, B) - Math.min(R, G, B) > 60;
    const filled = lum(bg) < 0.3 && (green || saturated);
    const got = ratio(fg, bg);
    const white = Math.min(fg[0], fg[1], fg[2]) >= 228;
    const rule = filled && (!white || got < need) ? "fill" : got < need - 0.02 ? "contrast" : null;
    if (!rule || (isIcon && got < 1.05 && !filled) || (rule === "contrast" && el.classList.contains("rl-px"))) continue; // an icon in the paper colour is an unticked box, hidden on purpose
    const name = (e) => e.tagName.toLowerCase() + [...e.classList].slice(0, 3).map((c) => "." + c).join("");
    const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    el.setAttribute("data-fill-bad", res.length);
    res.push({ rule, state, sel: (el.parentElement ? name(el.parentElement) + " > " : "") + name(el), text: (own || "(icon)").slice(0, 50), fg: hex(fg), bg: hex(bg), got: +got.toFixed(2), need, n: res.length });
  }
  return res;
}

const exe = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const browser = await puppeteer.launch({ executablePath: exe, headless: true });
const found = new Map();
let done = 0, failed = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function record(page, route, look, state) {
  const rows = await page.evaluate(measure, state);
  for (const row of rows) {
    const key = `${row.rule}|${look}|${row.sel}|${row.fg}|${row.bg}`;
    if (!found.has(key)) {
      found.set(key, { ...row, look, routes: [route] });
      if (shots && found.size <= 250) {
        const h = await page.$(`[data-fill-bad="${row.n}"]`);
        const box = h && (await h.boundingBox());
        if (box) { found.get(key).shot = `${found.size}.png`; await page.screenshot({ path: `${out}/${found.size}.png`, clip: { x: Math.max(0, box.x - 20), y: Math.max(0, box.y - 12), width: Math.min(360, box.width + 40), height: box.height + 24 } }).catch(() => {}); }
      }
    } else if (!found.get(key).routes.includes(route)) found.get(key).routes.push(route);
  }
  await page.evaluate(() => document.querySelectorAll("[data-fill-bad]").forEach((e) => e.removeAttribute("data-fill-bad")));
}

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  // the second look on every page type; article pages share one template, so every tenth
  let n = 0;
  for (const route of routes) {
    const looks = !route.startsWith("/articles/") || n++ % 10 === 0 ? ["real", "cozy"] : ["real"];
    for (const look of looks) {
      try {
        await page.evaluate((w) => { localStorage.setItem("relish.world", w); localStorage.setItem("rl-intro-v1", "1");
          localStorage.setItem("relish.insights.v1", JSON.stringify([{ id: "term:iron", kind: "term", ref: "iron", title: "Iron", at: Date.now() }])); }, look);
        // the app may still be navigating from the last page: one retry
        const open = () => page.goto(base + route, { waitUntil: "networkidle2", timeout: 30000 });
        await open().catch(async () => { await wait(800); await open(); });
        await wait(700);
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
        await page.evaluate(async () => { for (let y = 0; y < Math.min(document.body.scrollHeight, 30000); y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); });
        await record(page, route, look, "rest");
        // each tab selected
        const tabs = await page.$$("[role=tab]");
        for (let i = 0; i < Math.min(tabs.length, 8); i++) {
          const ok = await page.evaluate((k) => { const t = document.querySelectorAll("[role=tab]")[k]; if (!t) return false; t.click(); return true; }, i);
          if (ok) { await wait(200); await record(page, route, look, "tab"); }
        }
        // the insights panel and its quick check
        if (await page.evaluate(() => { const b = document.querySelector(".ib-btn"); b?.click(); return !!b; })) {
          await wait(250); await record(page, route, look, "panel");
          if (await page.evaluate(() => { const b = document.querySelector(".ib-actions .rl-btn"); b?.click(); return !!b; })) { await wait(250); await record(page, route, look, "quickcheck"); }
          await page.evaluate(() => document.querySelector(".ib-x")?.click());
        }
        // hover over pressed or filled-looking controls
        const hovers = await page.$$("button, a[class*=btn], [role=tab]");
        const seen = new Set();
        for (const h of hovers) {
          if (seen.size >= 10) break;
          const cls = await h.evaluate((e) => e.className + "|" + e.getAttribute("aria-pressed"));
          if (seen.has(cls) || !(await h.boundingBox())) continue;
          seen.add(cls);
          try { await h.hover(); await record(page, route, look, "hover"); } catch { /* covered or gone */ }
        }
        // dialogs and sheets
        const openers = await page.evaluate(() => [...document.querySelectorAll("[aria-haspopup=dialog], [aria-expanded=false]")].slice(0, 6).map((e, i) => (e.setAttribute("data-fill-open", i), i)));
        for (const i of openers) {
          const ok = await page.evaluate((k) => { const e = document.querySelector(`[data-fill-open="${k}"]`); if (!e) return false; e.click(); return true; }, i);
          if (!ok) continue;
          await wait(350);
          if (new URL(page.url()).pathname !== new URL(base + route).pathname) break;
          await record(page, route, look, "open");
          await page.keyboard.press("Escape");
        }
      } catch (e) { failed.push(`${route} ${look}: ${e.message.slice(0, 120)}`); }
    }
    if (++done % 20 === 0) { write(); console.log(`${done}/${routes.length} routes, ${found.size} offenders`); }
  }
} finally { await browser.close(); }

function write() {
  const rows = [...found.values()].sort((a, b) => a.rule.localeCompare(b.rule) || b.routes.length - a.routes.length);
  fs.writeFileSync(`${out}/offenders.json`, JSON.stringify({ routes: routes.length, done, failed, offenders: rows }, null, 1));
}
write();
const rows = [...found.values()];
console.log(`routes ${done}/${routes.length}; offenders: fill ${rows.filter((r) => r.rule === "fill").length}, contrast ${rows.filter((r) => r.rule === "contrast").length}; load failures ${failed.length}`);
process.exit(rows.length || failed.length ? 1 : 0);
