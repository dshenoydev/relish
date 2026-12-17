#!/usr/bin/env node
// Phone-width screenshots + a layout audit (horizontal overflow, overlapping text) for any routes,
// using headless Chrome over the DevTools protocol (no npm deps; Node 22+ for global WebSocket).
//   node scripts/ui/phone-shots.mjs --base https://<deploy>.relish-nutrient-atlas.pages.dev --out C:/Temp/shots /articles /atlas
//   node scripts/ui/phone-shots.mjs --base http://localhost:4173 --out C:/Temp/shots /articles     (after `npx vite preview`)
// Writes <out>/<route>.png (390 px wide, full page up to --max px tall) and prints the audit as JSON.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const base = opt("--base", "https://feat-nutrient-atlas.relish-nutrient-atlas.pages.dev");
const out = opt("--out", path.join(os.tmpdir(), "relish-shots"));
const maxH = Number(opt("--max", "6000"));
const width = Number(opt("--width", "390"));
const wait = Number(opt("--wait", "6000"));
const chrome = opt("--chrome", ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p)));
// --click "<css selector>" --clickwait 250: after the audit, click that element and shoot the viewport again
// (<route>.click.png) — e.g. to catch a route transition mid-flight.
const click = opt("--click", "");
const clickWait = Number(opt("--clickwait", "250"));
// --height 800 for desktop checks (with --width 1280); --world real|cozy picks the look (docs/v2-plan.md "Two worlds")
const vh = Number(opt("--height", "844"));
const world = opt("--world", "real");
const routes = args.length ? args : ["/"];
fs.mkdirSync(out, { recursive: true });

const port = 9300 + Math.floor(Math.random() * 500);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "relish-cdp-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) {
  await sleep(500);
  try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); wsUrl = list.find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
}
if (!wsUrl) { console.error("chrome did not start"); proc.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height: vh, deviceScaleFactor: 1, mobile: width < 700 });
if (width < 700) await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
// the reader's world, and no first-visit question in the way
await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{localStorage.setItem("relish.world",${JSON.stringify(world)});localStorage.getItem("relish.start")||localStorage.setItem("relish.start",JSON.stringify({seen:"test"}))}catch(e){}` });

const AUDIT = `(() => {
  const W = innerWidth, out = { scrollW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight, h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim().slice(0, 60)), overflow: [], overlaps: [] };
  const sel = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') + ' "' + (el.textContent || '').trim().slice(0, 30) + '"';
  const vis = el => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const all = [...document.body.querySelectorAll('*')];
  for (const el of all) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.right > W + 2 && vis(el) && getComputedStyle(el).position !== 'fixed') { let p = el.parentElement, clipped = false; while (p && p !== document.body) { if (/hidden|auto|scroll|clip/.test(getComputedStyle(p).overflowX)) { clipped = true; break; } p = p.parentElement; } if (!clipped) out.overflow.push(sel(el) + ' right=' + Math.round(r.right)); } }
  // visually-hidden text (clip: rect(0 0 0 0) labels for screen readers) is not on screen
  const clipped = el => { for (let p = el; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).clip.startsWith('rect')) return true; return false; };
  const leaves = all.filter(el => vis(el) && !clipped(el) &&!el.closest('[aria-hidden="true"],.sr-only,.rl-sr,details:not([open]) > :not(summary)') &&[...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1));
  // clip each text box to its scrolling/overflow-hidden ancestors, so text scrolled out of view inside a row isn't counted
  const clipTo = (el, r) => { let L = r.left, T = r.top, Rr = r.right, B = r.bottom; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/hidden|auto|scroll|clip/.test(s.overflowX + s.overflowY)) { const q = p.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); Rr = Math.min(Rr, q.right); B = Math.min(B, q.bottom); } } return { left: L, top: T, right: Rr, bottom: B, width: Rr - L, height: B - T }; };
  const R = leaves.map(el => { const g = document.createRange(); g.selectNodeContents(el); return [el, clipTo(el, g.getBoundingClientRect())]; }).filter(([, r]) => r.width > 2 && r.height > 2);
  for (let i = 0; i < R.length && out.overlaps.length < 30; i++) for (let j = i + 1; j < R.length; j++) { const [a, ra] = R[i], [b, rb] = R[j]; if (a.contains(b) || b.contains(a)) continue; const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top); if (ix > 6 && iy > 6) out.overlaps.push(sel(a) + ' X ' + sel(b) + ' @y' + Math.round(ra.top + scrollY)); }
  // the 6-entity rule (docs/v2-plan.md): controls, cards and media visible in the first viewport; a [data-group] counts once
  const H = innerHeight, seen = new Set(), ents = [];
  const inView = el => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; };
  const ENT = 'a[href],button,summary,input:not([type=hidden]),select,textarea,[role=button],img,video,canvas,.rl-card,[data-entity]';
  for (const el of document.querySelectorAll(ENT)) {
    if (!vis(el) || !inView(el) || el.closest('[aria-hidden="true"],.rl-lens,.rl-ver,.rl-ask,details:not([open]) > :not(summary)')) continue;
    if (el.tagName === 'IMG' && el.getBoundingClientRect().width < 48) continue;          // icons inside controls
    const g = el.closest('[data-group]'); const key = g || el.closest('.rl-card,[data-entity]') || el;
    if (seen.has(key)) continue; seen.add(key); ents.push(g ? '[' + g.dataset.group + ']' : sel(key).slice(0, 50));
  }
  out.entities = ents.length; out.entityList = ents;
  out.overflow = out.overflow.slice(0, 20); return JSON.stringify(out);
})()`;

const report = [];
for (const r of routes) {
  const url = r.startsWith("http") ? r : base + r;
  await send("Page.navigate", { url });
  await sleep(wait);
  // scroll through once so lazy/scroll-driven content mounts, then return to top
  const { result: h } = await send("Runtime.evaluate", { expression: "document.documentElement.scrollHeight" });
  for (let y = 0; y < Math.min(h.value, maxH); y += 700) { await send("Runtime.evaluate", { expression: `scrollTo(0, ${y})` }); await sleep(120); }
  await send("Runtime.evaluate", { expression: "scrollTo(0,0)" }); await sleep(600);
  const { result } = await send("Runtime.evaluate", { expression: AUDIT });
  const audit = JSON.parse(result.value);
  const height = Math.min(audit.docH, maxH);
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } });
  const name = (r.replace(/^https?:\/\/[^/]+/, "").replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "root") + `.${width}.${world}.png`;
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, "base64"));
  report.push({ route: r, png: path.join(out, name), ...audit });
  if (click) {
    await send("Runtime.evaluate", { expression: `document.querySelector(${JSON.stringify(click)})?.click()` });
    await sleep(clickWait);
    const s2 = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(out, name.replace(/\.png$/, ".click.png")), Buffer.from(s2.data, "base64"));
  }
}
console.log(JSON.stringify(report, null, 1));
ws.close(); proc.kill();
