// usage: audit.mjs BASE WIDTH WORLD out.json  -> every internal link, button-like anchors, card boxes, contrast, per route
import {open,sleep} from "./cdp.mjs";import fs from "node:fs";
const [,,B,W,world,out,only]=process.argv;const c=await open({w:+W});
await c.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
const q="?tour=0&intros=0&boot=0";
await c.go(B+"/glossary"+q,2500);await c.ev(`localStorage.setItem('relish.world','${world}');localStorage.setItem('relish.world.asked','1')`);
const routes=only?only.split(","):["/","/articles","/nutrients","/nutrients/iron","/plate","/plate/build","/foods","/diya","/for","/play","/you","/glossary","/privacy","/body","/active","/start","/kitchen","/strength","/longevity","/welcome","/demo/chat","/atlas","/home","/articles/journey-of-dal-chawal","/articles/belly-fat-truth","/articles/rice-cooker-rules"];
const PROBE=`(async()=>{for(let y=0;y<document.body.scrollHeight&&y<30000;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}await new Promise(r=>setTimeout(r,500));
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});cv.canvas.width=cv.canvas.height=1;
const rgba=s=>{cv.clearRect(0,0,1,1);cv.fillStyle='#000';cv.fillStyle=s;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
const bgOf=e=>{const st=[];let img=false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'){img=true;const m=s.backgroundImage.match(/rgba?\\([^)]+\\)/);if(m)st.push(rgba(m[0]));}const c=rgba(s.backgroundColor);if(c[3]>0)st.push(c);if(c[3]>=.99)break}let b=[255,255,255,1];for(const c of st.reverse())b=over(c,b);return[b,img]};
const L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const op=e=>{let o=1;for(let n=e;n&&n.nodeType===1;n=n.parentElement)o*=+getComputedStyle(n).opacity;return o};
const low=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const seen=new Set();
while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.data.trim()||!e||seen.has(e)||!vis(e)||e.closest('svg,script,style,[aria-hidden=true],:disabled,[aria-disabled=true]'))continue;seen.add(e);
 const s=getComputedStyle(e);if(s.webkitTextFillColor==='rgba(0, 0, 0, 0)')continue;const [b,img]=bgOf(e);let f=rgba(s.color);f[3]*=op(e);const fc=over(f,b);const a=L(fc),d=L(b);const r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);const px=parseFloat(s.fontSize),big=px>=24||(px>=18.66&&+s.fontWeight>=700);if(r<(big?3:4.5))low.push({r:+r.toFixed(2),t:t.data.trim().slice(0,50),c:(e.className?.baseVal??e.className)||e.tagName,p:(e.parentElement?.className||'')+'' ,px,img})}
const links=[...document.querySelectorAll('a[href]')].filter(vis).map(a=>({h:a.getAttribute('href'),t:(a.innerText||a.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,60),box:(r=>[Math.round(r.width),Math.round(r.height)])(a.getBoundingClientRect()),dead:a.hash&&a.pathname===location.pathname&&!document.getElementById(a.hash.slice(1))}));
return{len:document.querySelector('#root').innerText.length,path:location.pathname,over:document.documentElement.scrollWidth-innerWidth,low,links,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src).map(i=>i.src)}})()`;
const R={};for(const r of routes){await c.go(B+r+q,r==="/atlas"?7000:2800);const v=await c.ev(PROBE);R[r]=v;if(typeof v==="string"||!v){console.log(r,v);continue}v.errs=c.errs.splice(0);console.log(r,v.path!==r?"-> "+v.path:"","len",v.len,"over",v.over,"low",v.low.length,"broken",v.broken.length,"errs",v.errs.length,v.errs[0]||"")}
fs.writeFileSync(out,JSON.stringify(R,null,1));await c.close();
