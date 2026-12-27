// tap phosphatidylcholine at 390 px on the places its data renders, then every inner term
// node scripts/glossary/tap-pc.mjs BASE OUTDIR
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , B, out] = process.argv;
const c = await open({ w: 390, h: 844 });
const q = "?tour=0&intros=0&boot=0";
const INNER = ["phospholipid", "phosphate", "choline", "fatty-acid", "glycerol", "bilayer", "micelle"];
const PC = `[data-term="phosphatidylcholine"]`;
const openAll = () => c.ev("document.querySelectorAll('details:not(.rl-menu)').forEach(d=>d.open=true)");
const clickText = (re) => c.ev(`(()=>{const r=new RegExp(${JSON.stringify(re)},'i');const e=[...document.querySelectorAll('button,summary,[role=button],[role=tab],g[tabindex]')].find(b=>!b.closest('.gl-pop')&&!b.matches('.gl-term,.gl-q')&&r.test(b.textContent));if(!e)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true})()`);
const places = [
  ["nutrient", "/nutrients/choline", []],
  ["atlas-choline", "/atlas" + "#n=choline", []],
  ["cells", "/atlas#cells", ["oligodendrocyte"]],
  ["pathways", "/atlas#chemistry", ["^\\s*One-carbon"]],
];
await c.go(B + "/glossary" + q, 1500);
await c.ev("localStorage.setItem('relish.world','real')");
for (const [name, route, clicks] of places) {
  const [path, hash] = route.split("#");
  await c.go("about:blank", 300);
  await c.go(B + path + q + (hash ? "#" + hash : ""), 6000);
  await openAll();
  for (const t of clicks) { console.log(name, "click", t, await clickText(t)); await sleep(1200); await openAll(); }
  await sleep(2500);
  const n = await c.ev(`document.querySelectorAll('${PC}').length`);
  console.log(name, "openers", n);
  if (!n) { await c.shot(`${out}/${name}-none.png`); continue; }
  await c.ev(`(()=>{const e=document.querySelector('${PC}');e.scrollIntoView({block:'center'});e.dispatchEvent(new MouseEvent('click',{bubbles:true}))})()`);
  await sleep(1500);
  await c.shot(`${out}/${name}-card.png`);
  console.log(name, "card", await c.ev(`(()=>{const p=document.querySelector('.gl-pop');return p?JSON.stringify({inner:[...new Set([...p.querySelectorAll('[data-term]')].map(e=>e.dataset.term))],svg:!!p.querySelector('canvas'),overflow:document.documentElement.scrollWidth>innerWidth+1}):'NO CARD'})()`));
  if (name === "nutrient") {
    await c.ev("document.querySelector('.gl-pop figure')?.scrollIntoView({block:'center'})");
    await sleep(3500);
    await c.shot(`${out}/molecule.png`);
    console.log("viewer", await c.ev("(document.querySelector('.gl-pop figure')?.outerHTML||'none').slice(0,600)"));
    for (const id of INNER) {
      const r = await c.ev(`(()=>{const e=document.querySelector('.gl-pop [data-term="${id}"]');if(!e)return 'absent';e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 'ok'})()`);
      await sleep(700);
      const t = await c.ev("document.querySelector('.gl-pop')?.textContent.slice(0,80)");
      console.log("inner", id, r, "|", t);
      if (r === "ok") { await c.ev(`[...document.querySelectorAll('.gl-pop button')].find(b=>/back/i.test(b.textContent+b.getAttribute('aria-label')))?.click()`); await sleep(500); }
    }
  }
}
console.log("errors", c.errs.length, c.errs.slice(0, 5));
await c.close();
