// Frame strips and checks for the sprite tricks in headless Chrome at 390 px:
//   node scripts/guide/tricks/frames.mjs <base> <outDir> [names,comma,separated] [slug]
// For each trick: plays it on an article (scrolling until it finds a place), saves a frame every ~220 ms, then checks
//   1 the page's text (main innerText) is identical before and after, no highlight and no copies are left behind
//   2 the screenshot of the page after the trick is pixel-identical to the one before (sprite back home)
//   3 frame timing of a second, unrecorded run at 4x CPU slowdown (median and 95th percentile frame time)
// Then a reduced-motion pass: nothing starts. One browser, started and closed here (its own process id only).
import { spawn } from "node:child_process";
import fs from "node:fs";
import { samePixels, diffPixels } from "./png-pixels.mjs";

const [, , base = "http://localhost:4791", out = "D:/scratch/relish-sprite-tricks/shots", only = "", slug = "first-time-cook"] = process.argv;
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

try {
  for (const d of ["Page", "Runtime"]) await send(d + ".enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  // the article's drifting motif particles (pure CSS) hold still in the test, so before and after can be compared
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.ar-p{animation-play-state:paused!important}';document.head.appendChild(s)})" });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "try{localStorage.setItem('relish.guide.classic','1');localStorage.setItem('relish.world','cozy');localStorage.setItem('relish.guide','off')}catch(e){}" });
  await send("Page.navigate", { url: `${base}/articles/${slug}?tricks=lab&tour=0&intros=0&boot=0&ask=0&guide=cardamom` });
  for (let i = 0; i < 60 && !(await ev("!!window.__gdTricks")); i++) await sleep(500);
  ok("tricks loaded", !!(await ev("!!window.__gdTricks")));
  await sleep(1500);
  await ev("[...document.querySelectorAll('.gd-hello button')].pop()?.click(); 1");
  await ev("document.querySelector('.gd-tricks-lab').style.display='none'; 1");    // out of the frames
  await sleep(4500);
  // first-visit sheets and asks make the planner say "busy": close each the way a reader would
  const BUSY = ".gd-stage, .gd-hello, .gd-look, .gd-vc, .rl-ask, [aria-modal='true'], dialog[open]";
  const seenBusy = `[...document.querySelectorAll(${JSON.stringify(BUSY)})].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true })); })`;
  for (let i = 0; i < 4; i++) {
    const list = await ev(`${seenBusy}.map((e) => e.tagName + '.' + [...e.classList].join('.') + ' ' + (e.getAttribute('aria-label') || '') + ' | ' + [...e.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean).slice(0, 6).join(' / '))`);
    if (!list?.length) break;
    console.log("     busy:", JSON.stringify(list));
    await ev(`${seenBusy}.forEach((e) => { const b = [...e.querySelectorAll('button')].find((b) => /close|not now|later|skip|no thanks|done|dismiss|got it|maybe|×|✕/i.test(b.innerText + ' ' + (b.getAttribute('aria-label') || ''))); b?.click(); }); 1`);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await sleep(1200);
  }
  const names = only ? only.split(",").map((n) => (n === "swim" ? n : "trick-" + n.replace(/^trick-/, ""))) : await ev("window.__gdTricks.names");
  const H = await ev("document.documentElement.scrollHeight");
  const results = [];
  // control: the same page with NO trick, two screenshots 8 s apart, to show what the page changes on its own
  for (const y of [0, 380, 760]) {
    await ev(`scrollTo(0, ${y}); 1`); await sleep(700);
    await ev("document.getAnimations().forEach((a) => a.pause()); 1");
    const c0 = await png(); await sleep(8000); const c1 = await png();
    let n = 0, at = [];
    if (!samePixels(c0, c1)) {
      const { pixels } = await import("./png-pixels.mjs");
      const A = pixels(c0), B = pixels(c1);
      for (let i = 0; i < A.data.length; i += A.bpp) if (A.data[i] !== B.data[i] || A.data[i + 1] !== B.data[i + 1] || A.data[i + 2] !== B.data[i + 2]) { n++; if (at.length < 4) { const p = i / A.bpp; at.push(`${p % A.w},${Math.floor(p / A.w)}`); } }
    }
    console.log(`     control at y ${y}, no trick, 8 s apart: ${n ? `${n} pixels differ (${at.join(" ")})` : "identical"}`);
  }
  for (const name of names) {
    const short = name.replace(/^trick-/, "");
    let res = null, frames = [], busyTries = 0, whyCount = 0;
    for (let y = 0; y < Math.min((await ev("document.documentElement.scrollHeight")) - 844, 9000) && !res?.ok; y += 380) {
      await ev(`scrollTo(0, ${y}); 1`);
      await sleep(700);
      if (Math.abs((await ev("scrollY")) - y) > 2) { console.log("     page would not stay at", y, "it is at", await ev("scrollY")); }
      // the page's own ambient animations (drifting motifs) hold still while we compare before and after
      await ev("document.getAnimations().forEach((a) => a.pause()); 1");
      const before = await ev("document.querySelector('main').innerText");
      const SPRITE = "[...document.querySelectorAll('.gd-greeter, .gd-sprite')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.bottom > 0 && r.top < innerHeight).map((r) => ({ x: Math.floor(r.left) - 2, y: Math.floor(r.top) - 2, w: Math.ceil(r.width) + 4, h: Math.ceil(r.height) + 4 }))";
      const skip0 = await ev(SPRITE);
      const shot0 = await png();
      await ev("window.__scrolls = []; window.__sl ||= addEventListener('scroll', (e) => window.__scrolls.push([Math.round(performance.now()), scrollY, e.target === document ? 'doc' : (e.target.tagName + '.' + e.target.className).slice(0, 60)]), { capture: true, passive: true }); 1");
      await ev(`window.__r = null; window.__gdTricks.play(${JSON.stringify(name)}).then((r) => { window.__r = r; }); 1`);
      frames = [];
      const t0 = Date.now();
      while (Date.now() - t0 < 17000) {
        const r = await ev("window.__r");
        if (r) { res = r; break; }
        frames.push(await png());
        await sleep(160);
      }
      if (res?.reason === "busy" && busyTries++ < 6) {
        // what is in the way (a gd-stage counts even when hidden, as the planner counts it)
        console.log("     busy at", y, JSON.stringify(await ev(`[...document.querySelectorAll(${JSON.stringify(BUSY)})].map((e) => e.tagName + '.' + [...e.classList].join('.') + (e.dataset.trick ? ' trick=' + e.dataset.trick : '') + ' vis=' + (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : '?'))`)));
        await sleep(4000); y -= 380; continue;
      }
      if (res?.reason === "scroll") console.log("     scroll events during the act:", JSON.stringify(await ev("window.__scrolls.slice(0, 6)")), "at y", y);
      if (!res?.ok && (y >= 1100 && y <= 2700) && whyCount++ < 2) console.log("     why at", y, JSON.stringify(await ev(`window.__gdTricks.why(${JSON.stringify(name)})`)));
      if (!res?.ok) { if (res?.reason !== "no candidate") break; continue; }
      await sleep(900);    // the real sprite's landing settles
      await ev("document.getAnimations().forEach((a) => { if (a.playState === 'running') a.pause(); }); 1");
      const after = await ev("document.querySelector('main').innerText");
      const left = await ev("({ copies: document.querySelectorAll('.gd-tricks').length, hl: CSS.highlights?.has('gd-trick') || false, canvas: document.querySelectorAll('canvas.gd-world').length })");
      const shot1 = await png();
      // compare decoded pixels, not PNG bytes: the encoder can write the same picture two ways
      // exact compare first; Chrome itself can move anti-aliased edges by one shade (of 255) depending on how it last
      // redrew a tile (the no-trick control and a forced redraw both show it), so a difference of at most 1 shade on at
      // most 50 pixels is reported separately as raster noise. Anything more fails. Text and positions are checked above.
      // the real sprite's own box is left out (it blinks and changes face by itself); its place is checked: same box
      const skip1 = await ev(SPRITE);
      const spriteHome = JSON.stringify(skip0) === JSON.stringify(skip1);
      ok(`${short}: real sprite back in its place`, spriteHome, spriteHome ? "" : JSON.stringify([skip0, skip1]));
      const d = samePixels(shot0, shot1) ? { n: 0, max: 0 } : diffPixels(shot0, shot1, [...skip0, ...skip1]);
      const same = d.n === 0 ? true : d.max <= 1 && d.n <= 50 ? "noise" : false;
      if (d.n) { fs.mkdirSync(`${out}/${short}`, { recursive: true }); console.log(`     ${short}: ${d.n} pixels differ, by at most ${d.max} shade(s) of 255`); }
      ok(`${short}: text unchanged`, before === after);
      ok(`${short}: nothing left behind`, !left.copies && !left.hl && !left.canvas, JSON.stringify(left));
      ok(`${short}: page pixel-identical after`, !!same, same === "noise" ? "(raster noise only: <=1 shade on <=50 px)" : "");
      fs.mkdirSync(`${out}/${short}`, { recursive: true });
      if (!same) {
        // where it differs, as a picture, for a person to look at
        fs.mkdirSync(`${out}/${short}`, { recursive: true });
      }
      fs.writeFileSync(`${out}/${short}/before.png`, shot0); fs.writeFileSync(`${out}/${short}/after.png`, shot1);
      frames.forEach((f, i) => fs.writeFileSync(`${out}/${short}/f${String(i).padStart(3, "0")}.png`, f));
      // timing: the same trick again, no screenshots, at 4x CPU slowdown (a mid phone)
      await send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await ev("window.__ft = []; window.__r2 = null; (function tick(t){ window.__ft.push(t); if (!window.__r2) requestAnimationFrame(tick); })(performance.now()); 1");
      await ev(`window.__gdTricks.play(${JSON.stringify(name)}).then((r) => { window.__r2 = r; }); 1`);
      for (let i = 0; i < 120 && !(await ev("window.__r2")); i++) await sleep(200);
      const t = await ev("(() => { const f = window.__ft, d = []; for (let i = 1; i < f.length; i++) d.push(f[i] - f[i-1]); d.sort((a,b)=>a-b); return { n: d.length, med: d[d.length>>1], p95: d[Math.floor(d.length*0.95)], ok: window.__r2 && window.__r2.ok }; })()");
      await send("Emulation.setCPUThrottlingRate", { rate: 1 });
      console.log(`     ${short}: ${frames.length} frames; timing at 4x CPU: median ${t.med?.toFixed(1)} ms, p95 ${t.p95?.toFixed(1)} ms over ${t.n} frames (second run ${t.ok ? "played" : "did not play"})`);
      results.push({ name: short, frames: frames.length, ...res, timing: t });
      await sleep(600);
    }
    if (!res?.ok) { bad++; console.log(`FAIL ${short}: did not play (${res?.reason || "no place found"})`); results.push({ name: short, ok: false, reason: res?.reason }); }
  }
  fs.writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 1));
  // reduced motion: nothing starts
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await sleep(300);
  const r = await ev(`window.__gdTricks.play(${JSON.stringify(names[0])})`);
  ok("reduced motion: refused", r && !r.ok && r.reason === "still", JSON.stringify(r));
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await ev("document.documentElement.dataset.calm = '2'; 1");
  const r2 = await ev(`window.__gdTricks.play(${JSON.stringify(names[0])})`);
  ok("calm level 2: refused", r2 && !r2.ok && r2.reason === "still", JSON.stringify(r2));
  console.log("console:", errs.length ? errs.filter((e) => !/Future Flag|same key/.test(e)).slice(0, 12) : "clean");
} finally {
  await Promise.race([send("Browser.close"), sleep(3000)]);
  await sleep(500);
  try { proc.kill(); } catch { /* gone */ }
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* locked */ }
}
console.log(bad ? `${bad} FAILED` : "all checks pass");
process.exit(bad ? 1 : 0);
