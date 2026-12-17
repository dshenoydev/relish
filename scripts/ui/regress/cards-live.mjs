// every listed card page shows its card, with no page errors and no sideways scroll
// node scripts/ui/regress/cards-live.mjs BASE WIDTH id...
import { open, sleep } from "./cdp.mjs";
const [, , B, W, ...ids] = process.argv; const c = await open({ w: +W, h: 900 }); let bad = 0;
for (const id of ids) {
  const before = c.errs.length; await c.go(B + "/nutrients/" + id + "?tour=0&intros=0&boot=0&preview=1", 4500);
  await c.ev("document.querySelectorAll('.dc-folds summary').forEach(s=>s.click())"); await sleep(500);
  const card = await c.ev("!!document.querySelector('.dc')"), wide = await c.ev("document.documentElement.scrollWidth>innerWidth"), errs = c.errs.length - before;
  if (!card || wide || errs) { bad++; console.log("FAIL", id, { card, wide, errs, first: String(c.errs[before] || "").slice(0, 140) }); }
}
console.log(`${B.slice(8, 11)} ${W}: ${ids.length} pages, ${bad} failed`); await c.close(); process.exit(bad ? 1 : 0);
