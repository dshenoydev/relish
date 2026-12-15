// Drives the four cooking verbs, the article ending and (if present) the book view in headless Chrome.
//   node scripts/verbs-check.mjs [base] [outDir]     stills per width and look; exits 1 on any failed step
import { spawn } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const base = process.argv[2] || "http://localhost:4173", out = process.argv[3] || "C:/Temp/relish/verbs";
fs.mkdirSync(out, { recursive: true });
const slug = fs.existsSync("src/articles/content/dal-rice.json") ? "dal-rice" : fs.readdirSync("src/articles/content").map((f) => f.slice(0, -5)).find((s) => { const a = JSON.parse(fs.readFileSync(`src/articles/content/${s}.json`, "utf8")); return (a.related || []).length > 1 && (a.skim || []).length > 2 && !a.sensitive; });
const port = 9600 + Math.floor(Math.random() * 180);
const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "rl-vb-"))}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let url; for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ } }
const ws = new WebSocket(url); await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(), errors = []; let bad = 0;
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); } else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200)); });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
const shot = async (n) => fs.writeFileSync(path.join(out, n + ".png"), Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
const click = async (text, scope = "main") => { const p = await ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(scope)}+' button,'+${JSON.stringify(scope)}+' summary,'+${JSON.stringify(scope)}+' a')].find(x=>{const r=x.getBoundingClientRect();return r.width&&x.innerText.trim().startsWith(${JSON.stringify(text)})});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); if (!p) { console.log("FAIL no", text); bad++; return; } for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: p[0], y: p[1], button: "left", clickCount: 1 }); await sleep(450); };
const want = async (name, x) => { const v = await ev(x); console.log(v ? "ok  " : "FAIL", name); if (!v) bad++; };
await send("Page.enable"); await send("Runtime.enable");
for (const [W, H] of [[390, 844], [1280, 800]]) for (const world of ["cozy", "real"]) {
  const t = `${W}-${world}`, L = world === "cozy" ? ["Salt", "Salt this", "Season", "Season this", "Mix", "Batch", "Your jar"] : ["Highlight", "Highlight", "Add a note", "Add note", "Compare", "Save", "Your notebook"];
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
  await send("Page.navigate", { url: base + "/articles/" + slug }); await sleep(1200);
  await ev(`localStorage.clear();sessionStorage.clear();localStorage.setItem('relish-world','${world}');localStorage.setItem('relish.world','${world}');1`);
  await send("Page.navigate", { url: `${base}/articles/${slug}?world=${world}&boot=0&intros=0&tour=0` }); await sleep(2600);
  await want(t + " look", `document.documentElement.dataset.world==='${world}'`);
  await click(L[0], ".vb-bar"); await shot(t + "-1-salt");
  await ev(`document.querySelector('.ar2-sec').open=true;1`); await sleep(300);
  await click(L[1], ".ar2-secs"); await shot(t + "-2-salted"); await want(t + " highlighted", `!!document.querySelector('.vb-salted mark')`);
  await click(L[2], ".vb-bar"); await click(L[3], ".ar2-secs"); await send("Input.insertText", { text: "Try this on Tuesday with the dal." }); await click("Save", ".vb-edit"); await shot(t + "-3-noted"); await want(t + " note kept", `document.querySelector('.vb-mynote')?.innerText.includes('Tuesday')`);
  await click(L[4], ".vb-bar"); await sleep(700); await ev(`document.querySelector('.vb').scrollIntoView();1`); await shot(t + "-4-mix"); await want(t + " two reads side by side", `document.querySelectorAll('.vb-two ul').length===2`);
  await click(L[5], ".vb-bar"); await click(L[6], ".vb"); await ev(`document.querySelector('.vb').scrollIntoView();1`); await sleep(200); await shot(t + "-5-jar");
  await want(t + " jar has salt, note, batch", `(()=>{const s=JSON.parse(localStorage.getItem('relish.verbs'));const m=Object.values(Object.values(s.marks)[0]||{});return m.some(x=>x.salt)&&m.some(x=>x.note)&&s.batch.length===1})()`);
  await ev(`document.querySelector('.ar2-fin').scrollIntoView({block:'center'});1`); await sleep(200); await shot(t + "-6-end");
  await want(t + " no sideways overflow", `document.documentElement.scrollWidth<=innerWidth`);
}
console.log("article:", slug, "| exceptions:", errors.length, errors.slice(0, 3)); proc.kill(); process.exit(bad || errors.length ? 1 : 0);
