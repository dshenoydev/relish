// Plays a real visitor journey in headless Chrome and records it (CDP screencast -> jpg frames + ffmpeg list).
//   node scripts/alive/record.mjs --base http://localhost:4173 --out C:/Temp/relish/rec --width 390 --height 844 --set journey
//   ffmpeg -f concat -safe 0 -i <out>/frames.txt -vf "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" out.mp4
// Also writes named stills (<out>/<name>.png). Fresh profile each run, so first-visit behaviour is what plays.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const base = opt("--base", "http://localhost:4173"), out = opt("--out", "C:/Temp/relish/rec");
const W = +opt("--width", "390"), H = +opt("--height", "844"), set = opt("--set", "journey"), video = !a.includes("--novideo"), reduce = a.includes("--reduce");
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const port = 9800 + Math.floor(Math.random() * 180), prof = fs.mkdtempSync(path.join(os.tmpdir(), "relish-rec-"));
const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--hide-scrollbars", "--force-prefers-" + (reduce ? "reduced-motion" : "no-reduced-motion"), `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let url; for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {} }
const ws = new WebSocket(url); await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(), frames = [], errors = [];
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, (m) => (m.error ? rej(new Error(method + " " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); return; }
  if (m.method === "Page.screencastFrame") {
    const f = `f${String(frames.length).padStart(5, "0")}.jpg`;
    fs.writeFileSync(path.join(out, f), Buffer.from(m.params.data, "base64")); frames.push([f, m.params.metadata.timestamp]);
    send("Page.screencastFrameAck", { sessionId: m.params.sessionId }).catch(() => {});
  }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 300) || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push("console: " + m.params.args.map((x) => x.value || x.description || "").join(" ").slice(0, 300));
});
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }] });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(expression.slice(0, 80) + " " + r.exceptionDetails.exception?.description); return r.result.value; };
const shot = async (n) => { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(out, n + ".png"), Buffer.from(r.data, "base64")); };
const go = async (p) => { await send("Page.navigate", { url: base + p }); };
const press = async (text, scope = "document") => {   // click a visible button or link by its words, at its real position
  const p = await ev(`(()=>{const T=${JSON.stringify(text)};const e=[...${scope}.querySelectorAll('button,a,summary')].find(x=>{const r=x.getBoundingClientRect();return r.width&&x.innerText.trim().includes(T)});if(!e)return null;const r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){e.scrollIntoView({block:'center'})}const q=e.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`);
  if (!p) throw new Error("no button: " + text);
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: p[0], y: p[1], button: "left", clickCount: 1 });
};
const type = async (s) => { for (const c of s) { await send("Input.insertText", { text: c }); await sleep(55); } };
const scroll = (y) => ev(`window.scrollTo({top:${y},behavior:'smooth'})`);
const to = (sel) => ev(`document.querySelector(${JSON.stringify(sel)})?.scrollIntoView({block:'center',behavior:'smooth'})`);
const S = { go, press, type, scroll, to, shot, sleep, ev };

const SETS = {
  journey: async () => {
    await go("/"); await sleep(350); await shot("01-loader"); await sleep(2600); await shot("02-welcome");
    await press("Keep it professional"); await sleep(380); await shot("03-switch-real"); await sleep(1300); await shot("04-welcome-real");
    await press("Make it cutesy"); await sleep(380); await shot("05-switch-cozy"); await sleep(1300);
    await press("Show me around"); for (let i = 1; i <= 5; i++) { await sleep(2300); await shot(`06-tour-${i}`); await press("Next"); }
    await sleep(1700); await shot("07-tour-last"); await press("Look around"); await sleep(1200);
    await sleep(4200); await shot("08-typing"); await to("#finder input"); await ev("document.querySelector('#finder input').focus()"); await type("I can't sleep"); await sleep(1600); await shot("09-found");
    await ev("(()=>{const i=document.querySelector('#finder input');i.blur()})()"); await to("#start-here"); await sleep(5200); await shot("10-thumbs");
    await go("/nutrients#vitamins"); await sleep(1600); await shot("11-vit-a"); await sleep(3000); await shot("12-vit-short"); await sleep(4300); await shot("13-vit-fed"); await sleep(3000);
    await go("/plate/build"); await sleep(3500); await shot("14-build"); await sleep(5200);
    await go("/demo/chat"); await sleep(1200); await to(".cd-phone"); await sleep(26500); await shot("15-chat");
  },
};
const run = SETS[set] || (await import("file:///" + path.resolve(set).replace(/\\/g, "/"))).default;
if (video) await send("Page.startScreencast", { format: "jpeg", quality: 82, everyNthFrame: 1 });
try { await run(S); } catch (e) { errors.push("SCRIPT " + e.message); await shot("99-failed"); }
if (video) await send("Page.stopScreencast");
let txt = ""; frames.forEach(([f, t], i) => { const d = i + 1 < frames.length ? Math.min(3, Math.max(0.001, frames[i + 1][1] - t)) : 0.5; txt += `file '${f}'\nduration ${d.toFixed(4)}\n`; });
fs.writeFileSync(path.join(out, "frames.txt"), txt);
console.log(JSON.stringify({ frames: frames.length, seconds: frames.length ? Math.round(frames.at(-1)[1] - frames[0][1]) : 0, errors: [...new Set(errors)] }, null, 1));
ws.close(); proc.kill(); process.exit(errors.some((e) => e.startsWith("SCRIPT")) ? 1 : 0);
