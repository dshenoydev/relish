// On real pages: words are underlined, a tap opens the card at the word without moving the page, a word inside the card
// opens a second card, Esc and tapping away close them. node scripts/ui/regress/terms.mjs BASE WIDTH OUTPREFIX route...
import { open, sleep } from "./cdp.mjs";
const [, , B, W, out, ...routes] = process.argv; const c = await open({ w: +W, h: 844 }); let bad = 0, shot = 0;
for (const r of routes) {
  const n0 = c.errs.length; await c.go(B + r + "?tour=0&intros=0&boot=0&preview=1", 4500);
  const count = await c.ev("(window.__glTerms||[]).length + document.querySelectorAll('button.gl-term').length");
  const hit = await c.ev(`(()=>{const f=(window.__glTerms||[]).find(([x])=>{const el=x.startContainer.parentElement;if(el.closest('details:not([open])'))return false;const b=x.getBoundingClientRect();return b.width>4&&el.offsetParent});if(!f)return null;const x=f[0];x.startContainer.parentElement.scrollIntoView({block:'center'});const b=x.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,t:x.toString()}})()`);
  let info = { count, word: hit?.t };
  if (hit) {
    await sleep(500);
    const p = await c.ev(`(()=>{const b=(window.__glTerms||[]).find(([x])=>x.toString()===${JSON.stringify(hit.t)})[0].getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,top:b.top,bottom:b.bottom,sy:scrollY}})()`);
    await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x: p.x, y: p.y, button: "left", clickCount: 1 });
    await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: p.x, y: p.y, button: "left", clickCount: 1 });
    await sleep(500);
    const card = await c.ev("(()=>{const d=document.querySelector('.gl-pop');if(!d)return null;const b=d.getBoundingClientRect();return {t:b.top,b:b.bottom,l:b.left,r:b.right,vw:innerWidth,vh:innerHeight,sy:scrollY,inner:d.querySelectorAll('.gl-term').length,fig:!!d.querySelector('.gf')}})()");
    const atWord = card && Math.min(Math.abs(card.t - p.bottom), Math.abs(p.top - card.b)) <= 14, inside = card && card.l >= 0 && card.r <= card.vw && card.t >= 0 && card.b <= card.vh + 1;
    info = { ...info, atWord, inside, still: card?.sy === p.sy, inner: card?.inner, fig: card?.fig };
    if (card?.inner) { await c.ev("document.querySelector('.gl-pop .gl-term').click()"); await sleep(400); info.nested = await c.ev("document.querySelectorAll('.gl-pop').length"); }
    if (!shot++) await c.shot(out + ".png");
    await c.ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))"); await sleep(250);
    info.afterEsc = await c.ev("document.querySelectorAll('.gl-pop').length");
    await c.ev("document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); await sleep(250);
    info.afterAway = await c.ev("document.querySelectorAll('.gl-pop').length");
  }
  const errs = c.errs.length - n0, fail = errs || (hit && !(info.atWord && info.inside && info.still && (info.nested === undefined || info.nested === 2) && info.afterAway === 0)) || (!hit && !count);
  if (fail) bad++;
  console.log(fail ? "FAIL" : "ok  ", r, JSON.stringify(info), errs ? String(c.errs[n0]).slice(0, 160) : "");
}
console.log(`terms ${W}: ${routes.length} pages, ${bad} failed`); await c.close(); process.exit(bad ? 1 : 0);
