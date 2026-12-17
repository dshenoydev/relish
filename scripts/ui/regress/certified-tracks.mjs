// landing and the four track pages: nothing overflows, no errors, a term card opens at its word and nests without
// moving the page, the quiz answers. node scripts/ui/regress/certified-tracks.mjs BASE WIDTH WORLD OUTPREFIX
import { open, sleep } from "./cdp.mjs";
const [, , B, W, world, out] = process.argv; const c = await open({ w: +W, h: 844 }); const q = "?tour=0&intros=0&boot=0&preview=1"; let bad = 0;
const check = async (name, cond) => { if (!cond) { bad++; console.log("FAIL", name); } };
await c.go(B + "/glossary" + q, 1500); await c.ev(`localStorage.setItem('relish.world','${world}')`);
await c.go(B + "/certified" + q, 4000);
await check("four panels", (await c.ev("document.querySelectorAll('.tk-panel').length")) === 4);
await check("landing overflow", !(await c.ev("document.documentElement.scrollWidth>innerWidth")));
await c.shot(out + "-land.png");
for (const id of ["dietitian", "nutritionist", "foodservice", "coach"]) {
  await c.go(B + "/certified/track/" + id + q, 3500);
  await check(id + " people and quiz", await c.ev("document.querySelectorAll('.tk-person').length>0 && document.querySelectorAll('.tk-quiz li').length===2 && document.querySelectorAll('.tk-routes a').length>0"));
  await check(id + " overflow", !(await c.ev("document.documentElement.scrollWidth>innerWidth")));
  if (id === "dietitian" || id === "foodservice") await c.shot(out + "-" + id + ".png");
}
await c.go(B + "/certified/track/dietitian" + q, 3500);
await c.ev("(()=>{const t=[...document.querySelectorAll('.wd-term')].find(b=>/licence|graduate|DTR|RD/i.test(b.innerText))||document.querySelector('.wd-term');t.scrollIntoView({block:'center'});window.__t=t})()"); await sleep(500);
const y0 = await c.ev("scrollY"); await c.ev("__t.click()"); await sleep(400);
const near = await c.ev("(()=>{const a=__t.getBoundingClientRect(),b=document.querySelector('.wd-card').getBoundingClientRect();const gap=Math.min(Math.abs(b.top-a.bottom),Math.abs(a.top-b.bottom));return {gap,in:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight+1}})()");
await check("card at the word " + JSON.stringify(near), near.gap <= 12 && near.in);
await check("page did not move", (await c.ev("scrollY")) === y0);
const nested = await c.ev("(()=>{const t=document.querySelector('.wd-card .wd-term');if(!t)return 0;t.click();return 1})()"); await sleep(400);
if (nested) await check("nested card keeps the first", (await c.ev("document.querySelectorAll('.wd-card').length")) === 2);
await c.shot(out + "-card.png");
await c.ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))"); await sleep(300);
await check("escape closes one", (await c.ev("document.querySelectorAll('.wd-card').length")) === nested);
await c.ev("document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); await sleep(300);
await check("tap away closes all", (await c.ev("document.querySelectorAll('.wd-card').length")) === 0);
await c.ev("document.querySelector('.tk-quiz button').click()"); await sleep(300);
await check("quiz answers", await c.ev("document.querySelector('.tk-answer').innerText.length>10"));
await check("errors " + String(c.errs[0] || "").slice(0, 200), c.errs.length === 0);
console.log(`certified tracks ${W} ${world}: nested=${nested}, ${bad} failed`); await c.close(); process.exit(bad ? 1 : 0);
