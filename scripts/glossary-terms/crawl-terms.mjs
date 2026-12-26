// Real-browser crawl: of all technical-term occurrences a reader can see, what share opens a card where it stands?
// And what share of images open into something?
//   node scripts/glossary/crawl-terms.mjs <BASE url | build folder> [--fresh] [--only /a,/b] [--limit N] [--pages 3]
//        [--out dir] [--clicks 150] [--merge]
// Every route of src/App.jsx (dynamic slugs from the sitemap, the repo and links found on the way), both worlds
// (data-world real and cozy are both scanned after every step), folds, tabs and drawers opened, every card opened
// once (and the cards inside it). Openers: .gl-term buttons, and the Highlight ranges in window.__glTerms (builds with
// PageTerms). Candidate terms: forms in terms/index.json and glossary.json, technical-seed.txt, and any word that is
// not in common-words.txt / allow-words.txt. Resumable: one state file per route under <out>/state/<site+build>/.
// Writes <out>/unresolved.json, images.json, summary.json, slices/<n>.json (default out: scripts/glossary/out).
// Exit 0 done, 1 error, 2 stopped by the resource guard (run again to resume).
//
// CANNOT SEE: canvas/WebGL text, text baked into images, CSS generated content, hover-only tooltips and <title>s,
// states reached only by typing, dragging, playing a game or signing in, buttons past the --clicks cap, clickable
// elements that are not buttons/tabs/summaries, multi-word terms that have no entry yet, and whether a card that
// opens explains the RIGHT meaning.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const GUARD = process.env.RELISH_GUARD || ""; // optional script that exits 2 when this machine is too busy
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const flag = (k) => { const i = argv.indexOf(k); if (i >= 0) argv.splice(i, 1); return i >= 0; };
const OUT = path.resolve(opt("--out", path.join(HERE, "out")));
const ONLY = opt("--only", "");
const LIMIT = Number(opt("--limit", "0"));
const PAGES = Math.min(3, Math.max(1, Number(opt("--pages", "3"))));
const CLICKS = Number(opt("--clicks", "150"));
const FRESH = flag("--fresh");
const MERGE_ONLY = flag("--merge");
let BASE = argv[0];
if (!BASE) { console.error("usage: node scripts/glossary/crawl-terms.mjs <BASE url | build folder>"); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return d; } };
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p + ".tmp", JSON.stringify(v, null, 1)); fs.renameSync(p + ".tmp", p); };
const lines = (p) => { try { return fs.readFileSync(p, "utf8").split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith("#")); } catch { return []; } };

function halted() {
  if (!fs.existsSync(GUARD)) return false;
  try { execFileSync("powershell", ["-NoProfile", "-File", GUARD], { stdio: "pipe" }); return false; }
  catch (e) { return e.status === 2; }
}

// ---------------------------------------------------------------- site
function serve(dir) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml" };
  const srv = http.createServer((req, res) => {
    const p = path.join(dir, decodeURIComponent(req.url.split("?")[0]));
    const hit = [p, p + ".html", path.join(p, "index.html"), path.join(dir, "index.html")].find((f) => f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!hit) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": types[path.extname(hit)] || "application/octet-stream" });
    fs.createReadStream(hit).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r({ srv, url: `http://127.0.0.1:${srv.address().port}` })));
}

const text = async (u) => { try { const r = await fetch(u); return r.ok ? await r.text() : ""; } catch { return ""; } };

function routerRoutes() {
  const app = fs.readFileSync(path.join(ROOT, "src", "App.jsx"), "utf8");
  return [...app.matchAll(/<Route\s+path="([^"]+)"\s+element=\{(.*)/g)].filter((m) => !m[2].startsWith("<Navigate")).map((m) => m[1]);
}

async function routeList(base, patterns) {
  const set = new Set(patterns.filter((p) => !p.includes(":")));
  const sm = await text(base + "/sitemap.xml");
  for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) { try { set.add(new URL(m[1].trim()).pathname); } catch { /* bad loc */ } }
  const art = path.join(ROOT, "src", "articles", "content");
  if (fs.existsSync(art)) for (const f of fs.readdirSync(art)) if (f.endsWith(".json")) set.add("/articles/" + f.slice(0, -5));
  const aud = readJson(path.join(ROOT, "src", "content", "audiences.json"), null);
  for (const a of aud?.audiences || (Array.isArray(aud) ? aud : [])) if (a.id) set.add("/for/" + a.id);
  return [...set].map(clean).filter((p) => matches(p, patterns));
}
const clean = (p) => (p.length > 1 ? p.replace(/\/+$/, "").replace(/\.html$/, "") : p);
const matches = (p, patterns) => patterns.some((pat) => new RegExp("^" + pat.replace(/:[a-z]+/gi, "[^/.]+") + "$").test(p));

// ---------------------------------------------------------------- in-page code (stringified into the browser)
function inPage() {
  const C = (window.__cr = { seg: new Map(), img: new Map(), els: new Map(), delta: new Map(), newImg: new Set() });
  const CONTROL = "button, summary, input, textarea, select, label, a[href], [role=button], [role=tab]";
  // "field": text inside a textarea/input (e.g. the plan builder's copy-this-prompt box) cannot hold an opener at all
  const where = (el, card) => card ? "card" : el.closest("textarea, input") ? "field" : el.closest("svg") ? "svg" : el.closest("a[href]") ? "link"
    : el.closest("button, summary, label, select, [role=button], [role=tab]") ? "control"
    : el.closest("h1,h2,h3,h4") ? "heading" : el.closest("td,th,figcaption") ? "table-caption" : el.closest("nav, header, footer") ? "chrome" : "prose";
  const visible = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    for (let p = el, i = 0; p && i < 4; p = p.parentElement, i++) {
      const s = getComputedStyle(p);
      if (s.clip.startsWith("rect") || s.clipPath === "inset(50%)") return false;
    }
    return true;
  };
  C.scan = (rootSel) => {
    const card = !!rootSel;
    const root = card ? [...document.querySelectorAll(rootSel)].pop() : document.body;
    if (!root) return null;
    const ranges = new Map();
    for (const [r, id] of window.__glTerms || []) {
      const a = ranges.get(r.startContainer) || [];
      a.push([r.startOffset, r.endOffset, id]); ranges.set(r.startContainer, a);
    }
    const now = new Map();
    const add = (s) => { const k = JSON.stringify(s); const c = now.get(k); if (c) c.n++; else now.set(k, { n: 1, s }); };
    const vis = new Map();
    const isVis = (el) => { let v = vis.get(el); if (v === undefined) vis.set(el, (v = visible(el))); return v; };
    const done = new Set();
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const el = n.parentElement;
      if (!el || !n.data.trim() || el.closest("script,style,noscript,template") || (!card && el.closest(".gl-pop")) || (card && el.closest(".gl-pop-all, .gl-chip, .gl-close"))) continue;
      const btn = el.closest(".gl-term");
      if (btn) {
        if (done.has(btn) || !isVis(btn)) continue;
        done.add(btn);
        add({ o: 1, t: btn.textContent.trim(), id: btn.dataset.term || "", w: where(btn.parentElement, card) });
        continue;
      }
      if (!isVis(el)) continue;
      const w = where(el, card);
      let t = n.data, last = 0;
      for (const [a, b, id] of (ranges.get(n) || []).sort((x, y) => x[0] - y[0])) {
        const before = t.slice(last, a); if (before.trim()) add({ o: 0, t: before.replace(/\s+/g, " "), w });
        add({ o: 1, t: t.slice(a, b), id, w }); last = b;
      }
      const rest = t.slice(last); if (rest.trim()) add({ o: 0, t: rest.replace(/\s+/g, " "), w });
    }
    if (card) return [...now.values()];
    for (const [k, v] of now) { const c = C.seg.get(k); if (!c || c.n < v.n) { C.seg.set(k, v); C.delta.set(k, v); } }
    return null;
  };
  C.both = () => {
    const d = document.documentElement, was = d.dataset.world || "real";
    for (const w of ["real", "cozy"]) { d.dataset.world = w; C.scan(); C.images(); }
    d.dataset.world = was;
  };
  C.imageList = (root) => [...root.querySelectorAll("img, svg, canvas, [role=img], video")].filter((el) => {
    if (el.parentElement.closest("svg, [role=img]")) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 56 && r.height >= 56 && el.checkVisibility({ visibilityProperty: true });
  });
  C.imageKey = (el) => el.currentSrc || el.getAttribute("src") || el.getAttribute("aria-label") || el.tagName.toLowerCase() + "." + (el.getAttribute("class") || el.parentElement.getAttribute("class") || "") + " " + el.innerHTML.length;
  C.images = () => {
    for (const el of C.imageList(document.body)) {
      if (el.closest(".gl-pop")) continue;
      const key = C.imageKey(el);
      if (C.img.has(key)) continue;
      const ctl = el.closest("a[href], button, summary, [role=button], label");
      const zoom = /pointer|zoom-in|grab/.test(getComputedStyle(el).cursor);
      C.img.set(key, { src: key.slice(0, 300), alt: el.getAttribute("alt") || el.getAttribute("aria-label") || "", opens: !!ctl || !!el.querySelector?.("a[href], .gl-term, [role=button]") || !!el.parentElement?.querySelector(":scope > [data-enlarge]") || !!el.closest("[data-enlarge]"),
        how: ctl ? "inside " + ctl.tagName.toLowerCase() : zoom ? "pointer cursor, click test" : "", decorative: !!el.closest("[aria-hidden=true]") });
      C.els.set(key, el);
      C.newImg.add(key);
    }
  };
  C.drain = () => {
    const out = { segs: [...C.delta.entries()], images: [...C.newImg].map((k) => [k, C.img.get(k)]), h1: document.querySelector("h1")?.textContent.trim() || "",
      links: [...document.querySelectorAll("a[href]")].filter((a) => a.origin === location.origin).map((a) => a.pathname) };
    C.delta.clear(); C.newImg.clear();
    return out;
  };
  const overlays = () => [...document.querySelectorAll("[role=dialog], dialog[open], [aria-modal=true], .gl-pop, [class*=lightbox], [class*=zoom-open]")].filter((e) => e.checkVisibility()).length;
  C.testImages = async () => {
    for (const [key, v] of C.img) {
      const el = C.els.get(key);
      if (v.opens || v.decorative || !el?.isConnected) continue;
      const before = overlays(), url = location.href, html = el.parentElement.innerHTML.length;
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 250));
      if (overlays() > before || location.href !== url) { v.opens = true; v.how = "click opened it"; }
      else if (el.parentElement && Math.abs(el.parentElement.innerHTML.length - html) > 80) { v.opens = true; v.how = "click changed its box"; }
      else v.how = "nothing";
      if (location.href !== url) history.back();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    }
  };
  C.openables = () => [...document.querySelectorAll("button, summary, [role=tab], [role=button], [aria-expanded]")].filter((el) =>
    !el.matches(".gl-term, .gl-close, [type=submit], [disabled], .rl-world, .rl-ask-btn, a[href]") && !el.closest(".gl-pop, .rl-ask")
    && !/overstimulated|calm|take a break|keep things still|motion|\btour|replay|uv lens|dismiss|delete|remove|reset|clear|sign ?(in|out|up)|log ?(in|out)|subscribe|send|share|print|download|music|sound|mic|record|listen|read aloud|close/i.test((el.textContent + " " + (el.getAttribute("aria-label") || "")).slice(0, 80))
    && el.checkVisibility({ visibilityProperty: true }));
  C.sig = (el) => el.tagName + "|" + (el.id || "") + "|" + (el.getAttribute("aria-label") || el.textContent).trim().slice(0, 60);
  // the openers now on screen (scope: page, or the top card)
  C.openers = (inCard) => {
    const root = inCard ? [...document.querySelectorAll(".gl-pop")].pop() : document.body;
    if (!root) return [];
    const out = [];
    for (const b of root.querySelectorAll(".gl-term")) {
      if (!inCard && b.closest(".gl-pop")) continue;
      if (b.checkVisibility({ visibilityProperty: true })) out.push({ id: b.dataset.term || b.textContent.trim().toLowerCase(), text: b.textContent.trim() });
    }
    for (const [r, id] of window.__glTerms || []) {
      const el = r.startContainer.parentElement;
      if (el && root.contains(el) && !!el.closest(".gl-pop") === !!inCard && el.checkVisibility({ visibilityProperty: true })) out.push({ id, text: r.toString(), range: true });
    }
    const seen = new Set();
    return out.filter((o) => !seen.has(o.id) && seen.add(o.id));
  };
  C.clickOpener = async (o, inCard) => {
    const root = inCard ? [...document.querySelectorAll(".gl-pop")].pop() : document.body;
    if (!root) return false;
    if (!o.range) {
      const b = [...root.querySelectorAll(".gl-term")].find((x) => (x.dataset.term || x.textContent.trim().toLowerCase()) === o.id && (inCard || !x.closest(".gl-pop")) && x.checkVisibility());
      if (!b) return false;
      b.click(); return true;
    }
    const hit = (window.__glTerms || []).find(([r, id]) => id === o.id && root.contains(r.startContainer) && !!r.startContainer.parentElement.closest(".gl-pop") === !!inCard && r.startContainer.parentElement.checkVisibility());
    if (!hit) return false;
    const target = hit[0].startContainer.parentElement;
    target.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise((r) => setTimeout(r, 120));
    target.scrollIntoView({ block: "center", behavior: "instant" });
    const hidden = [];
    let ok = false;
    for (let i = 0; i < 4 && !ok; i++) {
      const q = hit[0].getClientRects()[0]; if (!q) break;
      const x = q.left + q.width / 2, y = q.top + q.height / 2, el = document.elementFromPoint(x, y);
      if (!el) break;
      if (el.contains(hit[0].startContainer) || target.contains(el)) { el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y })); ok = true; }
      else { hidden.push([el, el.style.visibility]); el.style.visibility = "hidden"; }
    }
    for (const [el, v] of hidden) el.style.visibility = v;
    return ok;
  };
}

// ---------------------------------------------------------------- crawl one route
async function harvest(page, res) {
  const d = await page.evaluate(() => window.__cr?.drain()).catch(() => null);
  if (!d) return;
  for (const [k, v] of d.segs) { const c = res.seg.get(k); if (!c || c.n < v.n) res.seg.set(k, v); }
  for (const [k, v] of d.images) if (!res.img.has(k)) res.img.set(k, v);
  for (const l of d.links) res.seen.add(l);
  res.h1 ||= d.h1;
}

const escape = async (page, n = 1) => { for (let i = 0; i < n; i++) await page.keyboard.press("Escape").catch(() => {}); };

async function sampleCards(page, base, state, route, res, inCard, depth) {
  const list = await page.evaluate((c) => window.__cr.openers(c), inCard);
  for (const o of list) {
    if (state.cards.has(o.id)) continue;
    state.cards.add(o.id);
    const before = await page.evaluate(() => document.querySelectorAll(".gl-pop").length);
    const clicked = await page.evaluate((x, c) => window.__cr.clickOpener(x, c), o, inCard);
    if (!clicked) { state.cards.delete(o.id); continue; }
    let ok = false;
    for (let i = 0; i < 12 && !ok; i++) {
      await sleep(i ? 100 : 60);
      ok = await page.evaluate((b, c) => { const p = [...document.querySelectorAll(".gl-pop")].pop(); return !!p && (!c || document.querySelectorAll(".gl-pop").length > b || p.textContent.length > 0); }, before, inCard);
    }
    if (!ok) { writeJson(state.cardFile(o.id), { id: o.id, broken: true, text: o.text, route }); continue; }
    await sleep(450); // PageTerms repaints 250 ms after a change
    const d = await page.evaluate(() => {
      const p = [...document.querySelectorAll(".gl-pop")].pop();
      return { title: (p.querySelector(".gl-pop-term")?.textContent || p.getAttribute("aria-label") || "").trim(), segs: window.__cr.scan(".gl-pop"), links: p.querySelectorAll("a[href]").length,
        openers: window.__cr.openers(true).length, images: window.__cr.imageList(p).map((el) => ({ src: window.__cr.imageKey(el).slice(0, 300), opens: !!el.closest("a[href], button, [role=button]") || /pointer|zoom-in|grab/.test(getComputedStyle(el).cursor) })) };
    });
    writeJson(state.cardFile(o.id), { id: o.id, text: o.text, route, ...d });
    if (depth < 3) await sampleCards(page, base, state, route, res, true, depth + 1);
    // close this card only (Escape closes the top one); a nested card leaves its parent open
    await escape(page);
    await sleep(80);
    if (inCard && !(await page.$(".gl-pop"))) return; // the parent went too
  }
}

async function crawlRoute(browser, base, state, route) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const res = { route, links: [], deadline: Date.now() + (route === "/atlas" ? 900000 : 150000), seg: new Map(), img: new Map(), seen: new Set(), h1: "" };
  const cap = route === "/atlas" ? CLICKS * 3 : CLICKS;
  try {
    await page.setViewport({ width: 1280, height: 900 });
    await page.setRequestInterception(true);
    page.on("request", (r) => (r.method() === "GET" || r.method() === "HEAD" ? r.continue() : r.abort()).catch(() => {}));
    page.on("dialog", (d) => d.dismiss().catch(() => {}));
    await page.evaluateOnNewDocument(() => {
      try { localStorage.setItem("relish.world", "real"); localStorage.setItem("relish.start", JSON.stringify({ seen: "test" })); } catch { /* none */ }
      window.print = () => {}; window.open = () => null;
    });
    await page.evaluateOnNewDocument(inPage);
    await page.goto(base + route + "?ask=0&versions=0&start=0", { waitUntil: "networkidle2", timeout: 45000 }).catch((e) => { res.gotoError = e.message; });
    await page.waitForFunction(() => document.querySelector("h1, main") && !document.querySelector("[aria-busy=true]"), { timeout: 15000 }).catch(() => {});
    // scroll through once so scroll-revealed and lazy content mounts
    await page.evaluate(async () => {
      for (let y = 0, i = 0; y < document.documentElement.scrollHeight && i < 150; y += 700, i++) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      scrollTo(0, 0);
      document.querySelectorAll("details").forEach((d) => (d.open = true));
    });
    await sleep(700);
    res.path = await page.evaluate(() => location.pathname);
    await page.evaluate(() => window.__cr.both());
    await harvest(page, res);
    const t1 = Date.now();
    await sampleCards(page, base, state, route, res, false, 0);
    res.deadline += Date.now() - t1;

    const clicked = new Set();
    let count = 0, truncated = false;
    for (;;) {
      const sig = await page.evaluate((done) => {
        const el = window.__cr.openables().find((e) => !done.includes(window.__cr.sig(e)) && e.getAttribute("aria-expanded") !== "true");
        if (!el) return null;
        const s = window.__cr.sig(el);
        el.click();
        return s;
      }, [...clicked]).catch((e) => { res.loopError = e.message.slice(0, 200); return null; });
      if (process.env.CRAWL_DEBUG) console.log("click", JSON.stringify(sig), res.loopError || "");
      if (!sig) break;
      clicked.add(sig);
      await sleep(280);
      const now = await page.evaluate(() => location.pathname).catch(() => null);
      if (now !== res.path) {
        if (now) res.links.push(now);
        await page.goBack({ timeout: 10000 }).catch(() => {});
        await sleep(600);
        if (!(await page.evaluate(() => !!window.__cr))) break;
        continue;
      }
      // nothing changed, nothing to rescan; the other world is scanned on every 6th change and at the end
      const changed = await page.evaluate((n) => {
        document.querySelectorAll("details:not([open])").forEach((d) => (d.open = true));
        const cr = window.__cr;
        if (!cr.watch) { cr.watch = new MutationObserver(() => (cr.dirty = true)); cr.watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true }); cr.dirty = true; }
        const d = cr.dirty || cr.watch.takeRecords().length > 0;
        cr.dirty = false;
        if (d) { if (n % 6 === 0) cr.both(); else { cr.scan(); cr.images(); } cr.watch.takeRecords(); }
        return d;
      }, count);
      if (!changed) { if (++count >= cap || Date.now() > res.deadline) { truncated = true; break; } continue; }
      await harvest(page, res);
      const t0 = Date.now();
      await sampleCards(page, base, state, route, res, false, 0);
      res.deadline += Date.now() - t0;
      if (await page.$("[aria-modal=true], dialog[open]")) await escape(page);
      if (++count >= cap || Date.now() > res.deadline) { truncated = true; break; }
    }
    await page.evaluate(() => window.__cr.both()).catch(() => {});
    await harvest(page, res);
    await page.evaluate(() => window.__cr.testImages()).catch(() => {});
    for (const v of await page.evaluate(() => [...window.__cr.img.entries()]).catch(() => [])) { const x = res.img.get(v[0]); res.img.set(v[0], x?.opens ? x : v[1]); }
    await harvest(page, res);
    const links = [...new Set([...res.links, ...res.seen])];
    Object.assign(res, { segs: [...res.seg.values()], images: [...res.img.values()], links, clicks: count, truncated });
    delete res.seg; delete res.img; delete res.seen;
    delete res.deadline;
    writeJson(state.routeFile(route), res);
    return res;
  } finally {
    await context.close().catch(() => {});
  }
}

// ---------------------------------------------------------------- terms
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isAcronym = (s) => (s.length <= 6 && /^[A-Za-z0-9-]+$/.test(s) && (s.match(/[A-Z]/g) || []).length >= 2);

// every string that names a term in terms/index.json, whatever its exact shape
function indexForms(v, out, key = "") {
  if (typeof v === "string") { if (/^(term|t|aliases|forms|names|f|a)$/i.test(key)) out.push(v); return; }
  if (Array.isArray(v)) { for (const x of v) indexForms(x, out, key); return; }
  if (!v || typeof v !== "object") return;
  for (const [k, x] of Object.entries(v)) {
    if (/^(forms|map|byForm|lookup)$/i.test(key) && !Array.isArray(v)) out.push(k);
    indexForms(x, out, k);
  }
}

async function knownForms(base) {
  const out = [];
  const g = readJson(path.join(ROOT, "src", "content", "glossary.json"), { entries: [] });
  for (const e of g.entries) out.push(e.term, ...(e.aliases || []));
  const remote = await text(base + "/terms/index.json");
  let idx = null;
  try { idx = JSON.parse(remote); } catch { idx = readJson(path.join(ROOT, "public", "terms", "index.json"), null); }
  if (idx) indexForms(idx, out);
  const carded = new Set(out.filter(Boolean).map((f) => f.toLowerCase()));
  return { forms: out.concat(lines(path.join(HERE, "technical-seed.txt"))).filter((f) => f && f.length > 1), carded, hasIndex: !!idx };
}

function matcher(forms) {
  const map = new Map();
  for (const f of forms) { const k = f.toLowerCase(); if (!map.has(k)) map.set(k, isAcronym(f) ? f : null); else if (!isAcronym(f)) map.set(k, null); }
  const alts = [...map.keys()].sort((a, b) => b.length - a.length).map(esc).join("|");
  const re = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${alts})(?:e?s)?(?![\\p{L}\\p{N}_])`, "giu");
  const common = new Set(lines(path.join(HERE, "common-words.txt")));
  if (!common.size) throw new Error("common-words.txt missing: run python -P scripts/glossary/gen-common-words.py");
  const allow = new Set(lines(path.join(HERE, "allow-words.txt")));
  const plain = (w) => {
    if (common.has(w) || allow.has(w)) return true;
    for (const [suf, rep] of [["s", ""], ["es", ""], ["ies", "y"], ["ed", ""], ["ed", "e"], ["ing", ""], ["ing", "e"], ["er", ""], ["ly", ""]]) {
      if (w.length > suf.length + 2 && w.endsWith(suf)) { const s = w.slice(0, -suf.length) + rep; if (common.has(s) || allow.has(s)) return true; }
    }
    return false;
  };
  const TOKEN = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
  const words = (s) => {
    const out = [];
    for (const m of s.matchAll(TOKEN)) {
      if (/n['’]t$/i.test(m[0])) continue;
      let w = m[0].replace(/['’](s|re|ve|ll|d|t|m)$/i, "");
      w = w.replace(/^\d+(?:st|nd|rd|th|s)?$/i, "").replace(/^\d+(?=\p{L}{1,4}$)/u, "");
      if (w.length < 2 || !/\p{L}/u.test(w)) continue;
      const l = w.toLowerCase().replace(/’/g, "'");
      if (allow.has(l)) continue;
      const acronym = /^\p{Lu}{2,}s?$/u.test(w) && !["ok", "uk", "us", "tv"].includes(l);
      if (!acronym && plain(l)) continue;
      const parts = l.split("-");
      if (!acronym && parts.length > 1 && parts.every((p) => /^\d*$/.test(p) || p.length < 2 || plain(p))) continue;
      out.push({ form: w, index: m.index, known: false });
    }
    return out;
  };
  return (s) => {
    const out = [];
    let rest = s;
    re.lastIndex = 0;
    for (const m of s.matchAll(re)) {
      const low = m[0].toLowerCase();
      const k = [low, low.replace(/s$/, ""), low.replace(/es$/, "")].find((x) => map.has(x));
      const exact = map.get(k);
      if (exact && m[0] !== exact && m[0] !== exact + "s") continue;
      out.push({ form: m[0], index: m.index, known: true, key: k });
      rest = rest.slice(0, m.index) + " ".repeat(m[0].length) + rest.slice(m.index + m[0].length);
    }
    return out.concat(words(rest));
  };
}

// ---------------------------------------------------------------- report
async function report(base, state, meta) {
  const { forms, carded, hasIndex } = await knownForms(base);
  const find = matcher(forms);
  const terms = new Map();
  const tally = {}; // where -> {open, closed}
  const bump = (w, open, n) => { (tally[w] ||= { open: 0, closed: 0 })[open ? "open" : "closed"] += n; };
  const count = (segs, place) => {
    for (const { n, s } of segs || []) {
      if (s.o) { bump(s.w, true, n); continue; }
      for (const h of find(s.t)) {
        bump(s.w, false, n);
        const low = h.form.toLowerCase();
        const key = h.known && h.key ? h.key : low.length > 3 && low.endsWith("s") && !low.endsWith("ss") && !low.endsWith("is") && !low.endsWith("us") ? low.slice(0, -1) : low;
        let t = terms.get(key);
        if (!t) terms.set(key, (t = { term: h.form, key, known: h.known, occurrences: 0, pages: new Set(), where: {}, lower: 0, sample: "", route: place }));
        t.occurrences += n; t.pages.add(place); t.where[s.w] = (t.where[s.w] || 0) + n;
        if (h.form[0] === low[0] || isAcronym(h.form) || /\d/.test(h.form)) t.lower += n;
        const snip = s.t.slice(Math.max(0, h.index - 70), h.index + h.form.length + 70).trim();
        if (snip.length > t.sample.length && (s.w === "prose" || !t.sample)) { t.sample = snip; t.route = place; t.term = h.form; }
      }
    }
  };
  const images = new Map();
  const routes = [], failed = [], truncated = [], empty = [];
  for (const f of fs.readdirSync(path.join(state.dir, "routes"))) {
    const r = readJson(path.join(state.dir, "routes", f), null);
    if (!r) continue;
    routes.push(r.route);
    if (r.gotoError) failed.push(r.route);
    if (r.truncated) truncated.push(r.route);
    if (!r.segs?.length) empty.push(r.route);
    count(r.segs, r.route);
    for (const i of r.images || []) {
      const x = images.get(i.src) || { ...i, routes: [] };
      x.opens = x.opens || i.opens; x.decorative = x.decorative && i.decorative; x.routes.push(r.route); images.set(i.src, x);
    }
  }
  const cards = { opened: 0, broken: [], deadEnds: [], images: 0, imagesOpen: 0 };
  const cardDir = path.join(state.dir, "cards");
  for (const f of fs.existsSync(cardDir) ? fs.readdirSync(cardDir) : []) {
    const c = readJson(path.join(cardDir, f), null);
    if (!c) continue;
    if (c.broken) { cards.broken.push({ id: c.id, route: c.route }); continue; }
    cards.opened++;
    count((c.segs || []).map((x) => ({ n: x.n, s: { ...x.s, w: "card" } })), c.route);
    if (!c.openers && !c.links && !c.images.length) cards.deadEnds.push(c.id);
    for (const i of c.images) { cards.images++; if (i.opens) cards.imagesOpen++; else if (!images.has(i.src)) images.set(i.src, { ...i, routes: ["card:" + c.id] }); }
  }
  const list = [...terms.values()].map((t) => ({
    term: t.term, key: t.key, status: carded.has(t.key) ? "has-a-card-but-no-opener-here" : "no-entry", likelyName: !t.known && t.lower === 0,
    reach: t.pages.size * t.occurrences, pages: t.pages.size, occurrences: t.occurrences, where: t.where, route: t.route, sample: t.sample,
  })).sort((a, b) => b.reach - a.reach || a.key.localeCompare(b.key));
  const sum = (ws) => ws.reduce((a, w) => ({ open: a.open + (tally[w]?.open || 0), closed: a.closed + (tally[w]?.closed || 0) }), { open: 0, closed: 0 });
  const share = ({ open, closed }) => ({ open, total: open + closed, percent: open + closed ? Math.round((1000 * open) / (open + closed)) / 10 : null });
  const imgs = [...images.values()];
  const real = imgs.filter((i) => !i.decorative);
  const summary = {
    base: meta.base, build: meta.build, at: new Date().toISOString(), termsIndex: hasIndex,
    routes: routes.length, routesFailed: failed, routesWithNoText: empty, routesClickCapped: truncated,
    patternsWithNoSlug: meta.patterns.filter((p) => p.includes(":") && !routes.some((r) => matches(r, [p]))),
    terms: share(sum(Object.keys(tally))),
    termsOutsideLinksAndControls: share(sum(Object.keys(tally).filter((w) => w !== "link" && w !== "control" && w !== "field"))),
    termsOutsideFields: share(sum(Object.keys(tally).filter((w) => w !== "field"))),
    byPlace: Object.fromEntries(Object.entries(tally).map(([w, v]) => [w, share(v)])),
    distinctUnresolved: list.length, distinctNoEntry: list.filter((t) => t.status === "no-entry").length, likelyNames: list.filter((t) => t.likelyName).length,
    images: { total: real.length, open: real.filter((i) => i.opens).length, percent: real.length ? Math.round((1000 * real.filter((i) => i.opens).length) / real.length) / 10 : null, decorativeNotCounted: imgs.length - real.length },
    cards: { opened: cards.opened, brokenOpeners: cards.broken, deadEnds: cards.deadEnds, images: cards.images, imagesOpen: cards.imagesOpen },
  };
  writeJson(path.join(OUT, "unresolved.json"), list);
  writeJson(path.join(OUT, "images.json"), real.filter((i) => !i.opens).map((i) => ({ ...i, routes: [...new Set(i.routes)].slice(0, 8), reach: new Set(i.routes).size })).sort((a, b) => b.reach - a.reach));
  writeJson(path.join(OUT, "summary.json"), summary);
  const sl = path.join(OUT, "slices");
  fs.rmSync(sl, { recursive: true, force: true });
  const need = list.filter((t) => t.status === "no-entry").sort((a, b) => a.likelyName - b.likelyName || b.reach - a.reach);
  for (let i = 0; i < need.length; i += 60) writeJson(path.join(sl, `${i / 60 + 1}.json`), need.slice(i, i + 60));
  console.log(JSON.stringify({ ...summary, routesClickCapped: truncated.length, cards: { ...summary.cards, brokenOpeners: cards.broken.length, deadEnds: cards.deadEnds.length }, byPlace: summary.byPlace }, null, 1));
  console.log("top 25 unresolved:", list.slice(0, 25).map((t) => `${t.term} (${t.reach})`).join(", "));
}

// ---------------------------------------------------------------- main
async function main() {
  let srv = null;
  if (!/^https?:/.test(BASE)) {
    const dir = path.resolve(BASE);
    if (!fs.existsSync(path.join(dir, "index.html"))) throw new Error("no index.html in " + dir);
    ({ srv, url: BASE } = await serve(dir));
  }
  BASE = BASE.replace(/\/+$/, "");
  const home = await text(BASE + "/atlas");
  const build = (home.match(/assets\/index-([\w-]+)\.js/) || [])[1] || "unknown";
  // the JS bundle id does not change when only the card store changes, so key the state on the store as well
  const idx = await text(BASE + "/terms/index.json").catch(() => "");
  const store = [...idx].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
  const name = (srv ? "local" : new URL(BASE).hostname.replace(/[^\w.-]/g, "_")) + "-" + build + "-" + store;
  const dir = path.join(OUT, "state", name);
  if (FRESH) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "routes"), { recursive: true });
  fs.mkdirSync(path.join(dir, "cards"), { recursive: true });
  const safe = (s) => (s.replace(/[^\w-]+/g, "_").slice(0, 80) || "root") + "-" + [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
  const state = { dir, routeFile: (r) => path.join(dir, "routes", safe(r) + ".json"), cardFile: (id) => path.join(dir, "cards", safe(id) + ".json"), cards: new Set() };
  for (const f of fs.readdirSync(path.join(dir, "cards"))) { const c = readJson(path.join(dir, "cards", f), null); if (c) state.cards.add(c.id); }
  const patterns = routerRoutes();
  const meta = { base: srv ? "local build" : BASE, build, patterns };

  let stopped = false;
  if (!MERGE_ONLY) {
    let queue = ONLY ? ONLY.split(",") : await routeList(BASE, patterns);
    // one of each kind of page first, so a partial run already covers every template
    const kind = new Map();
    queue = queue.map((r) => { const k = r.split("/")[1]; const n = kind.get(k) || 0; kind.set(k, n + 1); return [n, r]; }).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    if (LIMIT) queue = queue.slice(0, LIMIT);
    const known = new Set(queue);
    if (halted()) { console.error("resource guard: HALT; not starting"); process.exit(2); }
    const require = createRequire(import.meta.url);
    let puppeteer;
    try { puppeteer = require("puppeteer-core"); } catch { puppeteer = require(process.env.RELISH_PUPPETEER || "puppeteer"); }
    puppeteer = puppeteer.default || puppeteer;
    const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
    const browser = await puppeteer.launch({ executablePath: exe, headless: true, protocolTimeout: 600000,
      args: ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--mute-audio", "--disable-gpu", "--disable-3d-apis"] });
    let done = 0, i = 0, busy = 0;
    const discover = (links) => {
      if (ONLY || LIMIT) return;
      for (const l of links || []) { const p = clean(l); if (!known.has(p) && matches(p, patterns)) { known.add(p); queue.push(p); } }
    };
    const worker = async () => {
      while (!stopped) {
        if (i >= queue.length) { if (!busy) return; await sleep(500); continue; }
        const route = queue[i++];
        const old = readJson(state.routeFile(route), null);
        if (old && !old.gotoError) { discover(old.links); continue; }
        busy++;
        try {
          const r = await crawlRoute(browser, BASE, state, route);
          discover(r.links);
          console.log(`[${++done}] ${i}/${queue.length} ${route}: ${r.segs.length} text runs, ${r.clicks} clicks, ${state.cards.size} cards`);
          if (done % 20 === 0 && halted()) { stopped = true; console.error("resource guard: HALT; stopping (run again to resume)"); }
        } catch (e) { console.error(`FAILED ${route}: ${e.message}`); }
        busy--;
      }
    };
    try { await Promise.all(Array.from({ length: PAGES }, worker)); } finally { await browser.close().catch(() => {}); }
  }
  await report(BASE, state, meta);
  srv?.close();
  if (stopped) process.exit(2);
}

main().catch((e) => { console.error("crawl-terms failed:", e); process.exit(1); });
