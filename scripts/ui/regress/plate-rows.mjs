// the plate's per-food rows: add, plus, minus, delete, keyboard, return visit
import {open,sleep} from "./cdp.mjs";const [,,B,W,world,out]=process.argv;const c=await open({w:+W,h:1000});const q="?tour=0&intros=0&boot=0";
await c.go(B+"/glossary"+q,2000);
await c.ev(`localStorage.setItem('relish.world','${world}');localStorage.setItem('relish-plates-v1',${JSON.stringify(JSON.stringify({draft:{id:"a",name:"",serves:1,items:[{id:"1",k:"rice",q:1,unit:"cup",x:.4,y:.4},{id:"2",k:"black-beans",q:.5,unit:"cup",x:.6,y:.5},{id:"3",k:"fndds:58124500",q:2,unit:"p:regular/large",x:.5,y:.7}]},saved:[]}))})`);
await c.go(B+"/plate/build"+q,5000);
const rows=()=>c.ev("[...document.querySelectorAll('.bp-row')].map(r=>r.innerText.replace(/\\s+/g,' ')).join(' || ')");
console.log("start ",await rows());
await c.ev("document.querySelector('[aria-label^=More]').click()");await sleep(400);console.log("plus  ",await rows());
await c.ev("document.querySelector('[aria-label^=Less]').click()");await sleep(300);await c.ev("document.querySelector('[aria-label^=Less]').click()");await sleep(400);console.log("minus ",await rows());
console.log("sizes ",await c.ev("JSON.stringify([...document.querySelectorAll('.bp-row:first-child button')].map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]}))"));
await c.ev("document.querySelector('.bp-list').scrollIntoView({block:'center'})");await sleep(400);await c.shot(out);
await c.ev("document.querySelector('[aria-label^=\"Delete\"]').focus()");await c.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,text:"\r"});await c.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});await sleep(500);console.log("delete",await rows());
await c.go(B+"/plate/build"+q,4000);console.log("return",await rows(),"| errors",c.errs.length);await c.close();
