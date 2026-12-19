// Reference cards in a real browser: the base line opens a layer, a phrase inside it opens a deeper one, the carousel
// turns by itself only when motion is allowed, the nutrient page name opens the panel, and the word pop-up carries it.
// node scripts/ui/regress/refcard.mjs BASE WIDTH OUTPREFIX id [articleRouteWithTheWord] [real|cozy]
import { open, sleep } from "./cdp.mjs";
const [, , B, W, out, id, article, world = "real"] = process.argv;
const c = await open({ w: +W, h: 844 });
await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `try{localStorage.setItem('relish.world','${world}')}catch{}` });
const q = "?tour=0&intros=0&boot=0&preview=1&intro=0";
const motion = (v) => c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: v }] });
const closeOverlays = () => c.ev("document.querySelectorAll('[class*=welcome] button, .wa-skip, .intro-skip').forEach(b=>{if(/skip|no thanks|close/i.test(b.textContent))b.click()})");
const res = {}; let bad = 0; const need = (k, v) => { res[k] = v; if (!v) bad++; };

// 1 the page of its own, motion allowed: the carousel turns
await motion("no-preference"); await c.go(`${B}/deep/${id}${q}`, 5000); await closeOverlays();
need("card", await c.ev("!!document.querySelector('.rcp .rc-base')"));
res.phrases = await c.ev("document.querySelectorAll('.rcp-card .rc-base .rc-ph').length"); if (!res.phrases) bad++;
res.slides = await c.ev("document.querySelectorAll('.rcp-card .rc-dots button').length");
await c.ev("document.querySelector('.rc-car').scrollIntoView({block:'center'})");
const t0 = await c.ev("document.querySelector('.rc-slide-title').textContent"); await sleep(8200);
const t1 = await c.ev("document.querySelector('.rc-slide-title').textContent"); need("turns", t0 !== t1);
await c.shot(`${out}-${id}-${W}-top.png`);
// 2 tap a base phrase: a layer opens under it; then keep tapping the first phrase inside until there is none
await c.ev("scrollTo(0,0); document.querySelector('.rcp-card .rc-base .rc-ph').click()"); await sleep(400);
need("layer1", await c.ev("document.querySelectorAll('.rcp-card .rc-layer').length") === 1);
const t2 = await c.ev("document.querySelector('.rc-slide-title').textContent"); await sleep(8200);
need("stopsWhenReading", t2 === await c.ev("document.querySelector('.rc-slide-title').textContent"));
let depth = 1;
for (let k = 0; k < 12; k++) {
  const went = await c.ev("(()=>{const ls=[...document.querySelectorAll('.rcp-card .rc-layer')];const last=ls[ls.length-1];const b=[...last.querySelectorAll('.rc-ph')].find(x=>x.closest('.rc-layer')===last&&x.getAttribute('aria-expanded')!=='true');if(!b)return 0;const n=ls.length;b.click();return n})()");
  if (!went) break; await sleep(300);
  const n = await c.ev("document.querySelectorAll('.rcp-card .rc-layer').length"); if (n <= went) break; depth = n;
}
res.depthReached = depth; if (depth < 3) bad++;
need("noSideScroll", await c.ev("document.documentElement.scrollWidth <= innerWidth + 1"));
res.narrowest = await c.ev("Math.round(Math.min(...[...document.querySelectorAll('.rcp-card .rc-layer')].map(l=>l.getBoundingClientRect().width)))");
await c.ev("document.querySelector('.rcp-card .rc-layer .rc-cite')?.click()"); await sleep(250);
need("quote", await c.ev("!!document.querySelector('.rcp-card .rc-quote q')"));
await c.shot(`${out}-${id}-${W}-deep.png`, 6000);
// 3 reduced motion (also what the calm button sets): never turns by itself, no pause button
await motion("reduce"); await c.go(`${B}/deep/${id}${q}`, 4500); await closeOverlays();
await c.ev("document.querySelector('.rc-car').scrollIntoView({block:'center'})");
const r0 = await c.ev("document.querySelector('.rc-slide-title').textContent"); await sleep(8200);
need("stillWhenReduced", r0 === await c.ev("document.querySelector('.rc-slide-title').textContent") && !(await c.ev("!!document.querySelector('.rc-pause')")));
await c.ev("document.querySelector('.rc-arrow.is-next').click()"); await sleep(200);
need("arrowsWork", r0 !== await c.ev("document.querySelector('.rc-slide-title').textContent"));
// 4 the nutrient page: nothing new until the name is tapped
const nid = await c.ev(`fetch('/deep/${id}').then(()=>0).catch(()=>0)`); void nid;
await c.go(`${B}/nutrients/${id}${q}`, 5000); await closeOverlays();
need("baseUnchanged", await c.ev("!document.querySelector('.rc-panel') && !!document.querySelector('h1 .rc-name')"));
await c.ev("document.querySelector('h1 .rc-name').click()"); await sleep(1200);
need("panel", await c.ev("!!document.querySelector('.rc-panel .rc-car')"));
await c.shot(`${out}-${id}-${W}-nutrient.png`);
// 5 the pop-up at the word
if (article) {
  await c.go(`${B}${article}${q}`, 5500); await closeOverlays();
  const hit = await c.ev(`(()=>{const f=(window.__glTerms||[]).find(([x,i])=>i===${JSON.stringify(id)}&&x.startContainer.parentElement.offsetParent&&!x.startContainer.parentElement.closest('details:not([open])'));if(!f)return null;f[0].startContainer.parentElement.scrollIntoView({block:'center'});return 1})()`);
  if (hit) {
    await sleep(500);
    const p = await c.ev(`(()=>{const b=(window.__glTerms||[]).find(([x,i])=>i===${JSON.stringify(id)}&&x.startContainer.parentElement.offsetParent&&!x.startContainer.parentElement.closest('details:not([open])'))[0].getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
    await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x: p.x, y: p.y, button: "left", clickCount: 1 });
    await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: p.x, y: p.y, button: "left", clickCount: 1 });
    await sleep(1500);
    need("popCard", await c.ev("!!document.querySelector('.gl-pop .rc-base .rc-ph') && !!document.querySelector('.gl-pop .rc-car')"));
    await c.shot(`${out}-${id}-${W}-pop.png`);
    await c.ev("document.querySelector('.gl-pop .rc-base .rc-ph').click()"); await sleep(500);
    need("popLayer", await c.ev("!!document.querySelector('.gl-pop .rc-layer')"));
    need("popInside", await c.ev("(()=>{const b=document.querySelector('.gl-pop').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight+1})()"));
    await c.shot(`${out}-${id}-${W}-pop-open.png`);
  } else { res.popCard = "word not found on " + article; bad++; }
}
const errs = c.errs.filter((e) => !/favicon/.test(e)); res.errors = errs.slice(0, 5); if (errs.length) bad++;
console.log(bad ? "FAIL" : "ok  ", id, W, JSON.stringify(res));
await c.close(); process.exit(bad ? 1 : 0);
