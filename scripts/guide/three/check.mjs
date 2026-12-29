// Behaviour checks for the 3D guide in headless Chrome:
//   node scripts/guide/three/check.mjs [base] [shotsDir]
// 1 the sentence's text is identical before, during and after a letter trick, and nothing in <main> is edited
// 2 a scroll in the middle of a trick restores the letter at once
// 3 the walk shows the live model; 4 reduced motion and a quiet page draw no flight and no letter play
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const [, , base = "http://localhost:4731", shots = "D:/scratch/relish-sprite/shots/check"] = process.argv;
fs.mkdirSync(shots, { recursive: true });
const URL_ = `${base}/articles/first-time-cook?guide=cardamom`;
let bad = 0;
const ok = (name, pass, extra = "") => { if (!pass) bad++; console.log(`${pass ? "ok  " : "FAIL"} ${name} ${extra}`); };
const until = async (c, expr, ms = 30000) => { for (let i = 0; i < ms / 100; i++) { if (await c.ev(expr)) return true; await sleep(100); } return false; };

async function page({ w = 390, h = 780, reduced = false, url = URL_ } = {}) {
  const c = await open({ w, h });
  await c.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__gdAnyGL = true" });
  if (reduced) await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await c.go(url, 1000);
  return c;
}

for (const w of [390, 1280]) {
  const c = await page({ w, h: w < 700 ? 780 : 800 });
  ok(`${w}: greeting opens`, await until(c, "!!document.querySelector('.gd-hello')"));
  await sleep(1900);
  await c.shot(`${shots}/greet-${w}.png`);
  await c.ev(`(()=>{const m=document.querySelector('main');window.__t=m.querySelector('h1').textContent;window.__n=m.textContent;window.__muts=0;new MutationObserver((r)=>{window.__muts+=r.length}).observe(m,{subtree:true,childList:true,characterData:true})})()`);
  for (const kind of ["tug", "peek", "balance"]) {
    await c.ev(`window.__gdPlay("${kind}")`);
    const hidden = await until(c, "CSS.highlights.has('gd-gone')", 5000);
    await sleep(kind === "balance" ? 500 : 1500);
    await c.shot(`${shots}/${kind}-${w}.png`);
    const during = await c.ev("document.querySelector('main h1').textContent===window.__t && document.querySelector('main').textContent===window.__n");
    ok(`${w}: ${kind}: letter lifted, text identical during`, hidden && during);
    await until(c, "!document.querySelector('.gd-stage')", 20000);
    ok(`${w}: ${kind}: restored after`, await c.ev("!CSS.highlights.has('gd-gone') && document.querySelector('main').textContent===window.__n"));
    await sleep(500);
  }
  ok(`${w}: nothing edited inside main`, (await c.ev("window.__muts")) === 0, `(${await c.ev("window.__muts")} mutations)`);
  await c.ev(`window.__gdPlay("tug")`);
  await until(c, "CSS.highlights.has('gd-gone')", 5000);
  await c.ev("window.scrollBy(0, 60)"); await sleep(200);
  ok(`${w}: a scroll restores the letter at once`, await c.ev("!CSS.highlights.has('gd-gone') && !document.querySelector('.gd-stage')"));
  ok(`${w}: no sideways scroll`, await c.ev("document.documentElement.scrollWidth <= document.documentElement.clientWidth"));
  await c.ev("window.scrollTo(0,0)"); await sleep(600);
  await c.ev("[...document.querySelectorAll('.gd-hello button')][0].click()");
  ok(`${w}: walk shows the live model`, await until(c, "!!document.querySelector('.gd-sprite .gd-canvas')", 10000));
  await sleep(3000); await c.shot(`${shots}/walk1-${w}.png`);
  await c.ev("document.querySelector('.gd-bar .gd-next').click()"); await sleep(2500);
  await c.ev("document.querySelector('.gd-bar .gd-next').click()"); await sleep(2500);
  await c.shot(`${shots}/walk3-${w}.png`);
  const errs = c.errs.filter((e) => !/same key|favicon/.test(e));
  ok(`${w}: no errors`, !errs.length, errs.slice(0, 3).join(" | "));
  await c.close();
}
for (const [name, opts] of [["reduced motion", { reduced: true }], ["quiet page", { url: `${base}/articles/after-the-diet?guide=cardamom` }]]) {
  const c = await page(opts);
  await sleep(7000);
  await c.shot(`${shots}/${name.replace(" ", "-")}.png`);
  ok(`${name}: no flight, no canvas, no letter play`, await c.ev("!!document.querySelector('main h1') && !/not found/i.test(document.querySelector('main h1').textContent) && !document.querySelector('.gd-greeter, .gd-canvas, .gd-stage') && !CSS.highlights.has('gd-gone')"));
  await c.close();
}
console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
