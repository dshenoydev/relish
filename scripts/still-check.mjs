// Checks the 'Keep things still' switch: node scripts/still-check.mjs http://localhost:4173
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const port=9300+Math.floor(Math.random()*80),sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const proc=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless=new",`--remote-debugging-port=${port}`,`--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(),"rl-at-"))}`,"about:blank"],{stdio:"ignore"});
let url;for(let i=0;i<60&&!url;i++){await sleep(400);try{url=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==="page")?.webSocketDebuggerUrl}catch{}}
const ws=new WebSocket(url);await new Promise(r=>ws.addEventListener("open",r));let id=0;const pend=new Map();
ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id){pend.get(m.id)?.(m);pend.delete(m.id)}});
const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,m=>res(m.result));ws.send(JSON.stringify({id:i,method,params}))});
const ev=async x=>(await send("Runtime.evaluate",{expression:x,awaitPromise:true,returnByValue:true})).result?.value;
const shot=async n=>fs.writeFileSync("C:/Temp/relish/"+n,Buffer.from((await send("Page.captureScreenshot",{format:"png"})).data,"base64"));
const errs=[];ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.method==="Runtime.exceptionThrown")errs.push(m.params.exceptionDetails.exception?.description?.slice(0,200))});
await send("Page.enable");await send("Runtime.enable");await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"no-preference"}]});await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
const B=process.argv[2];const go=async p=>{await send("Page.navigate",{url:B+p});await sleep(3500)};
const run=()=>ev("document.getAnimations().filter(a=>a.playState==='running').length");
let bad=0;const want=(n,v,x="")=>{console.log(v?"ok  ":"FAIL",n,x);if(!v)bad++};
await go("/plate?tour=0&intros=1&boot=0");const before=await run();
await ev("[...document.querySelectorAll('.al-strip-bar button')].find(b=>b.innerText.includes('still')).click();1");await sleep(4000);
want("switch remembered after reload",await ev("document.documentElement.dataset.still==='1'"));
want("site sees reduced motion",await ev("matchMedia('(prefers-reduced-motion: reduce)').matches"));
for(const p of ["/plate?tour=0&intros=1&boot=0","/?tour=1&boot=0","/nutrients?tour=0&intros=1&boot=0","/articles?tour=0&intros=1&boot=0"]){await go(p);const a=await run();want("nothing moving on "+p,a===0,String(a));await shot("still-"+p.replace(/\W+/g,"_").slice(0,14)+".png")}
await ev("document.querySelectorAll('.rl-menu')[document.querySelectorAll('.rl-menu').length-1].open=true;1");await sleep(300);await shot("still-menu.png");
await ev("document.querySelector('.rl-menu-still').click();1");await sleep(4000);want("switch turns back off",await ev("!document.documentElement.dataset.still"));
console.log("running before:",before,"| exceptions:",errs);proc.kill();process.exit(bad||errs.length?1:0);
