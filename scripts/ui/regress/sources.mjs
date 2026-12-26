// On real pages: a source button opens the source panel HERE (the page does not navigate, no link leaves on the first
// tap), the panel fits the screen, carries the title, the sentence that rests on it and ONE labelled way out; a word
// inside it opens a glossary card above the panel; Esc closes the card first, then the panel, and focus goes back to
// the button; Tab stays inside. One browser, widths in turn.
//   node scripts/ui/regress/sources.mjs BASE OUTPREFIX WIDTHS(comma) route...
import { open, sleep } from "./cdp.mjs";
const [, , B, out, widths, ...routes] = process.argv;
const c = await open({ w: 390, h: 844 });
let bad = 0;
const key = (k, shift) => c.ev(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:${JSON.stringify(k)},shiftKey:${!!shift},bubbles:true,cancelable:true}))`);
for (const W of widths.split(",").map(Number)) {
  await c.size(W, W < 700 ? 780 : 860);
  for (const r of routes) {
    const n0 = c.errs.length, info = {};
    await c.go(B + r + "?tour=0&intros=0&boot=0&preview=1", 4500);
    info.oldLinks = await c.ev("document.querySelectorAll('a.ar2-src, .arc-src a').length");
    info.buttons = await c.ev("document.querySelectorAll('button.src-num, button.ar2-src').length");
    const href0 = await c.ev("location.href");
    // open by keyboard: focus the first numbered button and press Enter (a real key press through the browser)
    await c.ev("(()=>{const b=document.querySelector('button.src-num')||document.querySelector('button.ar2-src');b.scrollIntoView({block:'center'});b.focus();window.__opener=b})()");
    await sleep(300);
    for (const type of ["keyDown", "keyUp"]) await c.send("Input.dispatchKeyEvent", { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: type === "keyDown" ? "\r" : undefined });
    await sleep(1400);
    const p = await c.ev(`(()=>{const d=document.querySelector('.src-panel');if(!d)return null;const b=d.getBoundingClientRect(),L=d.querySelectorAll('a[href^="http"]');
      return {l:b.left,r:b.right,t:b.top,b:b.bottom,vw:document.documentElement.clientWidth,vh:innerHeight,title:d.querySelector('.src-title')?.textContent||'',
        rest:d.querySelectorAll('.src-rest blockquote').length,out:L.length,leave:d.querySelector('a.src-leave')?.target==='_blank'&&/Leaves Relish/.test(d.querySelector('.src-leave-note')?.textContent||''),
        by:!!d.querySelector('.src-by'),facts:d.querySelectorAll('.src-facts > div').length,sum:!!d.querySelector('.src-sum'),pending:!!d.querySelector('.src-pending'),
        focusIn:d.contains(document.activeElement),wide:d.scrollWidth>d.clientWidth+1,terms:d.querySelectorAll('.gl-term').length,pageWide:document.documentElement.scrollWidth>document.documentElement.clientWidth+1}})()`);
    info.panel = p && { title: p.title.slice(0, 40), rest: p.rest, by: p.by, facts: p.facts, sum: p.sum, terms: p.terms };
    const fits = p && p.l >= -0.5 && p.r <= p.vw + 0.5 && p.t >= -0.5 && p.b <= p.vh + 0.5 && !p.wide && !p.pageWide;
    info.fits = fits; info.stayed = (await c.ev("location.href")) === href0; info.oneWayOut = p?.out === 1 && p.leave; info.focusIn = p?.focusIn;
    await c.shot(`${out}-${W}-${r.replace(/\W+/g, "_")}.png`);
    // Tab many times: focus never leaves the panel
    let trapped = true;
    for (let i = 0; i < 9 && p; i++) { await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }); await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }); await sleep(60);
      if (!(await c.ev("!!document.activeElement.closest('.src-panel')"))) trapped = false; }
    info.trapped = trapped;
    // a word inside the panel opens its card above the panel; Esc closes the card and keeps the panel
    if (p?.terms) {
      await c.ev("(()=>{const t=document.querySelector('.src-panel .gl-term');t.scrollIntoView({block:'center'});t.click()})()"); await sleep(600);
      info.card = await c.ev(`(()=>{const d=document.querySelector('.gl-pop');if(!d)return 'none';const b=d.getBoundingClientRect();const el=document.elementFromPoint(b.left+b.width/2,b.top+20);
        return (el&&el.closest('.gl-pop')?'on-top':'under')+(document.querySelector('.src-panel')?'+panel':'-panel')+(b.left>=0&&b.right<=document.documentElement.clientWidth?'':' off-screen')})()`);
      await c.shot(`${out}-${W}-${r.replace(/\W+/g, "_")}-word.png`);
      await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(300);
      info.escCard = await c.ev("document.querySelectorAll('.gl-pop').length+'/'+document.querySelectorAll('.src-panel').length");
    }
    await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(300);
    info.closed = await c.ev("!document.querySelector('.src-panel') && document.activeElement===window.__opener");
    // the pill in the text and the list at the end open it too (pointer)
    info.pill = await c.ev(`(async()=>{const d=[...document.querySelectorAll('details')].find(x=>x.querySelector('button.ar2-src'));if(!d)return 'no pill';d.open=true;await new Promise(r=>setTimeout(r,200));d.querySelector('button.ar2-src').click();await new Promise(r=>setTimeout(r,900));
      const ok=!!document.querySelector('.src-panel .src-rest blockquote');document.querySelector('.src-close')?.click();return ok})()`);
    const errs = c.errs.length - n0;
    const fail = errs || info.oldLinks || !info.buttons || !p || !fits || !info.stayed || !info.oneWayOut || !info.focusIn || !trapped || !p.rest || !info.closed || info.pill !== true
      || (info.card && info.card !== "on-top+panel") || (info.escCard && info.escCard !== "0/1");
    if (fail) bad++;
    console.log(fail ? "FAIL" : "ok  ", W, r, JSON.stringify(info), errs ? String(c.errs[n0]).slice(0, 200) : "");
  }
}
console.log(`sources: ${bad} failed`); await c.close(); process.exit(bad ? 1 : 0);
