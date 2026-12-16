import {open,sleep} from "./cdp.mjs";const [,,B,W,world]=process.argv;const c=await open({w:+W});const q="?tour=0&intros=0&boot=0";
await c.go(B+"/glossary"+q,2000);await c.ev(`localStorage.setItem('relish.world','${world}')`);await c.go(B+"/articles"+q,3500);
const tabs=await c.ev("document.querySelectorAll('.lib-tabs button').length");
for(let t=0;t<tabs;t++){const n=await c.ev(`(()=>{const b=document.querySelectorAll('.lib-tabs button')[${t}];b.click();return b.innerText})()`);await sleep(700);await c.ev("[...document.querySelectorAll('main button,main summary')].filter(b=>/^show me more|^show more|more\\)/i.test(b.innerText.trim())).forEach(b=>b.click())");await sleep(1200);
console.log(W,world,n,await c.ev("(()=>{const r=[...document.querySelectorAll('main a[href^=\"/articles/\"]')].map(a=>{const b=a.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height),a.className]});const m={};r.forEach((x,i)=>{const k=x[0]+'x'+x[1]+' '+x[2];(m[k]??=[]).push(i+1)});return Object.entries(m).map(([k,v])=>k+': #'+v.slice(0,6)+(v.length>6?'… ('+v.length+')':'')).join('\\n   ')})()"));
if(t===0){await c.ev("window.scrollTo(0,0)");await c.shot(`more-${W}-${world}.png`,3600)}}
await c.close();
