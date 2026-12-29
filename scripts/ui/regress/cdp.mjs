import { spawn } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
export const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
export async function open({w=390,h=844,mobile=w<700}={}){
  const port=9400+Math.floor(Math.random()*400);const dir=fs.mkdtempSync("C:/Temp/relish/v2/prof-");
  const proc=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless=new","--use-angle=swiftshader-webgl",`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,"about:blank"],{stdio:"ignore"});
  let url;for(let i=0;i<60&&!url;i++){await sleep(400);try{url=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==="page")?.webSocketDebuggerUrl}catch{}}
  const ws=new WebSocket(url);await new Promise(r=>ws.addEventListener("open",r));let id=0;const pend=new Map();const errs=[];
  ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id){pend.get(m.id)?.(m);pend.delete(m.id)}
    if(m.method==="Runtime.exceptionThrown")errs.push("EXC "+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,500));
    if(m.method==="Runtime.consoleAPICalled"&&m.params.type==="error")errs.push("ERR "+m.params.args.map(a=>a.value||a.description).join(" ").slice(0,500));
    if(m.method==="Network.responseReceived"&&m.params.response.status>=400)errs.push("HTTP "+m.params.response.status+" "+m.params.response.url);});
  const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,m=>res(m.result||{error:m.error}));ws.send(JSON.stringify({id:i,method,params}))});
  const ev=async x=>{const r=await send("Runtime.evaluate",{expression:x,awaitPromise:true,returnByValue:true});return r.exceptionDetails?"EVALERR "+r.exceptionDetails.exception?.description:r.result?.value};
  const size=(w,h=844)=>send("Emulation.setDeviceMetricsOverride",{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
  for(const d of["Page","Runtime","Network"])await send(d+".enable");await size(w,h);
  return{send,ev,errs,size,go:async(u,ms=3500)=>{await send("Page.navigate",{url:u});await sleep(ms)},
    shot:async(n,full)=>{const p={format:"png"};if(full){const m=(await send("Page.getLayoutMetrics")).cssContentSize;p.clip={x:0,y:0,width:m.width,height:Math.min(m.height,full===true?9000:full),scale:1};p.captureBeyondViewport=true}fs.writeFileSync(n,Buffer.from((await send("Page.captureScreenshot",p)).data,"base64"))},
    close:async()=>{await send("Browser.close");await sleep(500);proc.kill();try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch{}}}}
