// Cards with drawings open from real pages; also prints the text of a page where nothing was underlined.
// node scripts/ui/regress/term-figs.mjs BASE OUTPREFIX
import { open, sleep } from "./cdp.mjs";
const [, , B, out] = process.argv; const c = await open({ w: 390, h: 844 }); let bad = 0;
await c.go(B + "/nutrients?preview=1&tour=0&intros=0&boot=0", 4500);
console.log("index text:", String(await c.ev("document.querySelector('main')?.innerText.slice(0,400)||document.body.innerText.slice(0,400)")).replace(/\n+/g, " | "));
for (const w of ["malabsorption", "soluble", "oxidation"]) {
  await c.go(`${B}/glossary?preview=1&tour=0&intros=0&boot=0#g-s-${w}`, 4500);
  const r = await c.ev(`!!document.querySelector('#g-s-${w} .gf svg')`); if (r !== true) bad++; console.log(w, "drawing:", r); await c.shot(`${out}-${w}.png`);
}
// a word inside a card link on the nutrient index opens its card and stays on the page
await c.go(B + "/nutrients?preview=1&tour=0&intros=0&boot=0", 4500);
const p = await c.ev("(()=>{const f=(window.__glTerms||[]).find(([x])=>x.startContainer.parentElement.closest('a'));if(!f)return null;f[0].startContainer.parentElement.scrollIntoView({block:'center'});const b=f[0].getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,t:f[0].toString()}})()");
if (p) { for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await sleep(600); }
const st = await c.ev("({cards:document.querySelectorAll('.gl-pop').length,path:location.pathname})");
console.log("card link:", p?.t, JSON.stringify(st)); if (!p || st.cards !== 1 || st.path !== "/nutrients") bad++;
console.log("errors", c.errs.length); await c.close(); process.exit(bad || c.errs.length ? 1 : 0);
