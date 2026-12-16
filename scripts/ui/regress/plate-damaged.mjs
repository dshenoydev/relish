import {open,sleep} from "./cdp.mjs";const B=process.argv[2];
const c=await open({w:390});const rep=async n=>console.log(n,"| root",await c.ev("document.querySelector('#root').innerText.length"),"|",[...new Set(c.errs.splice(0))].join("\n   ").slice(0,700));
await c.go(B+"/plate",5000);
// stale tab: chunk for the builder answers with the HTML shell, like Pages does for a file that no longer exists
await c.send("Fetch.enable",{patterns:[{urlPattern:"*BuildPage*"}]});
const ws=c;let n=0;
globalThis.__h=0;
c.onPaused=true;
await c.ev("1");
c.send("Runtime.evaluate",{expression:"document.querySelector('a[href=\"/plate/build\"]').click()"});
await sleep(300);
await c.send("Network.setBlockedURLs",{urls:["*BuildPage*"]});await c.send("Fetch.disable");
await c.go(B+"/plate",4000);await c.ev("document.querySelector('a[href=\"/plate/build\"]').click()");await sleep(4000);await rep("builder file missing");await c.shot("C:/Temp/relish/v2/stale.png");
await c.send("Network.setBlockedURLs",{urls:[]});
for(const [k,d] of Object.entries({noitems:{id:"a",name:"x"},unknown:{id:"a",name:"",serves:1,items:[{id:"1",k:"not-a-food",q:1,unit:"cup",x:.5,y:.5}]},badunit:{id:"a",name:"",serves:1,items:[{id:"1",k:"rice",q:1,unit:"bucket",x:.5,y:.5}]},nullname:{id:"a",name:null,serves:null,items:[{id:"1",k:"rice",q:null,unit:"cup"}]},dish:{id:"a",name:"",serves:1,items:[{id:"1",k:"dish:abc",q:1,unit:"cup"}]},world:{id:"a",name:"",serves:1,items:[{id:"1",k:"fndds:11111",q:1,unit:"cup"}]}})){
 await c.go(B+"/glossary",1500);await c.ev(`localStorage.setItem('relish-plates-v1',${JSON.stringify(JSON.stringify({draft:d,saved:[]}))})`);await c.go(B+"/plate/build",4000);await rep("draft "+k)}
await c.ev(`localStorage.setItem('relish-plate-mode','plan');localStorage.setItem('relish-rotation-v1','{"v":1,"days":[{}],"slots":[]}')`);await c.go(B+"/plate/build",4000);await rep("bad plan");
await c.close();
