// Look at article pages at 390 px: page height, what scrolls, how many paragraphs are visible, screenshots.
//   node scripts/guide/tricks/look.mjs <base> <outDir> <slug,slug>   (one browser, closed here)
import { spawn } from "node:child_process";
import fs from "node:fs";

const [, , base, out, slugs = "first-time-cook"] = process.argv;
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9700 + Math.floor(Math.random() * 200);
const prof = fs.mkdtempSync("D:/scratch/relish-sprite-tricks/tmp-prof-");
const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let url;
for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* */ } }
const ws = new WebSocket(url);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result || { error: m.error })); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "EVALERR " + (r.exceptionDetails.exception?.description || "").slice(0, 300) : r.result?.value; };
try {
  for (const d of ["Page", "Runtime"]) await send(d + ".enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "try{localStorage.setItem('relish.guide.classic','1');localStorage.setItem('relish.world','cozy');localStorage.setItem('relish.guide','off')}catch(e){}" });
  for (const slug of slugs.split(",")) {
    await send("Page.navigate", { url: `${base}/articles/${slug}?tour=0&intros=0&boot=0&ask=0` });
    await sleep(6000);
    const info = await ev(`(() => {
      const se = document.scrollingElement, vis = (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
      const scrollers = [...document.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 50; }).map((e) => e.tagName + '.' + e.className + ' ' + e.scrollHeight);
      const ps = [...document.querySelectorAll('main p')];
      return { H: se.scrollHeight, inner: innerHeight, scrollers: scrollers.slice(0, 5), p: ps.length, pVisible: ps.filter(vis).length, readMode: document.querySelector('[aria-pressed=true]')?.innerText, mainText: document.querySelector('main')?.innerText.length };
    })()`);
    console.log(slug, JSON.stringify(info));
    for (const y of [0, 600, 1500, 3000]) {
      await ev(`scrollTo(0, ${y}); 1`); await sleep(900);
      fs.writeFileSync(`${out}/${slug}-${y}.png`, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
      console.log("  at", y, JSON.stringify(await ev(`({ y: scrollY, pVis: [...document.querySelectorAll('main p')].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; }).length })`)));
    }
  }
} finally {
  await Promise.race([send("Browser.close"), sleep(3000)]); await sleep(500);
  try { proc.kill(); } catch { /* */ }
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* */ }
}
process.exit(0);
