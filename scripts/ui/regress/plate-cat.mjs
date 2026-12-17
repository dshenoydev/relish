// opening a part of the plate: tap a section, drawer lists its foods, tabs, sources, add a food, close
// node scripts/ui/regress/plate-cat.mjs BASE WIDTH WORLD OUTPREFIX
import {open,sleep} from "./cdp.mjs";const [,,B,W,world,out]=process.argv;const c=await open({w:+W,h:900});const q="?tour=0&intros=0&boot=0&plate3d=1";
await c.go(B+"/glossary"+q,1500);
await c.ev(`localStorage.setItem('relish.world','${world}');localStorage.removeItem('relish.plate3d');localStorage.setItem('relish-plates-v1',${JSON.stringify(JSON.stringify({draft:{id:"a",name:"",serves:1,items:[{id:"1",k:"rice",q:1,unit:"cup",x:.68,y:.3}]},saved:[]}))})`);
await c.go(B+"/plate/build"+q,6000);
await c.ev("document.querySelector('.bp-plate').scrollIntoView({block:'start'})");await sleep(700);
// a real click on the canvas, left of centre = vegetables
await c.ev("(()=>{const e=document.querySelector('.bp-plate'),b=e.getBoundingClientRect();(document.querySelector('.bp-3d')||e).dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:b.left+b.width*.28,clientY:b.top+b.height*.45}))})()");
await sleep(1500);
const st=()=>c.ev("JSON.stringify({is3d:!!document.querySelector('.bp-plate.is-3d-ready'),h:document.querySelector('#bp-cat-h')?.innerText,foods:document.querySelectorAll('.bp-cat-foods li').length,claims:document.querySelectorAll('.bp-claim').length,onPlate:document.querySelectorAll('.bp-item').length,overflowX:document.documentElement.scrollWidth>innerWidth+1,clipped:[...document.querySelectorAll('.bp-cat-body, .bp-cat')].some(e=>e.scrollWidth>e.clientWidth+1)})");
console.log("tapped",await st());await c.shot(out+"-foods.png");
await c.ev("document.querySelector('.bp-cat-foods button')?.click()");await sleep(900);console.log("added",await st());
for(const t of ["order","time","know"]){await c.ev(`document.querySelector('#bp-tab-${t}').click()`);await sleep(400);await c.ev("document.querySelectorAll('.bp-cat-body details').forEach(d=>d.open=true)");await sleep(300);console.log(t,await st());if(t==="order")await c.shot(out+"-order.png");}
for(const g of ["Fruits","Dairy","Drinks","Oils and fats","Grains and starches","Protein foods"]){await c.ev(`[...document.querySelectorAll('.bp-cat-groups button')].find(b=>b.innerText==='${g}')?.click()`);await sleep(350);await c.ev("document.querySelector('#bp-tab-foods').click()");await sleep(300);console.log(g,await st());}
await c.ev("document.querySelector('.bp-cat-x').click()");await sleep(700);console.log("closed",await st());
console.log("errors",c.errs.length,c.errs.slice(0,4));await c.close();
