// Recipe names in articles open the recipe in place.
// node scripts/ui/regress/recipes.mjs BASE WIDTH OUTDIR [slug]   (run through global/heavy.py: one browser at a time)
// Checks: the article has recipe buttons; one opens a sheet on the same page (URL unchanged); the sheet shows the
// picture, the steps and the "Not kitchen-tested" line; Escape closes it and focus returns to the button.
// Uses no --use-angle flag (see global CLAUDE.md, 26 Dec: swiftshader costs ~10 cores per open page).
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [, , BASE = "http://localhost:4173", W = "390", OUT = "D:/scratch/relish-asks-b/shots-recipes", slug = "jollof-and-greens"] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const port = 9600 + Math.floor(Math.random() * 300);
const profile = fs.mkdtempSync("D:/scratch/relish-asks-b/prof-");
const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) {
  await sleep(400);
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* not up yet */ }
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pend = new Map();
const errs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result || m)); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "EVALERR " + r.exceptionDetails.exception?.description : r.result?.value; };
const shot = async (name) => fs.writeFileSync(path.join(OUT, name), Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
for (const d of ["Page", "Runtime"]) await send(d + ".enable");
const w = +W;
await send("Emulation.setDeviceMetricsOverride", { width: w, height: w < 700 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 700 });

const result = { width: w, slug };
try {
  await send("Page.navigate", { url: `${BASE}/articles/${slug}?tour=0&intros=0&boot=0` });
  await sleep(4000);
  // test only: open the folds that hold recipe links (not every fold: opening all of them overflows the phone page on its own)
  await ev("document.querySelectorAll('button.rc-term').forEach(b=>{let d=b.closest('details');while(d){d.open=true;d=d.parentElement?.closest('details')}})");
  await sleep(600);
  result.buttons = await ev("document.querySelectorAll('button.rc-term').length");
  result.visibleButtons = await ev("[...document.querySelectorAll('button.rc-term')].filter(b=>b.getBoundingClientRect().width>0).length");
  result.firstLabel = await ev("([...document.querySelectorAll('button.rc-term')].find(b=>b.getBoundingClientRect().width>0))?.textContent || null");
  if (result.buttons > 0) {
    await ev("([...document.querySelectorAll('button.rc-term')].find(b=>b.getBoundingClientRect().width>0)).scrollIntoView({block:'center'})");
    await sleep(400);
    result.urlBefore = await ev("location.href");
    await ev("([...document.querySelectorAll('button.rc-term')].find(b=>b.getBoundingClientRect().width>0)).click()");
    await sleep(2500);
    result.sheet = await ev("!!document.querySelector('.rc-sheet')");
    result.steps = await ev("document.querySelectorAll('.rc-steps li').length");
    result.ingredients = await ev("document.querySelectorAll('.rc-ing li').length");
    result.img = await ev("document.querySelector('.rc-fig img')?.getAttribute('src') || null");
    result.imgLoaded = await ev("(()=>{const i=document.querySelector('.rc-fig img');return i?i.complete&&i.naturalWidth>0:null})()");
    result.notTested = await ev("!!document.querySelector('.rc-status')");
    result.overflow = await ev("document.documentElement.scrollWidth - innerWidth");
    await shot(`sheet-${w}.png`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await sleep(600);
    result.closedByEscape = await ev("!document.querySelector('.rc-sheet')");
    result.urlAfter = await ev("location.href");
    result.focusReturned = await ev("document.activeElement?.classList?.contains('rc-term') || false");
  }
  await shot(`article-${w}.png`);
} catch (e) {
  result.error = String(e);
}
result.errors = errs.slice(0, 5);
console.log(JSON.stringify(result, null, 1));
await send("Browser.close").catch(() => {});
await sleep(400);
proc.kill();
try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* browser still releasing */ }
