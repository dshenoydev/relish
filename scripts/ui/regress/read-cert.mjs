// A checklist with ticked steps shows a ring on every link to it, and a tick when all are done. node ... BASE
import { open } from "./cdp.mjs";
import { ROUTES } from "../../../src/certified/routes.js";
const [, , B] = process.argv; const c = await open({ w: 390, h: 844 }); let bad = 0;
const q = "?preview=1&tour=0&intros=0&boot=0";
await c.go(B + "/certified" + q, 4000);
const hrefs = await c.ev(`[...document.querySelectorAll('a[href^="/certified/"]')].map(a=>a.getAttribute('href')).filter(h=>!h.includes('/track/'))`);
const id = hrefs[0]?.split(/[/?#]/)[2], steps = ROUTES.find((r) => r.id === id).steps;
for (const [n, want] of [[1, "part"], [steps.length, "done"]]) {
  const done = Object.fromEntries(steps.slice(0, n).map((s) => [s.id, "2026-12-17"]));
  await c.ev(`localStorage.setItem('relish.nutcert.v1',${JSON.stringify(JSON.stringify({ v: 1, last: {}, routes: { [id]: { done } } }))})`);
  await c.go(B + "/certified" + q, 4500);
  const got = await c.ev(`document.querySelector('a[href="${hrefs[0]}"]')?.dataset.read||null`);
  if (got !== want) bad++; console.log(got === want ? "ok  " : "FAIL", id, n + "/" + steps.length, got);
}
console.log(`read-cert: ${bad} failed, ${c.errs.length} errors`); await c.close(); process.exit(bad ? 1 : 0);
