// Turns every page of the book trial by button and checks words, overflow, the article ending and the return question.
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const base = process.argv[2] || "http://localhost:4173", out = process.argv[3] || "C:/Temp/relish/bk"; fs.mkdirSync(out, { recursive: true });
const port = 9400 + Math.floor(Math.random() * 180), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "rl-bk-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ } }
const ws = new WebSocket(url); await new Promise((r) => ws.addEventListener("open", r));
let id = 0, bad = 0; const pend = new Map(), errors = [];
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); } else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200)); });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
const shot = async (n) => fs.writeFileSync(path.join(out, n + ".png"), Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
const want = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) bad++; };
await send("Page.enable"); await send("Runtime.enable");
for (const [W, H] of [[390, 844], [1280, 800]]) for (const l of ["book", "pages"]) {
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
  await send("Page.navigate", { url: `${base}/articles/journey-of-dal-chawal?layout=${l}&world=${W < 700 ? "cozy" : "real"}&boot=0&tour=0&intros=0` }); await sleep(2800);
  await ev(`document.querySelector('.bk').scrollIntoView({block:'center'});1`); await sleep(200); await shot(`t-${W}-${l}-first`);
  const n = await ev(`document.querySelectorAll('.bk-page').length`); const seen = new Set(); let tall = 0;
  for (let k = 0; k < n; k++) {
    const p = await ev(`(()=>{const b=document.querySelector('.bk-box').getBoundingClientRect(),p=[...document.querySelectorAll('.bk-page')].find(x=>{const r=x.getBoundingClientRect();return Math.abs(r.x-b.x)<4&&Math.abs(r.y-b.y)<4});return p&&{t:p.innerText.slice(0,60),tall:p.scrollHeight>p.clientHeight+2}})()`);
    if (p) { seen.add(p.t); tall += p.tall; } if (k === 3) await shot(`t-${W}-${l}-4`);
    await ev(`[...document.querySelectorAll('.bk-btn')].pop().click();1`); await sleep(650);
  }
  want(`${W} ${l}: ${seen.size} of ${n} pages reached by button`, seen.size === n); console.log(`     pages that need their own scroll: ${tall}`);
  want(`${W} ${l}: no sideways overflow of the page`, await ev(`document.documentElement.scrollWidth<=innerWidth`));
}
await ev(`[...document.querySelectorAll('.vb-btn')].pop().click();1`); await sleep(400); await ev(`document.querySelector('.vb-jar').open=true;[...document.querySelectorAll('.vb-jar .vb-here')][0].click();1`); await sleep(900);
await ev(`document.querySelector('.vb').scrollIntoView({block:'center'});1`); await shot("t-reheat"); want("a saved article gives one question back", await ev(`document.querySelectorAll('.vb-jar .ar2-quiz li').length===1`));
console.log("exceptions", errors); proc.kill(); process.exit(bad || errors.length ? 1 : 0);
