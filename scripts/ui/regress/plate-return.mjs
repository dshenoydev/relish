import {open,sleep} from "./cdp.mjs";const B=process.argv[2];
const c=await open({w:390});
for(const text of["2 samosas","1 bowl chicken biryani","1 bagel with cream cheese","masala dosa, 1 cup sambar"]){
await c.go(B+"/glossary",1500);await c.ev("localStorage.clear();localStorage.setItem('relish.world','real')");await c.go(B+"/plate/build",4500);
await c.ev("document.querySelector('.bp-main input')?.focus()");await c.send("Input.insertText",{text});await c.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,text:"\r"});await sleep(6000);
const items=await c.ev("(JSON.parse(localStorage.getItem('relish-plates-v1')||'{}').draft?.items||[]).map(i=>i.k+' '+i.q+i.unit).join()");
const before=await c.ev("document.querySelector('#root').innerText.length");c.errs.splice(0);
await c.go(B+"/plate/build",5000);console.log(text,"=>",items,"| before",before,"| after coming back",await c.ev("document.querySelector('#root').innerText.length"),c.errs.splice(0).map(e=>e.slice(0,90))[0]||"")}
await c.close();
