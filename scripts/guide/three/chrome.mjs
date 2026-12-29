// Headless Chrome over the DevTools protocol (as scripts/ui/regress/cdp.mjs, with the profile on D: and the graphics
// card used when there is one). Every browser opened here is closed here; nothing else is touched.
import { spawn } from "node:child_process";
import fs from "node:fs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function open({ w = 390, h = 844, mobile = w < 700, gl = "swiftshader-webgl", dpr = 1 } = {}) {
  const port = 9800 + Math.floor(Math.random() * 190);
  fs.mkdirSync("D:/scratch/relish-sprite/tmp", { recursive: true });
  const dir = fs.mkdtempSync("D:/scratch/relish-sprite/tmp/prof-");
  const proc = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
    ["--headless=new", `--use-angle=${gl}`, "--enable-unsafe-swiftshader", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
  let url;
  for (let i = 0; i < 60 && !url; i++) { await sleep(400); try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ } }
  const ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pend = new Map(), errs = [], on = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); return; }
    on.get(m.method)?.(m.params);
    if (m.method === "Runtime.exceptionThrown") errs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 500));
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errs.push("ERR " + m.params.args.map((a) => a.value || a.description).join(" ").slice(0, 500));
    if (m.method === "Network.responseReceived" && m.params.response.status >= 400) errs.push("HTTP " + m.params.response.status + " " + m.params.response.url);
  });
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, (m) => res(m.result || { error: m.error })); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (x) => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "EVALERR " + r.exceptionDetails.exception?.description : r.result?.value; };
  const size = (width, height = 844) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile });
  for (const d of ["Page", "Runtime", "Network"]) await send(d + ".enable");
  await size(w, h);
  // this server has animations switched off, which Chrome reports as "reduce motion": say what a phone would
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  return {
    send, ev, errs, size, on,
    go: async (u, ms = 2500) => { await send("Page.navigate", { url: u }); await sleep(ms); },
    shot: async (file) => fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64")),
    close: async () => { await Promise.race([send("Browser.close"), sleep(3000)]); await sleep(500); proc.kill(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* still locked */ } },
  };
}
