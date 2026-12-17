// the plate builder's pantry: open, switch cuisine and diet, search, add, split one of our dishes, come back later
//   node pantry.mjs BASE WIDTH WORLD out.png
import { open, sleep } from "./cdp.mjs";
const [, , B, W, world, out] = process.argv; const c = await open({ w: +W, h: 900 }); const q = "?tour=0&intros=0&boot=0";
await c.go(B + "/glossary" + q, 2000); await c.ev(`localStorage.setItem('relish.world','${world}')`);
await c.go(B + "/plate/build" + q, 4500);
const click = (sel, t) => c.ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.innerText.trim().startsWith(${JSON.stringify(t)}));b?.click();return !!b})()`);
const state = () => c.ev("document.querySelector('.pn-count')?.innerText+' | '+[...document.querySelectorAll('.pn-food')].slice(0,5).map(x=>x.getAttribute('aria-label')).join(' ; ')");
console.log("open", await c.ev("(()=>{const b=document.querySelector('.bp-paste[aria-expanded]');b?.click();return !!b})()")); await sleep(5000); console.log(" ", await state());
await c.ev("document.querySelector('.pn').scrollIntoView({block:'start'})"); await sleep(500); await c.shot(out);
for (const t of ["West African", "American", "Rare"]) { console.log(t, await click(".pn-shelves button", t)); await sleep(500); console.log(" ", await state()); }
await click(".pn-diet button", "Vegan"); await sleep(500); console.log("vegan", await state());
await click(".pn-diet button", "Everything");
await c.ev("(()=>{const i=document.querySelector('.pn-q');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'jollof');i.dispatchEvent(new Event('input',{bubbles:true}))})()"); await sleep(1200); console.log("search", await state());
await c.ev("document.querySelector('.pn-food').click()"); await sleep(1500);
const rows = () => c.ev("[...document.querySelectorAll('.bp-row')].map(r=>r.innerText.replace(/\\s+/g,' ')).join(' || ')");
console.log("plate", await rows());
console.log("overflow", await c.ev("document.documentElement.scrollWidth-innerWidth"), "small targets", await c.ev("[...document.querySelectorAll('.pn button,.pn input,.pn summary')].filter(b=>b.getBoundingClientRect().height<44).length"));
await c.ev("document.querySelector('.pn-about summary').click()"); await sleep(300); await c.ev("document.querySelector('.pn-about').scrollIntoView({block:'start'})"); await sleep(400); await c.shot(out.replace(".png", "-about.png"));
await c.go(B + "/plate/build" + q, 5500); console.log("return", await rows(), "| errors", c.errs.length, c.errs.slice(0, 3)); await c.close();
