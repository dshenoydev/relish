// Checks for the 3D sprite (relish-sprite-3d on the solo stage) in headless Chrome at 390 px. Starts the dev server in
// this process and one browser (its own process id only), and closes both:
//   python -P <global>/heavy.py node scripts/guide/sprite3d/check.mjs [body] [outDir]
// Checks: off by default (no body, no hook); on with ?sprite3d=1 (body loads, no errors, no sideways scroll); every
// clip drawn (frames saved); the tap hook answers; reduced motion keeps 2D; frame time at 4x CPU slowdown; GLB sizes.
import { createServer } from "vite";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [, , bodyName = "chilli", outDir = "D:/scratch/relish-sprite-3d-fold/shots"] = process.argv;
const root = process.cwd();
const CLIPS = ["idle", "flyin", "land", "hop", "slide", "kick", "jump", "turn", "poof"];
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 4830 + Math.floor(Math.random() * 40);
const server = await createServer({ root, server: { port, strictPort: true, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const base = `http://127.0.0.1:${port}/scripts/guide/sprite3d/harness.html`;
const prof = fs.mkdtempSync("D:/scratch/relish-sprite-3d-fold/tmp-prof-");   // outside the repo: nothing to commit
const cport = 9700 + Math.floor(Math.random() * 200);
// no --use-angle=swiftshader (machine rule): software WebGL is whatever headless Chrome picks by itself
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${cport}`, `--user-data-dir=${prof}`, "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let bad = 0;
const results = [];
const ok = (name, pass, extra = "") => { if (!pass) bad++; results.push({ name, pass, extra }); console.log(`${pass ? "ok  " : "FAIL"} ${name} ${extra}`); };

let ws, id = 0, errs = [];
const pend = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result || { error: m.error })); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "EVALERR " + (r.exceptionDetails.exception?.description || "").slice(0, 300) : r.result?.value; };
const shot = async (file, clip) => { const r = await send("Page.captureScreenshot", { format: "png", ...(clip ? { clip: { ...clip, scale: 1 } } : {}) }); fs.writeFileSync(path.join(outDir, file), Buffer.from(r.data, "base64")); return file; };

async function connect() {
  let url;
  for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${cport}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ } }
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); return; }
    if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
    if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) errs.push(m.params.type + " " + m.params.args.map((a) => a.value || a.description).join(" ").slice(0, 300));
  });
  for (const d of ["Page", "Runtime"]) await send(d + ".enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
}
async function open(query, { reduce = false } = {}) {
  errs = [];
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }] });
  await send("Page.navigate", { url: `${base}${query}` });
  await sleep(1500);                               // callers then await window.__ready (the load) through Runtime.evaluate
}

let code = 1;
try {
  await connect();
  // 1. off by default: no hook, no body
  await open(`?body=${bodyName}`);
  const offReady = await ev("window.__ready.then(v => v)");
  ok("off by default: startSprite3d resolves null without ?sprite3d=1", offReady === false, `got ${offReady}`);
  ok("off by default: no tap hook", (await ev("typeof window.__gdNudge3d")) === "undefined");

  // 2. on: the body loads and draws
  await open(`?sprite3d=1&body=${bodyName}`);
  const onReady = await ev("window.__ready.then(v => v)");
  ok("on with ?sprite3d=1: body loads", onReady === true, `got ${onReady}`);
  await sleep(1500);
  const info = await ev(`(() => { const c = document.querySelectorAll('canvas'); const s = window.__b; return JSON.stringify({ canvases: c.length, box: s ? s.box() : null, docW: document.documentElement.scrollWidth, innerW: innerWidth, clip: s ? s.clip : null }); })()`);
  const inf = JSON.parse(info);
  ok("body canvas is in the document", inf.canvases >= 2, `canvases=${inf.canvases}`);
  ok("no sideways scroll at 390 px", inf.docW <= 390, `scrollWidth=${inf.docW}`);
  ok("idle clip is idle", inf.clip === "idle", `clip=${inf.clip}`);
  const b = inf.box;
  // a band round the body's box wide enough for raised arms, hops and the spin (the page is 390 px wide)
  const region = b ? { x: 0, y: Math.max(0, b.y - 40), width: 390, height: b.h + 120 } : null;
  await shot("sprite3d-idle-390.png");
  // 3. every clip draws (frame per clip, body region)
  const clipFiles = [];
  for (const c of CLIPS) {
    await ev(`window.__b.play(${JSON.stringify(c)}); 1`);
    await sleep(150);
    for (let f = 0; f < 3; f++) { clipFiles.push(await shot(`sprite3d-${c}-${f}.png`, region)); await sleep(180); }
    const now = await ev("window.__b.clip");
    ok(`clip ${c} plays`, now === c || (c === "poof" && now === "poof") || now === c, `now=${now}`);
  }
  await ev("window.__b.play('idle'); 1");
  // 4. the tap hook
  const hook = await ev(`(() => { const a = window.__gdNudge3d({ fx: 0.5, fy: 0.1, zone: 'head', strength: 1, spin: false }); const b2 = window.__gdNudge3d({ fx: 0.5, fy: 0.5, zone: 'mid', strength: 1, spin: true }); return JSON.stringify([a, b2]); })()`);
  ok("tap hook takes head and spin taps", hook === "[true,true]", hook);
  await sleep(1000);
  const hookErr = errs.filter((e) => !/WebGL|GPU|gpu/i.test(e));
  ok("no script errors during clips and taps", hookErr.length === 0, hookErr.length ? hookErr.slice(0, 3).join(" | ") : "");
  // 5. frame time at 4x CPU, while the body is busy (hop loop)
  await send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const timing = await ev(`new Promise((res) => {
    const b = window.__b; const tick = [], rafs = [], gl = []; let last = 0, on = true;
    const t0 = b.tick; b.tick = (dt) => { const a = performance.now(); t0.call(b, dt); tick.push(performance.now() - a); };
    const R = b.stage.renderer, r0 = R.render; R.render = function (...args) { const a = performance.now(); const out = r0.apply(this, args); gl.push(performance.now() - a); return out; };
    const loop = setInterval(() => { b.play('hop'); }, 700);
    const f = (t) => { if (last) rafs.push(t - last); last = t; if (on) requestAnimationFrame(f); };
    requestAnimationFrame(f);
    setTimeout(() => { on = false; clearInterval(loop); b.tick = t0; R.render = r0; b.play('idle');
      const st = (a) => { a = a.slice().sort((x, y) => x - y); return { med: a[Math.floor(a.length / 2)] || 0, p95: a[Math.floor(a.length * 0.95)] || 0, n: a.length }; };
      res(JSON.stringify({ tick: st(tick), gl: st(gl), frame: st(rafs) })); }, 3500);
  })`);
  await send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const tm = JSON.parse(timing);
  ok("frame time at 4x CPU (body tick, ms)", tm.tick.p95 < 33, `median ${tm.tick.med.toFixed(1)} p95 ${tm.tick.p95.toFixed(1)} n=${tm.tick.n}`);
  ok("frame time at 4x CPU (GL render, ms; software GL here, so only a ceiling)", tm.gl.p95 < 33, `median ${tm.gl.med.toFixed(1)} p95 ${tm.gl.p95.toFixed(1)} n=${tm.gl.n}`);
  ok("frame interval at 4x CPU (rAF, ms)", tm.frame.p95 < 100, `median ${tm.frame.med.toFixed(1)} p95 ${tm.frame.p95.toFixed(1)} n=${tm.frame.n}`);
  // 6. reduced motion keeps the 2D sprite
  await open(`?sprite3d=1&body=${bodyName}`, { reduce: true });
  const still = await ev("window.__ready.then(v => v)");
  ok("reduced motion: stays 2D (null)", still === false, `got ${still}`);
  // 7. sizes of the shipped models
  const dir = path.join(root, "public/guide/sprite3d");
  const sizes = fs.readdirSync(dir).filter((f) => f.endsWith(".glb")).map((f) => fs.statSync(path.join(dir, f)).size);
  const maxKB = Math.max(...sizes) / 1024;
  ok("16 models shipped, largest under 300 KB", sizes.length === 16 && maxKB < 300, `count=${sizes.length} max=${maxKB.toFixed(0)} KB total=${(sizes.reduce((a, c) => a + c, 0) / 1048576).toFixed(2)} MB`);
  fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify({ bad, results, timing: tm, clipFiles }, null, 1));
  code = bad ? 1 : 0;
} catch (e) {
  console.log("FAIL harness", e.stack || e);
  code = 1;
} finally {
  try { ws?.close(); } catch { /* closed */ }
  chrome.kill();                                   // the process this script started, and only it
  await sleep(500);
  await server.close();
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch { /* locked: leave it */ }
}
console.log(bad ? `${bad} check(s) FAILED` : "all checks ok");
process.exit(code);
