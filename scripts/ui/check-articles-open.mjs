#!/usr/bin/env node
// Release check: can a NEW visitor open article pages? Each page is loaded in a fresh Chrome profile (no saved
// world, no saved situation, no first-visit answer) at 390 and 1280 px. FAILS when the page shows the error
// screen ("This page didn't open") or throws an uncaught exception while loading. A page gate cannot catch
// this on its own: the error screen is short, so it passes the wall-of-text floor.
//
//   node scripts/ui/check-articles-open.mjs --base https://v2.relish-nutrient-atlas.pages.dev
//   node scripts/ui/check-articles-open.mjs --base http://localhost:4173 first-time-cook forgot-to-soak
//
// Default slugs are three articles of different kinds (start, rescue, mind). Exit 0 = all open, 1 = at least one
// page did not open, 2 = could not run (no Chrome). Uses headless Chrome over the DevTools protocol (no npm deps).
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const base = opt("--base", "https://v2.relish-nutrient-atlas.pages.dev").replace(/\/$/, "");
const wait = Number(opt("--wait", "6000"));
const chrome = opt("--chrome", ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p)));
const slugs = args.length ? args : ["first-time-cook", "forgot-to-soak", "myth-honey-cough-children"];
const WIDTHS = [390, 1280];
const BAD_TEXT = "This page didn't open";

if (!chrome) { console.error("no Chrome found; pass --chrome <path>"); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One fresh browser per (slug, width): a clean profile, so nothing the visitor saved can hide the bug.
async function openOnce(url, width) {
  const port = 9800 + Math.floor(Math.random() * 400);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "relish-open-"));
  const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
  let ws;
  try {
    let wsUrl;
    for (let i = 0; i < 60 && !wsUrl; i++) {
      await sleep(500);
      try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); wsUrl = list.find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
    }
    if (!wsUrl) throw new Error("chrome did not start");
    ws = new WebSocket(wsUrl);
    await new Promise((r, j) => { ws.addEventListener("open", r); ws.addEventListener("error", () => j(new Error("ws error"))); });
    let id = 0; const pending = new Map(); const exceptions = [];
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
      if (m.method === "Runtime.exceptionThrown") exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || "exception");
      // console errors and failed module loads: a chunk that will not load shows up here, not as an exception
      if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") exceptions.push("console.error: " + (m.params.args || []).map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200));
      if (m.method === "Log.entryAdded" && m.params.entry.level === "error" && !/favicon\.ico/.test(m.params.entry.url || "")) exceptions.push("log: " + m.params.entry.text.slice(0, 200) + (m.params.entry.url ? " @" + m.params.entry.url : ""));
    });
    const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Emulation.setDeviceMetricsOverride", { width, height: width < 700 ? 844 : 800, deviceScaleFactor: 1, mobile: width < 700 });
    if (width < 700) await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
    await send("Page.navigate", { url });
    await sleep(wait);
    const r = await send("Runtime.evaluate", { expression: `JSON.stringify({ text: (document.body && document.body.innerText || "").slice(0, 4000), h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim().slice(0, 80)) })`, returnByValue: true });
    const got = JSON.parse(r.result.value);
    const failText = got.text.includes(BAD_TEXT) || got.h1.some((h) => h.includes(BAD_TEXT));
    const problems = [];
    if (failText) problems.push(`error screen "${BAD_TEXT}"`);
    if (got.h1.some((h) => /Article not found/.test(h))) problems.push(`"Article not found" for a slug the release lists`);
    for (const x of exceptions) problems.push(`uncaught: ${x.split("\n")[0].slice(0, 160)}`);
    return { ok: problems.length === 0, problems, h1: got.h1 };
  } finally {
    try { ws && ws.close(); } catch {}
    proc.kill();
    await sleep(300);
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
}

let failed = 0;
for (const slug of slugs) {
  for (const width of WIDTHS) {
    const url = `${base}/articles/${slug}`;
    let res;
    // a Chrome that does not start under load is retried once; a second failure means the check could not run
    try { res = await openOnce(url, width); } catch { await sleep(2000); try { res = await openOnce(url, width); } catch (e) { console.log(`ERROR ${slug} ${width}px: ${e.message}`); process.exit(2); } }
    if (!res.ok) failed++;
    console.log(`${res.ok ? "ok  " : "FAIL"} ${width}px  ${slug}  h1="${res.h1[0] || ""}"${res.ok ? "" : "  -> " + res.problems.join("; ")}`);
  }
}
console.log(failed ? `FAIL: ${failed} page load(s) did not open for a new visitor` : `PASS: ${slugs.length} articles open at ${WIDTHS.join(" and ")} px in clean profiles`);
process.exit(failed ? 1 : 0);
