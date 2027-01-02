// compare-engine.mjs: the word engine must never remove words the page shows.
//
// For each route it loads the page twice at 390 px, once with the word engine OFF (window.__RELISH_GLOSS_OFF set before
// load) and once ON, runs the same clicks (open every fold, then the Let's-go, Recipe-and-list and Cook-with-me buttons),
// and compares the visible text word by word. A word that appears in the OFF copy more times than in the ON copy is LOST.
// It also checks that every allergen chip and every ingredient name on screen is non-empty (the names are plain text
// marked data-no-gloss, so they must not depend on the engine).
//
// usage: node scripts/glossary/compare-engine.mjs [--base=http://127.0.0.1:4173] [--out=<file.json>] [--routes=a,b] [--static=dist]
// exit 0 = nothing lost and no empty name; exit 1 = a lost word or an empty name; exit 2 = could not run (no browser, no server).
// Needs puppeteer-core: set RELISH_PUPPETEER to its folder, or it is looked up in the release gate folder (C:/Temp/tools/site-check).
// Edge is used unless EDGE_PATH is set. Run it through heavy.py (it starts a browser).
import { createRequire } from "module";
import fs from "fs";
import path from "path";

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const i = a.indexOf("=");
  return i < 0 ? [a.replace(/^--/, ""), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const BASE = (args.base || "http://127.0.0.1:4173").replace(/\/$/, "");
const OUT = args.out || "";
const DUMP = args.dump || ""; // a folder: the visible text of each run is saved there for reading (not used by the gate)
const STATIC = args.static || "";
const ONLY = args.routes ? String(args.routes).split(",") : null;
const EDGE = process.env.EDGE_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
// the folder whose node_modules holds puppeteer-core (the release gate folder by default)
const PUP_ROOT = process.env.RELISH_PUPPETEER_ROOT || "C:/Temp/tools/site-check";

let puppeteer;
for (const anchor of [path.join(PUP_ROOT, "compare-engine.js"), import.meta.url]) {
  try { puppeteer = createRequire(anchor)("puppeteer-core"); break; } catch { /* try the next place */ }
}
if (!puppeteer) {
  console.log("compare-engine: puppeteer-core not found under " + PUP_ROOT + " (set RELISH_PUPPETEER_ROOT)");
  process.exit(2);
}

// Each route: the page, then the clicks the reader makes. openFolds opens every closed <details>.
// the Cook-with-me button renders both wordings in one element ("Cook with meCook along with me"), so match the start only
const CLICK_ALL = [
  { click: "^Let's go" },
  { click: "^Recipe and list" },
  { click: "^Cook with me" },
  { openFolds: true },
];
const ROUTES = [
  { route: "/articles/save-the-sabzi", actions: CLICK_ALL },
  { route: "/articles/dal-bhat-new-home", actions: CLICK_ALL },
  { route: "/articles/belly-fat-truth", actions: CLICK_ALL },
  { route: "/articles/three-months-later", actions: CLICK_ALL },
  { route: "/articles/the-mezze-table", actions: CLICK_ALL },
  { route: "/articles/first-year-retired", actions: CLICK_ALL },
  { route: "/articles/desi-menu-decoder", actions: CLICK_ALL },
  { route: "/articles/budget-desi-week", actions: CLICK_ALL },
  { route: "/articles", actions: [{ openFolds: true }] },
  { route: "/plate", actions: [{ openFolds: true }] },
  { route: "/plate/build", actions: [{ openFolds: true }] },
  { route: "/glossary", actions: [{ openFolds: true }] },
  { route: "/atlas", actions: [{ openFolds: true }] },
];

// times of day and clock readings change between the two loads; they are not words the engine could lose
const IGNORE = /^(\d{1,2}:\d{2}|[AaPp][Mm])$/;
const SETTLE_MS = 180000; // a page that has not settled in 3 minutes is reported, and the run fails
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(pg, gloss) {
  // the page is settled when the engine has drained (ON) and the word count has stopped moving for ~6 s
  const t0 = Date.now();
  let last = "", stable = 0;
  while (Date.now() - t0 < SETTLE_MS) {
    const sig = await pg.evaluate(() => {
      const ready = document.documentElement.dataset.glReady === "1";
      return `${ready}|${document.querySelectorAll("gl-t,tspan.gl-term").length}|${document.body.textContent.length}`;
    });
    if (sig === last && (!gloss || sig.startsWith("true|"))) { if (++stable >= 3) return true; } else stable = 0;
    last = sig;
    await sleep(2000);
  }
  return false;
}

async function clickText(pg, re) {
  return pg.evaluate((src) => {
    const r = new RegExp(src);
    const el = [...document.querySelectorAll("button,summary,[role=button],a")].find((e) => r.test(e.textContent.trim()));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, re);
}

async function runActions(pg, actions, log) {
  for (const a of actions) {
    if (a.openFolds) {
      const n = await pg.evaluate(() => {
        const s = [...document.querySelectorAll("details:not([open]) > summary")];
        s.forEach((x) => x.click());
        return s.length;
      });
      log.push(`openFolds:${n}`);
      await sleep(1500);
    } else if (a.click) {
      const ok = await clickText(pg, a.click);
      log.push(`${ok ? "clicked" : "absent"}:${a.click}`);
      await sleep(2500);
    }
  }
}

const textOf = () => {
  const parts = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const p = n.parentElement;
    if (!p || p.closest("script,style,noscript,template")) continue;
    parts.push(n.data);
  }
  return parts.join(""); // joined with no separator: the engine splits text nodes but keeps every character
};

const emptyCheck = () => ({
  allergenChips: document.querySelectorAll(".go-alg").length,
  emptyAllergenChips: [...document.querySelectorAll(".go-alg")].filter((e) => !e.textContent.trim()).length,
  ingredientRows: document.querySelectorAll(".ca-ing li, .go-ing li").length,
  emptyIngredientRows: [...document.querySelectorAll(".ca-ing li, .go-ing li")].filter((li) => {
    const c = li.cloneNode(true);
    c.querySelectorAll(".ca-amt").forEach((x) => x.remove()); // the amount is not the name
    return !c.textContent.trim();
  }).length,
});

// Pages pick some copy and credits at random on each load, and some lists start from "today". Both runs must see the same
// page, so each visit gets a fresh browser context (no stored state), a seeded Math.random and a frozen clock; the only
// thing that differs between the two runs is the switch.
const SEED = () => {
  // the clock is frozen at a Monday noon (day lists such as "Today, Tomorrow, Monday..." depend on it); timers still run
  const T0 = Date.UTC(2027, 0, 4, 17, 0, 0);
  const RealDate = Date;
  class FixedDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(T0); else super(...a); }
    static now() { return T0; }
  }
  window.Date = FixedDate;
  let a = 20270101;
  Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

async function visit(browser, url, gloss, actions) {
  const ctx = browser.createBrowserContext ? await browser.createBrowserContext() : await browser.createIncognitoBrowserContext();
  const pg = await ctx.newPage();
  try {
    await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await pg.evaluateOnNewDocument(SEED);
    if (!gloss) await pg.evaluateOnNewDocument(() => { window.__RELISH_GLOSS_OFF = true; });
    const res = await pg.goto(url, { waitUntil: "networkidle0", timeout: 180000 });
    if (!res || res.status() >= 400) return { error: `HTTP ${res ? res.status() : "none"}` };
    const log = [];
    await settle(pg, gloss);
    await runActions(pg, actions, log);
    const settled = await settle(pg, gloss);
    const text = await pg.evaluate(textOf);
    const empties = await pg.evaluate(emptyCheck);
    return { text, empties, log, settled };
  } finally {
    await ctx.close().catch(() => {});
  }
}

function tokens(s) {
  // a word is a run of letters or digits; a run joined to the next one with no space ("CleanScrapbook") is two words
  const m = new Map();
  for (const t of s.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []) {
    if (IGNORE.test(t)) continue;
    m.set(t, (m.get(t) || 0) + 1);
  }
  return m;
}

function diff(offText, onText) {
  const off = tokens(offText), on = tokens(onText);
  const lost = {}, extra = {};
  let lostN = 0;
  for (const [w, n] of off) {
    const k = n - (on.get(w) || 0);
    if (k > 0) { lost[w] = k; lostN += k; }
  }
  for (const [w, n] of on) {
    const k = n - (off.get(w) || 0);
    if (k > 0) extra[w] = k;
  }
  return { lostN, lost, extraN: Object.values(extra).reduce((a, b) => a + b, 0) };
}

function staticScan(dir, routes) {
  // prerendered HTML: an allergen chip with no words in it is a lost name (the dialog itself is not in the static HTML)
  const out = [];
  for (const r of routes) {
    const file = path.join(dir, r.replace(/^\//, "") + ".html");
    if (!fs.existsSync(file)) { out.push({ route: r, file, skipped: true }); continue; }
    const html = fs.readFileSync(file, "utf8");
    const empty = (html.match(/<span class="go-alg[^"]*"[^>]*>\s*<\/span>/g) || []).length;
    out.push({ route: r, file, emptyAllergenChips: empty });
  }
  return out;
}

const routes = ROUTES.filter((r) => !ONLY || ONLY.includes(r.route));
const STATIC_ONLY = !!args["static-only"]; // no browser: only the prerendered-HTML scan (check-all uses this)
let browser;
if (!STATIC_ONLY) {
  try {
    browser = await puppeteer.launch({ headless: true, executablePath: EDGE, args: ["--no-sandbox"] });
  } catch (e) {
    console.log("compare-engine: could not start the browser: " + e.message);
    process.exit(2);
  }
}

const report = { base: BASE, when: new Date().toISOString(), routes: [], ok: true };
try {
  for (const r of STATIC_ONLY ? [] : routes) {
    const url = BASE + r.route;
    const item = { route: r.route };
    console.log(`\n== ${r.route}`);
    const off = await visit(browser, url, false, r.actions);
    const on = await visit(browser, url, true, r.actions);
    if (DUMP) {
      const name = r.route.replace(/\//g, "_") || "_root";
      fs.mkdirSync(DUMP, { recursive: true });
      if (off.text) fs.writeFileSync(path.join(DUMP, name + ".off.txt"), off.text.replace(/\s+/g, " "));
      if (on.text) fs.writeFileSync(path.join(DUMP, name + ".on.txt"), on.text.replace(/\s+/g, " "));
    }
    if (off.error || on.error) { item.error = { off: off.error, on: on.error }; report.ok = false; report.routes.push(item); console.log("  error", item.error); continue; }
    const d = diff(off.text, on.text);
    item.offWords = tokens(off.text).size;
    item.lostWords = d.lostN;
    item.lost = d.lost;
    item.extraWords = d.extraN;
    item.engineSettledOn = on.settled;
    item.clicks = on.log;
    item.empties = { off: off.empties, on: on.empties };
    const emptyN = on.empties.emptyAllergenChips + on.empties.emptyIngredientRows;
    if (d.lostN > 0 || emptyN > 0) report.ok = false;
    if (!on.settled) report.ok = false;
    console.log(`  lost with engine on: ${d.lostN}  ${JSON.stringify(d.lost).slice(0, 400)}`);
    console.log(`  empty allergen chips on/off: ${on.empties.emptyAllergenChips}/${off.empties.emptyAllergenChips}; empty ingredient names on/off: ${on.empties.emptyIngredientRows}/${off.empties.emptyIngredientRows}`);
    console.log(`  clicks: ${on.log.join(" | ")}${on.settled ? "" : "  (ENGINE DID NOT SETTLE)"}`);
    report.routes.push(item);
  }
} finally {
  if (browser) await browser.close().catch(() => {});
}

if (STATIC) {
  report.staticScan = staticScan(STATIC, routes.map((r) => r.route));
  for (const s of report.staticScan) if (s.emptyAllergenChips > 0) report.ok = false;
  console.log("\nstatic scan:", JSON.stringify(report.staticScan));
}

const totalLost = report.routes.reduce((a, r) => a + (r.lostWords || 0), 0);
console.log(`\nTOTAL lost words with engine on: ${totalLost}; routes: ${report.routes.length}; result: ${report.ok ? "PASS" : "FAIL"}`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
