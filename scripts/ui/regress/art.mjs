// every picture on the pages that show article art: loads, fits, and is the right kind
//   node art.mjs BASE WIDTH WORLD OUT_PREFIX
import { open, sleep } from "./cdp.mjs";
const [, , B, W, world, out] = process.argv; const c = await open({ w: +W, h: 900 }); const q = "?tour=0&intros=0&boot=0";
await c.go(B + "/glossary" + q, 2000); await c.ev(`localStorage.setItem('relish.world','${world}')`);
for (const [name, p] of [["home", "/"], ["longevity", "/longevity"], ["lean", "/lean"], ["library", "/articles"], ["for", "/for"], ["diya", "/diya"], ["article", "/articles/when-hunger-is-lying"], ["article2", "/articles/get-lean-without-losing-it"]]) {
  await c.go(B + p + q, 3500);
  await c.ev("(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0)})()"); await sleep(2600);
  const r = await c.ev("(()=>{const v=[...document.images].filter(i=>i.offsetParent&&i.getBoundingClientRect().width>60);return JSON.stringify({shown:v.length,broken:v.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),scene:v.filter(i=>i.src.includes('/scene/')).length,photo:v.filter(i=>i.src.includes('/real/')).length,overflow:document.documentElement.scrollWidth-innerWidth})})()");
  console.log(W, world, name, r); await c.shot(`${out}-${name}.png`);
}
console.log("errors", c.errs.length, c.errs.slice(0, 3)); await c.close();
