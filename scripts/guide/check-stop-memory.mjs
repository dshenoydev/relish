// The reading guide remembers the stop per article (Amit, 29 Dec 2026). Sequence:
//   A to stop 4, open B (must show stop 1), go to stop 2 on B, back to A (stop 4), back to B (stop 2), then reload.
// Usage: node scripts/guide/check-stop-memory.mjs <base url> [A route] [B route]
// Needs a running build (npm run preview). Exits 1 on any mismatch. One browser at a time: run through heavy.py.
import { open, sleep } from "../ui/regress/cdp.mjs";

const B = process.argv[2] || "http://localhost:4720";
const A_ROUTE = process.argv[3] || "/articles/deal-or-dinner";
const B_ROUTE = process.argv[4] || "/articles/plans-for-people-who-hate-plans";
const q = "?tour=0&intros=0&boot=0&tabintro=0&start=0";
const fails = [];
const check = (label, got, want) => { const ok = got === want; console.log(`${ok ? "ok  " : "FAIL"} ${label}: got "${got}" want "${want}"`); if (!ok) fails.push(label); };

const count = (c) => c.ev(`document.querySelector('.gd-count')?.textContent || ''`);
const next = async (c) => { await c.ev(`document.querySelector('.gd-next')?.click()`); await sleep(1100); };
const stopOf = (s) => (s.match(/^(\d+) of (\d+)$/) || [])[1];

const c = await open({ w: 390, h: 844 });
await c.go(B + "/glossary" + q, 1200);
await c.ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('relish.world','real'); localStorage.setItem('relish.guide','on'); localStorage.setItem('relish.tour.v1', JSON.stringify({off:1}));`);

// A: go to stop 4
await c.go(B + A_ROUTE + q, 3500);
// the title is stop 1: four ways to read, and choosing one moves on to stop 2
check("A opens on the title (stop 1)", stopOf(await count(c)), "1");
check("title offers four ways to read", String(await c.ev(`document.querySelectorAll('.gd-modes button').length`)), "4");
await c.ev(`[...document.querySelectorAll('.gd-modes button')].find((b) => b.textContent === 'Researcher')?.click()`);
await sleep(1100);
check("choosing a way moves on to stop 2", stopOf(await count(c)), "2");
check("the choice is kept on the device", await c.ev(`localStorage.getItem('relish.guide.read')`), "research");
await c.go(B + A_ROUTE + q, 3500);
check("A resumes at stop 2 after the title", stopOf(await count(c)), "2");
for (let i = 0; i < 2; i++) await next(c);
const aTotal = (await count(c)).split(" of ")[1];
check("A at stop 4", stopOf(await count(c)), "4");

// B: must start at stop 1
await c.go(B + B_ROUTE + q, 3500);
check("B opened starts at stop 1", stopOf(await count(c)), "1");
await next(c);
check("B to stop 2", stopOf(await count(c)), "2");

// back to A: stop 4 again (fresh load, so this also covers reloading)
await c.go(B + A_ROUTE + q, 3500);
check("A resumes at stop 4", stopOf(await count(c)), "4");

// back to B: stop 2
await c.go(B + B_ROUTE + q, 3500);
check("B resumes at stop 2", stopOf(await count(c)), "2");

// reload B once more
await c.go(B + B_ROUTE + q, 3500);
check("B after reload at stop 2", stopOf(await count(c)), "2");

if (!aTotal) fails.push("A total stops not read");
c.close?.();
console.log(fails.length ? `FAILED: ${fails.join("; ")}` : "PASS: stop memory is per article");
process.exit(fails.length ? 1 : 0);
