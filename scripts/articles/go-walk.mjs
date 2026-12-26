#!/usr/bin/env node
// Walks the "Let's go" tools in headless Chrome and photographs each stage, at one width per run.
//   npx vite preview --port 4317     (in another shell)
//   node scripts/articles/go-walk.mjs --base http://localhost:4317 --out ./shots --width 390
// Walks: the four example steps (choose, write a card, stock up on /articles/back-on-track; cook with calendar time
// on /articles/first-time-cook), then the finish. Fails (exit 1) on a page error, a missing element, sideways
// scroll inside the sheet, or a recipe match with no allergen line.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const base = opt("--base", "http://localhost:4317");
const out = opt("--out", path.join(os.tmpdir(), "relish-go-walk"));
const width = Number(opt("--width", "390"));
const height = Number(opt("--height", width < 700 ? "844" : "800"));
const world = opt("--world", "real");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
fs.mkdirSync(out, { recursive: true });

const port = 9800 + Math.floor(Math.random() * 150);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "relish-go-"));
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) { await sleep(400); try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* not up yet */ } }
if (!wsUrl) { console.error("chrome did not start"); proc.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map(), errors = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
await send("Emulation.setTouchEmulationEnabled", { enabled: width < 700 });
await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{localStorage.setItem("relish.world",${JSON.stringify(world)});localStorage.setItem("relish.tour.v1",JSON.stringify({off:true}));localStorage.setItem("relish.xmas.hide","1");localStorage.getItem("relish.start")||localStorage.setItem("relish.start",JSON.stringify({seen:"test"}))}catch(e){}` });

const fails = [];
const js = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
let n = 0;
const shot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); const f = path.join(out, `${String(++n).padStart(2, "0")}-${name}.${width}.png`); fs.writeFileSync(f, Buffer.from(s.data, "base64")); return f; };
const need = async (sel, what) => { const ok = await js(`!!document.querySelector(${JSON.stringify(sel)})`); if (!ok) fails.push(`missing: ${what} (${sel})`); return ok; };
const click = async (sel, nth = 0) => { const ok = await js(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${nth}];if(!e)return false;e.scrollIntoView({block:"center"});e.click();return true})()`); if (!ok) fails.push(`cannot click ${sel}[${nth}]`); await sleep(350); return ok; };
const type = async (sel, text) => { await js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return;e.scrollIntoView({block:"center"});const set=Object.getOwnPropertyDescriptor(e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,"value").set;set.call(e,${JSON.stringify(text)});e.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(250); };
const sheetFits = async (label) => { const r = await js(`(()=>{const b=document.querySelector(".go-body");if(!b)return null;const bad=[...b.querySelectorAll("*")].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest(".go-flick,.go-week-body")}).slice(0,3).map(e=>e.className||e.tagName);return {sw:b.scrollWidth,cw:b.clientWidth,bad}})()`); if (!r) fails.push(`${label}: sheet not open`); else if (r.sw > r.cw + 1 || r.bad.length) fails.push(`${label}: sideways overflow ${JSON.stringify(r)}`); };
const open = async (route) => { await send("Page.navigate", { url: base + route }); await sleep(2500); for (let i = 0; i < 20 && !(await js(`!!document.querySelector(".arc-step")`)); i++) await sleep(300); };
const scrollSheet = async (y) => { await js(`document.querySelector(".go-body")?.scrollTo(0, ${y})`); await sleep(150); };

// 1. the plan in the article
await open("/articles/back-on-track");
await need(".arc-step", "plan steps as buttons"); await need(".arc-go", "Let's go button");
await js(`document.querySelector(".arc-plan").scrollIntoView({block:"start"})`); await shot("plan-in-article");

// 2. choose
await click(".arc-step", 0); for (let i = 0; i < 15 && !(await js(`!!document.querySelector("dialog.go-sheet[open]")`)); i++) await sleep(300); await need("dialog.go-sheet[open]", "sheet opens"); await sheetFits("choose"); await shot("choose-open");
await click(".go-slot:nth-of-type(1) .go-card", 0); await click(".go-slot:nth-of-type(2) .go-card", 1); await click(".go-slot:nth-of-type(3) .go-card", 0);
await sleep(600); await need(".go-plate", "plate after picks");
await js(`document.querySelector(".go-plate")?.scrollIntoView({block:"start"})`); await shot("choose-plate");
if (await js(`!!document.querySelector(".go-recipe")`)) await need(".go-recipe [data-allergens]", "allergens on the plate's recipe");

// 3. write a card
await click(".go-foot .is-next"); await need(".go-sketch canvas", "sketch pad"); await sheetFits("card");
// draw a stroke with real pointer events
const box = await js(`(()=>{const r=document.querySelector(".go-sketch canvas").getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}})()`);
const pt = (fx, fy) => ({ x: box.x + box.w * fx, y: box.y + box.h * fy });
for (const [i, [fx, fy]] of [[0.2, 0.3], [0.35, 0.6], [0.5, 0.3], [0.65, 0.6], [0.8, 0.3]].entries()) {
  await send("Input.dispatchMouseEvent", { type: i === 0 ? "mousePressed" : "mouseMoved", ...pt(fx, fy), button: "left", buttons: 1, clickCount: 1 });
}
await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...pt(0.8, 0.3), button: "left", clickCount: 1 });
await shot("card-drawn");
await type(".go-cardtool textarea", "If I'm home late, then I make a yogurt bowl");
await click(".go-cardtool .rl-btn"); await sleep(700);
await need(".go-recipe", "recipe for the typed card"); await need(".go-recipe [data-allergens]", "allergens on the card's recipe"); await need(".go-why", "why it matched");
const drew = await js(`(()=>{try{const s=JSON.parse(localStorage.getItem("relish-go-v1"));return {n:s.notes.length,img:(s.notes[0].img||"").length,text:s.notes[0].text}}catch(e){return null}})()`);
if (!drew || !drew.n || drew.img < 500 || !/yogurt bowl/.test(drew.text)) fails.push(`card not saved with drawing and words: ${JSON.stringify(drew)}`);
await js(`document.querySelector(".go-recipe")?.scrollIntoView({block:"start"})`); await shot("card-recipe");
await type(".go-cardtool textarea", "If I'm home late, then I make pizza"); await click(".go-cardtool .rl-btn"); await sleep(500);
await need(".go-nomatch", "honest no-match for pizza"); await js(`document.querySelector(".go-nomatch")?.scrollIntoView({block:"center"})`); await shot("card-no-match");

// 4. stock up
await click(".go-foot .is-next"); await need(".go-items", "stock list"); await sheetFits("stock");
await click(".go-items input", 1); await click(".go-item", 0); await sleep(300); await need(".go-itemcard", "item card opens in place"); await shot("stock-ticked");
await need(".go-list", "list split by store"); await js(`document.querySelector(".go-list")?.scrollIntoView({block:"start"})`); await shot("stock-list");
await click(".go-stock > .go-fold > summary", 0); await need(".go-store", "store finder"); await js(`document.querySelector(".go-store")?.scrollIntoView({block:"start"})`); await shot("stock-store");
await click(".go-foot .is-next"); await sleep(400);

// 5. first-time cook, end to end
await open("/articles/first-time-cook");
await js(`document.querySelector(".arc-plan").scrollIntoView({block:"start"})`); await shot("cook-plan");
await click(".arc-go"); await need(".go-week", "week view"); await need(".go-blk", "blocks in the week"); await sheetFits("week"); await shot("week");
const blocks = await js(`document.querySelectorAll(".go-brow").length`);
if (blocks < 3) fails.push(`first-time-cook: expected shop + two cook blocks, got ${blocks}`);
const g = await js(`document.querySelector(".go-gcal")?.href || ""`);
if (!/^https:\/\/calendar\.google\.com\/calendar\/r\/eventedit\?action=TEMPLATE/.test(g)) fails.push(`google link wrong: ${g}`);
await js(`document.querySelector(".go-blocks")?.scrollIntoView({block:"start"})`); await shot("week-blocks");
// drag the first block one day right, a touch-sized drag
const b0 = await js(`(()=>{const e=document.querySelector(".go-blk:not(.is-ghost)");e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();const g=document.querySelector(".go-week-grid").getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,col:g.width/7,sel:document.querySelector(".go-brow select").value}})()`);
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: b0.x, y: b0.y, button: "left", buttons: 1, clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: b0.x + b0.col, y: b0.y, button: "left", buttons: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: b0.x + b0.col, y: b0.y, button: "left", clickCount: 1 });
await sleep(300);
const after = await js(`document.querySelector(".go-brow select").value`);
if (after === b0.sel) fails.push(`dragging a block did not change its day (${b0.sel} -> ${after})`);
await js(`document.querySelector(".go-week")?.scrollIntoView({block:"start"})`); await shot("week-dragged");
await click(".go-step", 0); await need(".go-cook", "cook tool"); await sheetFits("cook"); await shot("cook-step");
await scrollSheet(99999); await shot("cook-calendar");
await click(".go-foot .is-next"); await click(".go-foot .is-next"); await sheetFits("say"); await shot("say-step");
await click(".go-done"); await click(".go-foot .is-next"); await sleep(400);
if (await js(`!!document.querySelector("dialog.go-sheet[open]")`)) fails.push("Finish did not close the sheet");
await js(`document.querySelector(".arc-plan").scrollIntoView({block:"start"})`); await shot("finish-back-in-article");

// 6. talk with Diya: choice at the start, contact step at the end (preview shows a labelled placeholder)
if (await js(`!!document.querySelector(".go-talk.is-start input")`)) {
  await click(".go-talk.is-start input"); await js(`document.querySelector(".go-talk-end, .go-talk-mark")?.scrollIntoView({block:"center"})`); await sleep(900);
  await need(".go-talk-end", "contact step at the end"); await shot("talk-end");
}

if (errors.length) fails.push(...errors.map((e) => `page error: ${String(e).slice(0, 300)}`));
console.log(JSON.stringify({ width, shots: n, out, fails }, null, 1));
ws.close(); proc.kill();
process.exit(fails.length ? 1 : 0);
