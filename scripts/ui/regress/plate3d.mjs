// the 3D plate: renders, foods are buttons placed on the foods, turn and flat view work, delete works
// node scripts/ui/regress/plate3d.mjs BASE WIDTH WORLD OUTPNG
import {open,sleep} from "./cdp.mjs";const [,,B,W,world,out]=process.argv;const c=await open({w:+W,h:1000});const q="?tour=0&intros=0&boot=0&plate3d=1";
await c.go(B+"/glossary"+q,2000);
await c.ev(`localStorage.setItem('relish.world','${world}');localStorage.removeItem('relish.plate3d');localStorage.setItem('relish-plates-v1',${JSON.stringify(JSON.stringify({draft:{id:"a",name:"",serves:1,items:[{id:"1",k:"rice",q:1,unit:"cup",x:.4,y:.4},{id:"2",k:"black-beans",q:.5,unit:"cup",x:.62,y:.5},{id:"3",k:"broccoli",q:1,unit:"cup",x:.5,y:.7}]},saved:[]}))})`);
await c.go(B+"/plate/build"+q,7000);
const st=()=>c.ev("JSON.stringify({is3d:!!document.querySelector('.bp-plate.is-3d-ready'),canvas:(()=>{const k=document.querySelector('.bp-3d');return k?[k.width,k.height]:null})(),items:[...document.querySelectorAll('.bp-item')].map(b=>{const r=b.getBoundingClientRect();return[b.dataset.id,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})})");
console.log("start",await st());
await c.ev("document.querySelector('.bp-plate').scrollIntoView({block:'center'})");await sleep(800);await c.shot(out);
await c.ev("[...document.querySelectorAll('.bp-3d-btn')].find(b=>/Turn ↻|Turn$/.test(b.innerText)&&/right/.test(b.getAttribute('aria-label')))?.click()");await sleep(900);console.log("turned",await st());
await c.ev("[...document.querySelectorAll('.bp-3d-btn')].find(b=>/Flat view/.test(b.innerText))?.click()");await sleep(600);console.log("flat",await st());
await c.ev("[...document.querySelectorAll('.bp-3d-btn')].find(b=>/3D view/.test(b.innerText))?.click()");await sleep(2500);console.log("back3d",await st());
await c.ev("document.querySelector('[aria-label^=\"Delete\"]')?.click()");await sleep(900);console.log("deleted",await st());
console.log("errors",c.errs.length,c.errs.slice(0,5));await c.shot(out.replace(".png","-after.png"));await c.close();
