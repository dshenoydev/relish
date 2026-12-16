// opens every article: errors, sideways overflow, empty page, oversized boxes, broken pictures
import {open,sleep} from "./cdp.mjs";import fs from "node:fs";
const [,,B,W,world]=process.argv;const c=await open({w:+W});
const S=fs.readdirSync(new URL("../../../src/articles/content/", import.meta.url)).filter(f=>f.endsWith(".json")).map(f=>f.slice(0,-5));
await c.go(B+"/glossary?tour=0&intros=0",2000);await c.ev(`localStorage.setItem('relish.world','${world}')`);c.errs.splice(0);let bad=0,n=0;
for(const s of S){await c.go(B+"/articles/"+s+"?tour=0&intros=0",1100);
 const v=await c.ev(`(async()=>{for(let i=0;i<20&&!document.querySelector('h1');i++)await new Promise(r=>setTimeout(r,200));for(let y=0;y<document.body.scrollHeight;y+=900){scrollTo(0,y);await new Promise(r=>setTimeout(r,15))}await new Promise(r=>setTimeout(r,250));
 const big=[...document.querySelectorAll('a,button,img,figure,summary')].filter(e=>e.getBoundingClientRect().height>900).map(e=>e.className||e.tagName);
 return{h1:document.querySelector('h1')?.innerText||'',len:document.querySelector('#root').innerText.length,over:document.documentElement.scrollWidth-document.documentElement.clientWidth,big,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.currentSrc).map(i=>i.currentSrc)}})()`);
 const e=c.errs.splice(0);n++;
 if(!v?.h1||/didn't open/.test(v.h1)||v.len<900||v.over>1||v.big.length||v.broken.length||e.length){bad++;console.log(s,JSON.stringify(v).slice(0,260),e[0]?.slice(0,160)||"")}}
console.log(W,world,"opened",n,"with problems",bad);await c.close();
