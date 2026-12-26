import { open } from "file:///D:/scratch/relish-guide/wt/scripts/ui/regress/cdp.mjs";
const c = await open({ w: 390, h: 800 });
for (const r of process.argv.slice(2)) {
  await c.go("http://localhost:4720" + r + "?tour=0&intros=0&boot=0&tabintro=0", 4000);
  console.log("==", r);
  console.log(await c.ev(`(() => { const out = []; const sel = 'header, section, main > *, .rl-wrap > *, div[id], details, nav'; document.querySelectorAll(sel).forEach((el) => { if (!el.getClientRects().length) return; const t = el.innerText.replace(/\\s+/g,' ').trim().slice(0,60); if (!t) return; const cls = typeof el.className === 'string' ? el.className.split(' ').filter(Boolean).slice(0,2).join('.') : ''; out.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '') + ' | ' + t); }); return out.slice(0, 22).join('\\n'); })()`));
}
await c.close();
