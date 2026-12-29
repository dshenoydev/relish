// Smoke test for every recipe link in every article that has one.
// node scripts/ui/regress/recipes-smoke.mjs BASE WIDTH OUTFILE   (run through global/heavy.py; one browser)
// For each article whose text names a recipe: open the folds that hold its links, then click each visible link,
// check the sheet shows steps and ingredients, close it with Escape. Writes a JSON summary to OUTFILE.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RECIPE_SOURCE } from "../../../src/recipes/aliases.js";

const [, , BASE = "http://localhost:4173", W = "390", OUTFILE = "D:/scratch/relish-asks-b/recipes-smoke.json"] = process.argv;
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const contentDir = path.join(root, "src", "articles", "content");
const finder = new RegExp(RECIPE_SOURCE, "iu"); // no g flag: test() must not carry lastIndex between files
const slugs = fs.readdirSync(contentDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5))
  .filter((s) => finder.test(fs.readFileSync(path.join(contentDir, s + ".json"), "utf8")));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9700 + Math.floor(Math.random() * 200);
const profile = fs.mkdtempSync("D:/scratch/relish-asks-b/prof-s-");
const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) { await sleep(400); try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ } }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pend = new Map();
const errs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description || "").slice(0, 200));
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "EVALERR" : r.result?.value; };
for (const d of ["Page", "Runtime"]) await send(d + ".enable");
const w = +W;
await send("Emulation.setDeviceMetricsOverride", { width: w, height: 844, deviceScaleFactor: 1, mobile: w < 700 });

const summary = { width: w, articles: slugs.length, links: 0, opened: 0, withSteps: 0, failures: [], errors: [] };
for (const slug of slugs) {
  await send("Page.navigate", { url: `${BASE}/articles/${slug}?tour=0&intros=0&boot=0` });
  await sleep(3000);
  const n = await ev("document.querySelectorAll('button.rc-term').length");
  summary.links += n || 0;
  await ev("document.querySelectorAll('button.rc-term').forEach(b=>{let d=b.closest('details');while(d){d.open=true;d=d.parentElement?.closest('details')}})");
  await sleep(500);
  const visible = Number(await ev("[...document.querySelectorAll('button.rc-term')].filter(b=>b.getBoundingClientRect().width>0).length")) || 0;
  for (let k = 0; k < visible; k++) {
    const label = await ev(`(()=>{const b=[...document.querySelectorAll('button.rc-term')].filter(x=>x.getBoundingClientRect().width>0)[${k}]; if(!b) return null; b.scrollIntoView({block:'center'}); return b.textContent;})()`);
    if (!label) break;
    await sleep(200);
    await ev(`[...document.querySelectorAll('button.rc-term')].filter(x=>x.getBoundingClientRect().width>0)[${k}].click()`);
    await sleep(1400);
    const r = JSON.parse(await ev(`JSON.stringify({steps:document.querySelectorAll('.rc-steps li').length, ing:document.querySelectorAll('.rc-ing li').length, img:document.querySelector('.rc-fig img')?.complete && document.querySelector('.rc-fig img')?.naturalWidth>0, name:document.querySelector('.rc-title')?.textContent||''})`) || "{}");
    summary.opened++;
    if (r.steps > 0 && r.ing > 0) summary.withSteps++;
    else summary.failures.push({ slug, label, ...r });
    await ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
    await sleep(300);
  }
}
summary.errors = errs.slice(0, 8);
fs.writeFileSync(OUTFILE, JSON.stringify(summary, null, 1));
console.log(JSON.stringify({ articles: summary.articles, links: summary.links, opened: summary.opened, withSteps: summary.withSteps, failures: summary.failures.length, errors: summary.errors.length }));
await send("Browser.close").catch(() => {});
await sleep(400);
proc.kill();
try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* releasing */ }
