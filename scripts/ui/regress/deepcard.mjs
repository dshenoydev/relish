// the deep nutrient card: renders, viewer draws each view, a citation opens its passage, folds open
// node scripts/ui/regress/deepcard.mjs BASE WIDTH WORLD OUTPNG [id]
import {open,sleep} from "./cdp.mjs";const [,,B,W,world,out,id="beta-carotene"]=process.argv;const c=await open({w:+W,h:900});const q="?tour=0&intros=0&boot=0&preview=1";
await c.go(B+"/glossary"+q,1500);await c.ev(`localStorage.setItem('relish.world','${world}')`);
await c.go(B+"/nutrients/"+id+q,6000);
console.log("card",await c.ev("!!document.querySelector('.dc')"),"folds",await c.ev("document.querySelectorAll('.dc-folds details').length"));
await c.ev("document.querySelector('.dc').scrollIntoView()");await sleep(1500);
const hash=()=>c.ev("(()=>{const k=document.querySelector('.dc-viewer canvas');if(!k)return 'none';const t=document.createElement('canvas');t.width=k.width;t.height=k.height;const x=t.getContext('2d');x.drawImage(k,0,0);const d=x.getImageData(0,0,k.width,k.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>10)n++;return Math.round(100*n/(k.width*k.height))+'% drawn; '+document.querySelector('.dc-pick,.dc-vmsg')?.innerText})()");
await c.shot(out);
const n=await c.ev("document.querySelectorAll('.dc-views [role=tab]').length");
for(let i=0;i<n;i++){await c.ev(`document.querySelectorAll('.dc-views [role=tab]')[${i}].click()`);await sleep(3500);console.log("view",i,await c.ev(`document.querySelectorAll('.dc-views [role=tab]')[${i}].innerText`),await hash());if(i===3)await c.shot(out.replace(".png","-v3.png"))}
await c.ev("document.querySelector('.dc-cite').click()");await sleep(300);console.log("cite pop",await c.ev("document.querySelector('.dc-pop')?.innerText.slice(0,160)"));
await c.ev("document.querySelectorAll('.dc-folds summary').forEach(s=>s.click())");await sleep(500);
await c.ev("document.querySelector('.dc-folds').scrollIntoView()");await sleep(400);await c.shot(out.replace(".png","-folds.png"));
console.log("overflowX",await c.ev("document.documentElement.scrollWidth>innerWidth"),"errors",c.errs.length,c.errs.slice(0,6));await c.close();
