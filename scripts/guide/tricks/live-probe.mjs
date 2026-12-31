// Probe a deployed page as a fresh visitor: what play() answers and why.
//   node scripts/guide/tricks/live-probe.mjs <base> <outDir> [unused] [slug]   (PRESET=<js> to seed localStorage)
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
  // this machine's Windows has animations off, so headless Chrome reports prefers-reduced-motion: reduce unless told
  if (process.env.MOTION !== "os") await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  const preset = process.env.PRESET || "";
  if (preset) await send("Page.addScriptToEvaluateOnNewDocument", { source: preset });
  await send("Page.navigate", { url: `${base}/articles/${slug}` });
  for (let i = 0; i < 60 && !(await ev("!!window.__gdTricks")); i++) await sleep(500);
  console.log("tricks api:", await ev("!!window.__gdTricks"));
  await sleep(4000);
  const state = () => ev(`({ ls: Object.fromEntries(Object.keys(localStorage).filter((k) => /guide|world|calm|trick|sprite/i.test(k)).map((k) => [k, localStorage.getItem(k).slice(0, 40)])),
    webgl: !!document.createElement('canvas').getContext('webgl2'), canvases: [...document.querySelectorAll('canvas')].map((c) => c.className).join(','),
    sprite: [...document.querySelectorAll('.gd-sprite, .gd-greeter, .fin-sprite, .gd-poke')].map((e) => e.className.baseVal ?? e.className).join(' | '),
    busy: [...document.querySelectorAll(".gd-stage, .gd-hello, .gd-look, .gd-vc, .rl-ask, [aria-modal='true'], dialog[open], .gd-offer")].filter((e) => e.getBoundingClientRect().height > 1).map((e) => e.className).join(' | '),
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, calm: document.documentElement.dataset.calm || null })`);
  console.log("state:", JSON.stringify(await state()));
  for (const y of [0, 760, 1520]) {
    await ev(`scrollTo(0, ${y}); 1`); await sleep(900);
    const r = await ev(`window.__gdTricks.play('binoculars').then((r) => JSON.stringify(r), (e) => 'threw ' + e)`);
    console.log("play at", y, "->", r);
    await sleep(6000);
  }
  console.log("seen:", JSON.stringify(await ev("window.__gdTricks.seen()")));
  console.log("errors:", JSON.stringify(errs.slice(0, 6)));
} finally {
  try { ws.close(); } catch { /* closed */ }
  try { proc.kill(); } catch { /* gone */ }
  await sleep(800);
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* locked */ }
}
