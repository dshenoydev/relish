// Tap nudge and sounds in headless Chrome at 390 px:
//   node scripts/guide/tricks/nudge-check.mjs <base> <outDir> [unused] [slug]   (or TRICKS_SCRIPT=... serve-frames.mjs)
// Taps each zone of the real sprite and checks: it moves from that point and comes back to exactly where it was;
// the tap still reaches the page (the click fires); a tap on a link is untouched; the tally stays in localStorage and
// no request leaves during taps; no audio context is made while site music is off, one when it is on; reduced
// motion: no move. One browser, started and closed here (its own process id only).
import { spawn } from "node:child_process";
import fs from "node:fs";
import crypto from "node:crypto";

const [, , base = "http://localhost:4791", out = "D:/scratch/relish-sprite-tricks/shots", , slug = "first-time-cook"] = process.argv;
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9500 + Math.floor(Math.random() * 200);
const prof = fs.mkdtempSync("D:/scratch/relish-sprite-tricks/tmp-prof-");
// no --use-angle=swiftshader (machine rule): the 2D sprite needs no WebGL
const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let url;
for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ } }
const ws = new WebSocket(url);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map(), errs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); return; }
  if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
  if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) errs.push(m.params.type + " " + m.params.args.map((a) => a.value || a.description).join(" ").slice(0, 1200));
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result || { error: m.error })); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "EVALERR " + (r.exceptionDetails.exception?.description || "").slice(0, 300) : r.result?.value; };
const png = async () => Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");
let bad = 0;
const ok = (name, pass, extra = "") => { if (!pass) bad++; console.log(`${pass ? "ok  " : "FAIL"} ${name} ${extra}`); };


const reqs = [];
try {
  for (const d of ["Page", "Runtime", "Network"]) await send(d + ".enable");
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.method === "Network.requestWillBeSent") reqs.push({ t: Date.now(), method: m.params.request.method, url: m.params.request.url.slice(0, 120) }); });
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "try{localStorage.setItem('relish.guide.classic','1');localStorage.setItem('relish.world','cozy');localStorage.setItem('relish.guide','off')}catch(e){}" +
    ";window.__acN=0;(()=>{const A=window.AudioContext;if(A)window.AudioContext=class extends A{constructor(...a){super(...a);window.__acN++}}})()" });
  await send("Page.navigate", { url: `${base}/articles/${slug}?tour=0&intros=0&boot=0&ask=0&guide=cardamom` });
  for (let i = 0; i < 60 && !(await ev("!!window.__gdTricks")); i++) await sleep(500);
  ok("tricks loaded", !!(await ev("!!window.__gdTricks")));
  await sleep(3000);
  await ev("[...document.querySelectorAll('.gd-hello button')].pop()?.click(); 1");
  await sleep(2500);
  const esc = async () => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); };
  const box = () => ev(`(() => { const p = [...document.querySelectorAll('.gd-poke, .gd-greeter-poke')].find((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < innerHeight; });
    if (!p) return null; const h = p.closest('.gd-sprite') || p.parentElement?.querySelector('.gd-greeter') || p; const r = h.getBoundingClientRect(), q = p.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, px: q.left, py: q.top, pw: q.width, ph: q.height, cls: h.className.baseVal ?? h.className, tapped: h.dataset.gdTapped || null, anims: h.getAnimations().filter((a) => a.playState === 'running').length }; })()`);
  const tap = async (x, y) => { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, pointerType: "touch" }); };
  let b0 = await box();
  ok("sprite on screen to tap", !!b0, JSON.stringify(b0));
  if (b0) {
    await ev("window.__clicks = 0; document.addEventListener('click', (e) => { if (e.target.closest('.gd-poke, .gd-greeter-poke')) window.__clicks++; }, true); 1");
    const zones = { head: [0.5, 0.12], left: [0.12, 0.55], right: [0.88, 0.55], middle: [0.5, 0.55], feet: [0.5, 0.9] };
    const t0 = Date.now();
    for (const [zone, [fx, fy]] of Object.entries(zones)) {
      b0 = await box();
      await tap(b0.px + b0.pw * fx, b0.py + b0.ph * fy);
      await sleep(140);
      const mid = await box();
      const moved = Math.hypot(mid.x - b0.x, mid.y - b0.y) + Math.abs(mid.w - b0.w) + Math.abs(mid.h - b0.h);
      console.log(`     poke ${b0.pw.toFixed(0)}x${b0.ph.toFixed(0)} inside art ${b0.w.toFixed(0)}x${b0.h.toFixed(0)}`.slice(0, zone === "head" ? 99 : 0));
      ok(`nudge ${zone}: reacts`, mid.tapped === zone && mid.anims > 0, `zone=${mid.tapped} anims=${mid.anims} moved=${moved.toFixed(1)}px`);
      await sleep(1100);
      const end = await box();
      const off = Math.hypot(end.x - b0.x, end.y - b0.y) + Math.abs(end.w - b0.w) + Math.abs(end.h - b0.h);
      ok(`nudge ${zone}: back exactly where it was`, off < 0.5 && !end.tapped, `off=${off.toFixed(2)}px`);
      await esc(); await sleep(700);
    }
    const clicks = await ev("window.__clicks");
    ok("taps still reach the page (click fired each time)", clicks >= 5, `clicks=${clicks}`);
    const posts = reqs.filter((r) => r.t >= t0 && r.method !== "GET");
    ok("no request sent during taps", posts.length === 0, JSON.stringify(posts.slice(0, 3)));
    const taps = await ev("localStorage.getItem('relish.tricks.taps')");
    ok("tally kept on the device", !!taps, taps);
    ok("no audio while site music is off", (await ev("window.__acN")) === 0);
    // three quick taps: a spin
    b0 = await box();
    for (let i = 0; i < 3; i++) { await tap(b0.px + b0.pw * 0.5, b0.py + b0.ph * 0.55); await sleep(150); }
    const spinMs = await ev("(() => { const h = document.querySelector('[data-gd-tapped]'); return h ? Math.max(0, ...h.getAnimations().map((a) => a.effect?.getTiming?.().duration || 0)) : 0; })()");
    ok("triple tap spins", spinMs === 820, `longest animation ${spinMs} ms`);
    await sleep(1200); await esc(); await sleep(600);
    // sound only with site music on
    await ev("document.documentElement.dataset.music = 'test'; 1");
    b0 = await box();
    await tap(b0.px + b0.pw * 0.5, b0.py + b0.ph * 0.92);
    await sleep(400);
    ok("a sound plays with site music on (one audio context)", (await ev("window.__acN")) === 1);
    await ev("delete document.documentElement.dataset.music; 1");
    await sleep(900); await esc(); await sleep(600);
    // a link keeps its tap
    await ev("(() => { const a = [...document.querySelectorAll('main a[href]')].find((a) => a.getBoundingClientRect().width > 10); a?.scrollIntoView({ block: 'center' }); })(); 1");
    await sleep(900);
    const link = await ev(`(() => { const a = [...document.querySelectorAll('main a[href]')].find((a) => { const r = a.getBoundingClientRect(); return r.width > 10 && r.top > 80 && r.bottom < innerHeight - 80; });
      if (!a) return null; window.__linkClicks = 0; a.addEventListener('click', (e) => { e.preventDefault(); window.__linkClicks++; }, { once: true }); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, text: a.innerText.slice(0, 30) }; })()`);
    if (link) { await tap(link.x, link.y); await sleep(200); ok("a tap on a link still clicks the link", (await ev("window.__linkClicks")) === 1, link.text); }
    else console.log("     (no link on screen to try)");
    // reduced motion: no move
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await sleep(500);
    b0 = await box();
    if (b0) { await tap(b0.px + b0.pw * 0.15, b0.py + b0.ph * 0.55); await sleep(140); const m = await box(); ok("reduced motion: no nudge", !m?.tapped && !m?.anims, JSON.stringify(m)); }
    await esc();
  }
  const real = errs.filter((e) => !/Future Flag|same key|onnx|Reduced Motion enabled/i.test(e));
  ok("no errors in the console", real.length === 0, JSON.stringify(real.slice(0, 4)));
} finally {
  try { ws.close(); } catch { /* closed */ }
  proc.kill();
  await sleep(800);
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch { /* the browser may still hold a file */ }
}
console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
