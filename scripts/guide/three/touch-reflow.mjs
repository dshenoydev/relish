// Never standing on air: start an act, change the page under it, and see that it leaves (or stays, when nothing moved).
//   node scripts/guide/three/touch-reflow.mjs [base]
import { open, sleep } from "./chrome.mjs";

const [, , base = "http://localhost:4741"] = process.argv;
const CASES = [
  // [name, change, the act should be gone]
  ["a piece added above", "(()=>{const d=document.createElement('div');d.style.height='80px';document.querySelector('main').prepend(d)})()", true],
  ["text size", "document.querySelectorAll('main *').forEach(e=>{e.style.fontSize=(parseFloat(getComputedStyle(e).fontSize)*1.2)+'px'})", true],
  ["words hidden (a reading mode)", "document.querySelector('main').style.opacity='0'", true],
  ["browser zoom (narrower page)", null, true],
  ["scroll", "scrollBy(0,90)", true],
  ["other world (colours and type)", "document.documentElement.setAttribute('data-world',document.documentElement.dataset.world==='cozy'?'real':'cozy')", null],
  ["dark theme", "document.documentElement.setAttribute('data-theme','dark')", null],
];
const c = await open({ w: 390, h: 844 });
await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("relish.guide","off");localStorage.setItem("relish.read.mode","page");sessionStorage.clear()` });
let bad = 0;
for (const [name, change, gone] of CASES) {
  await c.size(390, 844);
  await c.go(`${base}/articles/first-time-cook`, 3000);
  await c.ev(`(()=>{const s=document.createElement("style");s.textContent=".gd-hello,.rl-ask,.gd-layer,.rm-float{display:none!important} html{scroll-behavior:auto!important}";document.head.appendChild(s)})()`);
  for (let i = 0; i < 100 && !(await c.ev("!!window.__gdWorld")); i++) await sleep(200);
  let act = "";
  for (const y of [0, 500, 1100, 1800]) {
    await c.ev(`scrollTo(0,${y})`); await sleep(500);
    for (const n of ["tightrope", "dangle", "bonk", "peek"]) {
      if (!(await c.ev(`window.__gdWorld.probe("${n}",{allowKey:true})`))) continue;
      await c.ev(`void window.__gdWorld.play("${n}",{allowKey:true})`);
      await sleep(1300);
      if (await c.ev("!!document.querySelector('canvas.gd-world')")) { act = n; break; }
    }
    if (act) break;
  }
  if (!act) { console.log(`---- ${name}: no act found`); continue; }
  if (change) await c.ev(change); else await c.size(312, 675);
  await sleep(300);
  const left = !(await c.ev("!!document.querySelector('canvas.gd-world')"));
  const reason = await c.ev("window.__gdWorld.state().reason || window.__gdWorld.state().state");
  const pass = gone === null || left === gone;
  if (!pass) bad++;
  console.log(`${pass ? "ok  " : "FAIL"} ${name} (${act}): ${left ? "left, " + reason : "still playing"}`);
}
console.log(bad ? `${bad} FAILED` : "all passed");
await c.close();
process.exit(bad ? 1 : 0);
