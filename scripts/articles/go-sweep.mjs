#!/usr/bin/env node
// Opens every step of every article's plan in headless Chrome (302 articles, 906 steps) and checks that the step's
// tool really opens: the sheet shows, the tool has something in it, nothing runs off the side, no page error.
// Prints a table of steps done, by type. Skips articles already in the --resume file, so a stopped run continues.
//   node scripts/articles/go-sweep.mjs --base http://localhost:4317 --width 390 --resume D:/scratch/sweep.jsonl
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const base = opt("--base", "http://localhost:4317");
const width = Number(opt("--width", "390"));
const resume = opt("--resume", path.join(os.tmpdir(), `relish-go-sweep-${width}.jsonl`));
const only = opt("--only", "");
const { steps } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/go/data/steps.json"), "utf8"));
const done = new Map(fs.existsSync(resume) ? fs.readFileSync(resume, "utf8").split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l); return [r.slug, r]; }) : []);
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));

const port = 9960 + Math.floor(Math.random() * 30);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "relish-sweep-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) { await sleep(400); try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* not up yet */ } }
if (!wsUrl) { console.error("chrome did not start"); proc.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map(); let errors = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(String(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text).slice(0, 200));
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: width < 700 });
await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{localStorage.setItem("relish.world","real");localStorage.setItem("relish.tour.v1",JSON.stringify({off:true}));localStorage.setItem("relish.xmas.hide","1");localStorage.setItem("relish.start",JSON.stringify({seen:"test"}))}catch(e){}` });
const js = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;

const CHECK = `(async()=>{const out=[];const btns=[...document.querySelectorAll(".arc-step")];if(btns.length!==3)return {err:"steps as buttons: "+btns.length};
for(let i=0;i<3;i++){document.querySelectorAll(".arc-step")[i].click();
 let d=null;for(let k=0;k<40&&!d;k++){await new Promise(r=>setTimeout(r,60));d=document.querySelector("dialog.go-sheet[open]")}
 if(!d){out.push({i,err:"sheet did not open"});continue}
 await new Promise(r=>setTimeout(r,450));
 const b=d.querySelector(".go-body"),tool=b.children[3];
 const bad=[...b.querySelectorAll("*")].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest(".go-flick,.go-week-body")}).slice(0,2).map(e=>String(e.className||e.tagName));
 const title=d.querySelector(".go-title")?.textContent||"";
 out.push({i,chip:d.querySelector(".go-count .go-chip")?.textContent.trim(),same:title===btns[i].querySelector(".arc-step-t").textContent,tool:tool?tool.className:"",h:tool?Math.round(tool.getBoundingClientRect().height):0,wide:b.scrollWidth>b.clientWidth+1,bad,
  recipe:!!b.querySelector(".go-recipe"),alg:!b.querySelector(".go-recipe")||!!b.querySelector(".go-recipe [data-allergens]"),cal:!!b.querySelector(".go-remind, .go-cond, .go-fold")});
 d.close();await new Promise(r=>setTimeout(r,120))}
return {out}})()`;

const slugs = Object.keys(steps).filter((s) => !done.has(s) && (!only || s === only));
let n = 0;
for (const slug of slugs) {
  errors = [];
  await send("Page.navigate", { url: `${base}/articles/${slug}` });
  let ok = false;
  for (let k = 0; k < 40 && !ok; k++) { await sleep(250); ok = await js(`document.querySelectorAll(".arc-step").length===3`).catch(() => false); }
  const res = ok ? await js(CHECK) : { err: "plan steps never became buttons" };
  const row = { slug, types: steps[slug].map((s) => s.t), ...res, errors };
  fs.appendFileSync(resume, JSON.stringify(row) + "\n");
  done.set(slug, row);
  if (++n % 25 === 0) console.error(`${n}/${slugs.length}`);
}
ws.close(); proc.kill();

// ---- table ----
const table = {}, fails = [];
for (const r of done.values()) {
  if (!steps[r.slug]) continue;
  r.types.forEach((t, i) => {
    const o = r.out?.find((x) => x.i === i);
    const good = !!o && !o.err && o.same && o.h > 20 && !o.wide && !o.bad.length && o.alg && !r.errors.length;
    table[t] ||= { steps: 0, opened: 0, "with recipe": 0, "with calendar": 0 };
    table[t].steps++; if (good) table[t].opened++; if (o?.recipe) table[t]["with recipe"]++; if (o?.cal) table[t]["with calendar"]++;
    if (!good) fails.push(`${r.slug}:${i} ${t} ${JSON.stringify(o || r.err)} ${r.errors.join(" | ")}`);
  });
}
console.table(table);
const tot = Object.values(table).reduce((a, x) => [a[0] + x.steps, a[1] + x.opened], [0, 0]);
console.log(`${tot[1]} of ${tot[0]} steps opened their tool cleanly at ${width} px; ${fails.length} failed`);
if (fails.length) console.log(fails.slice(0, 40).join("\n"));
process.exit(fails.length ? 1 : 0);
