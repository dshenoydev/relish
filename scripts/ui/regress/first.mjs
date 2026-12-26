// The first visit, walked like a newcomer: node first.mjs BASE WIDTH WORLD OUTDIR
// Asserts: 3 options at first, the suggested one only on everyday questions, More reveals, Back undoes, safety check
// shows every option, the last answer lands on a page that says why, Skip closes and it does not come back, keyboard
// works, nothing overflows.
import { open, sleep } from "./cdp.mjs";
import fs from "node:fs";
const [, , B, W, world, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const c = await open({ w: +W, h: +W < 600 ? 844 : 800 }); const bad = []; const ok = (t, m) => { if (!t) bad.push(m); };
const click = (t) => c.ev(`(()=>{const b=[...document.querySelectorAll('.fv button,.fv a')].find(b=>b.textContent.includes(${JSON.stringify(t)}));if(!b)return 0;b.click();return 1})()`);
const st = async () => JSON.parse(await c.ev(`JSON.stringify({h:document.querySelector('.fv h1')?.innerText,opts:[...document.querySelectorAll('.fv-opt')].map(b=>b.innerText.replace(/\\n/g,' ')),on:document.querySelectorAll('.fv-opt.is-on').length,foot:document.querySelector('.fv-foot')?.innerText,over:document.documentElement.scrollWidth-innerWidth,fits:(()=>{const f=document.querySelector('.fv');return f?f.scrollHeight-f.clientHeight:null})(),words:(document.querySelector('.fv')?.innerText||'').split(/\\s+/).length,ask:!!document.querySelector('.rl-ask')})`));
const shot = (n) => c.shot(`${out}/${n}.${W}.${world}.png`);
await c.go(B + "/glossary?ask=0", 1500); await c.ev(`localStorage.clear();localStorage.setItem('relish.world','${world}')`);
await c.go(B + "/", 900); await shot("0-flying"); await sleep(2500); let s = await st(); console.log("why", s); await shot("1-why");
ok(s.opts.length === 3 && s.on === 1 && !s.ask && s.over <= 0, "why screen");
await click("More:"); await sleep(400); s = await st(); ok(s.opts.length === 7, "more reasons " + s.opts.length); await shot("2-more");
await click("lose some weight"); await sleep(900); s = await st(); console.log("check", s); ok(s.opts.length === 5 && s.on === 0, "check screen"); await shot("3-check");
await click("Back"); await sleep(400); s = await st(); ok(s.opts.length === 7, "back restores More");
await click("health number"); await sleep(900); s = await st(); console.log("health", s); ok(s.opts.length === 3 && s.on === 0, "health never pre-selected"); await shot("4-health");
await click("Back"); await sleep(300); await click("day to day"); await sleep(1500); s = await st(); ok(s.opts.length === 3 && s.on === 1, "everyday hard"); await shot("5-everyday");
// the last answer lands on the page that fits it, and that page says why (src/first/Arrival.jsx); nothing pops up beside the note
await click("Continue"); await sleep(3200); await shot("6-landed");
const land = JSON.parse(await c.ev(`JSON.stringify({path:location.pathname,q:!!document.querySelector('.fv-overlay'),note:document.querySelector('.fv-arrive')?.innerText||'',top:document.querySelector('.fv-arrive')?.getBoundingClientRect().top,tour:!!document.querySelector('.tt'),ask:!!document.querySelector('.rl-ask'),card:!!document.querySelector('.xmas-card,.fx-card'),intro:!!document.querySelector('.ti')})`)); console.log("landed", land);
ok(land.path === "/articles/easy-default-meals" && !land.q, "lands on the article");
ok(/You said/.test(land.note) && /Decide once/.test(land.note) && land.top === 0, "the page says why, at its top");
ok(!land.tour && !land.ask && !land.card && !land.intro, "nothing else on screen beside the note");
await c.go(B + "/", 2500); ok(!(await st()).h, "does not come back");
// a sensitive answer: the help card is in the landing note, in full
await c.ev(`localStorage.removeItem('relish.start');sessionStorage.clear()`); await c.go(B + "/", 2500); await click("More:"); await sleep(300); await click("relationship with food"); await sleep(700);
await click("Show"); await sleep(300); await click("Once I start"); await sleep(3200); await shot("7-landed-sensitive");
const safe = await c.ev(`(document.querySelector('.fv-arrive-safe')?.innerText||'')+' @ '+location.pathname`); console.log("sensitive", safe.replace(/\n/g, " ").slice(0, 160)); ok(/\d{3}/.test(safe) || safe.length > 40, "help card shown on a sensitive landing");
await c.ev(`localStorage.removeItem('relish.start')`); await c.go(B + "/", 2500); ok(await c.ev("document.activeElement.tagName") === "H1", "focus on the question");
await c.ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(600); ok(!(await st()).h && !(await c.ev("document.getElementById('root').inert")), "Esc closes");
console.log(bad.length ? "FAIL " + bad.join("; ") : "PASS", "errors", c.errs.slice(0, 3)); await c.close();
