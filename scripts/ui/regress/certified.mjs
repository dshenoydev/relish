// Get certified, used like a reader: node certified.mjs BASE WIDTH WORLD OUTDIR
// Asserts: nav has the tab, 8 routes, first step open, tick moves on and survives a reload, note + answer kept, tick by
// keyboard, country switch, every link is https, nothing overflows, targets are big enough.
import { open, sleep } from "./cdp.mjs";
import fs from "node:fs";
const [, , B, W, world, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const c = await open({ w: +W, h: +W < 600 ? 844 : 800 }); const bad = []; const ok = (t, m) => { if (!t) bad.push(m); };
const q = "?ask=0&tour=0";
const st = async () => JSON.parse(await c.ev(`JSON.stringify({h:document.querySelector('#ct-name')?.innerText,done:document.querySelectorAll('.ct-tick[aria-checked=true]').length,steps:document.querySelectorAll('.ct-step').length,open:[...document.querySelectorAll('.ct-step.is-open .ct-step-t')].map(x=>x.innerText),prog:document.querySelector('.ct-prog')?.innerText,over:document.documentElement.scrollWidth-innerWidth,routes:document.querySelectorAll('.ct-routes a').length,top:Math.round(document.querySelector('.ct-steps')?.getBoundingClientRect().top+scrollY),small:[...document.querySelectorAll('.ct-main button,.ct-main .ct-routes a')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.height<44||r.width<44)}).length,bad:[...document.querySelectorAll('.ct-main a[target]')].filter(a=>!a.href.startsWith('https://')).length})`));
const shot = (n, f) => c.shot(`${out}/${n}.${W}.${world}.png`, f);
await c.go(B + "/glossary" + q, 1500); await c.ev(`localStorage.clear();localStorage.setItem('relish.world','${world}');localStorage.setItem('relish.start','{"v":1,"done":true}')`);
await c.go(B + "/certified/us-dietitian" + q, 2500); let s = await st(); console.log(s); await shot("cert-1");
ok(s.steps === 13 && s.open.length === 1 && s.routes === 4 && s.over <= 0 && !s.small && !s.bad, "first view " + JSON.stringify(s));
ok(await c.ev(`[...document.querySelectorAll('nav.rl-top a[href="/certified"]')].length>0`), "nav tab");
ok(s.top < 800 * .75, "checklist starts in the first screen: " + s.top);
if (+W > 980) ok(await c.ev(`(()=>{const k=[...document.querySelectorAll('.rl-top-dock > *')].filter(x=>x.offsetWidth).map(x=>x.getBoundingClientRect());const row=document.querySelector('.rl-top-row');return row.scrollWidth<=row.clientWidth+1&&k.every((r,i)=>!i||r.left>=k[i-1].right-1)})()`), "nav fits");
await c.ev(`document.querySelector('.ct-yn button').click()`); await sleep(200); ok(/route for that/.test(await c.ev(`document.querySelector('.ct-ans').innerText`)), "answer shows");
await c.ev(`document.querySelector('.ct-tick').click()`); await sleep(300); s = await st(); ok(s.done === 1 && /gates/.test(s.open.join()), "tick moves on " + s.open);
await c.ev(`document.querySelectorAll('.ct-tick')[1].focus()`);
for (const type of ["keyDown", "keyUp"]) await c.send("Input.dispatchKeyEvent", { type, key: " ", code: "Space", windowsVirtualKeyCode: 32, text: type === "keyDown" ? " " : undefined });
await sleep(300); s = await st(); ok(s.done === 2, "space ticks"); await shot("cert-2");
await c.ev(`(()=>{const t=document.querySelector('.ct-step.is-open textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'coordinated');t.dispatchEvent(new Event('input',{bubbles:true}))})()`); await sleep(200);
await c.go(B + "/certified" + q, 2500); s = await st(); ok(s.done === 2 && s.h === "Registered dietitian", "kept after reload"); ok(await c.ev(`document.querySelector('.ct-step.is-open textarea')?.value`) === "coordinated", "note kept");
await c.ev(`document.querySelectorAll('.ct-src').forEach(d=>d.open=true);document.querySelectorAll('.ct-folds details').forEach(d=>d.open=true);document.querySelectorAll('.ct-step-head[aria-expanded=false]').forEach(b=>b.click())`); await sleep(500); s = await st(); ok(s.over <= 0 && !s.bad, "all open overflow " + s.over); await shot("cert-3-all", true);
for (const [i, n] of [[1, 3], [2, 1]]) { await c.ev(`document.querySelectorAll('.ct-countries button')[${i}].click()`); await sleep(500); s = await st(); ok(ofc(i, s) && s.over <= 0, "country " + i + JSON.stringify(s)); await shot("cert-4-" + i); }
function ofc(i, s) { return i === 1 ? s.routes === 3 && s.steps === 9 : s.routes === 0 && s.steps === 8; }
console.log(bad.length ? "FAIL " + bad.join("; ") : "PASS", "errors", c.errs.slice(0, 3)); await c.close();
