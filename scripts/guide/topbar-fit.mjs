// Does the top bar (with the nourishment tin in the insights button) fit without sideways scroll on small phones?
//   node scripts/guide/topbar-fit.mjs <base>
import { open, sleep } from "../ui/regress/cdp.mjs";
const B = process.argv[2] || "http://localhost:4720";
const routes = ["/", "/articles/first-time-cook", "/nutrients/iron", "/plate", "/glossary"];
let bad = 0;
for (const w of [320, 360, 390]) {
  const c = await open({ w, h: 760 });
  for (const r of routes) {
    await c.go(B + r + "?tour=0&intros=0&boot=0&tabintro=0", 3500);
    const m = JSON.parse(await c.ev(`JSON.stringify((() => {
      const bar = document.querySelector('.rl-top, header');
      const kids = bar ? [...bar.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getClientRects().length; }) : [];
      const right = Math.max(0, ...kids.map((e) => e.getBoundingClientRect().right));
      const tin = document.querySelector('.ib-btn');
      return { page: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), right: Math.round(right), tin: tin ? Math.round(tin.getBoundingClientRect().width) : null };
    })())`));
    const ok = m.page <= w && m.right <= w;
    if (!ok) bad++;
    console.log(`${ok ? "ok " : "BAD"} ${w} ${r}  page ${m.page}  bar right ${m.right}  tin button ${m.tin}px`);
  }
  await c.close();
}
process.exit(bad ? 1 : 0);
