// Tests for src/simulate/risk.js and src/simulate/manytests.js. Run: node scripts/simulate/test-sims3.mjs
import { riskNumbers, iconCounts, riskReadout, fmt, RISK } from "../../src/simulate/risk.js";
import { runMany, manyLongRun, manyReadout, pTwoSided, OUTCOMES } from "../../src/simulate/manytests.js";

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); if (!cond) fail++; };
const r3 = (x) => Math.round(x * 1000) / 1000;

// --- relative vs absolute risk: exact arithmetic ---
const a = riskNumbers(60, 18);
ok(a.exposed === 70.8, `risk: 60 per 1,000 +18% = ${a.exposed} (exactly 70.8)`);
ok(r3(a.extra) === 10.8 && fmt(a.extra) === "10.8", `risk: extra people per 1,000 = ${fmt(a.extra)}`);
const b = riskNumbers(2, 50);
ok(b.exposed === 3 && b.extra === 1, `risk: 2 per 1,000 +50% = ${b.exposed}, 1 more person ("50% higher can mean 1 more in 1,000")`);
const c = riskNumbers(2, 18);
ok(fmt(c.extra) === "0.36" && Math.round(c.oneIn) === 2778, `risk: 2 per 1,000 +18% = ${fmt(c.extra)} more, one in ${Math.round(c.oneIn)}`);
ok(riskNumbers(200, 100).exposed === 400, "risk: 200 per 1,000 doubled = 400");
ok(riskNumbers(45, 10).exposed === 49.5, "risk: 45 per 1,000 +10% = 49.5");
let allExact = true;
for (let base = RISK.baseMin; base <= RISK.baseMax; base++) for (const rise of RISK.rises) {
  const r = riskNumbers(base, rise);
  if (Math.abs(r.exposed - r.baseline - r.extra) > 1e-9 || r.exposed !== (base * (100 + rise)) / 100) allExact = false;
}
ok(allExact, "risk: every slider x picker setting: exposed = baseline + extra");
let iconsOk = true;
for (let base = RISK.baseMin; base <= RISK.baseMax; base++) for (const rise of RISK.rises) {
  const k = iconCounts(base, rise);
  if (k.base + k.extra + k.rest !== 1000 || k.base !== base || Math.abs(k.extra - riskNumbers(base, rise).extra) > 0.5 + 1e-9) iconsOk = false;
}
ok(iconsOk, "risk: icon counts always sum to 1,000 and stay within half a person of the exact extra");
console.log(`     ${riskReadout(60, 18).real}\n     ${riskReadout(2, 50).cozy}`);

// --- many tests ---
ok(Math.abs(pTwoSided(1.959963985) - 0.05) < 1e-6, `many: P for z = 1.96 is ${pTwoSided(1.959963985).toFixed(6)} (0.05)`);
ok(Math.abs(pTwoSided(3.023341) - 0.0025) < 1e-6, `many: P for z = 3.023 is ${pTwoSided(3.023341).toFixed(6)} (0.0025)`);
const g = runMany({ seed: 42 }), h = runMany({ seed: 42 }), i = runMany({ seed: 43 });
ok(JSON.stringify(g) === JSON.stringify(h), "many: same seed -> identical study");
ok(g.tests[0].p !== i.tests[0].p, "many: different seed -> different study");
ok(g.tests.length === OUTCOMES.length && OUTCOMES.length === 20, "many: 20 outcomes");
const gc = runMany({ seed: 42, correct: true });
ok(gc.tests.every((t, j) => t.p === g.tests[j].p) && gc.bar === 0.0025, "many: the correction moves only the bar (0.05 / 20 = 0.0025), not the data");
const lr = manyLongRun({ runs: 2000, seed: 100 });
ok(Math.abs(lr.meanPlain - 1) < 0.08, `many: mean false findings per study at 0.05 over 2,000 seeds = ${r3(lr.meanPlain)} (theory 20 x 0.05 = 1)`);
ok(Math.abs(lr.anyPlain - (1 - 0.95 ** 20)) < 0.04, `many: studies with at least one false finding = ${r3(lr.anyPlain)} (theory ${r3(1 - 0.95 ** 20)})`);
ok(Math.abs(lr.meanFixed - 0.05) < 0.02, `many: Bonferroni mean false findings per study = ${r3(lr.meanFixed)} (theory 0.05)`);
ok(Math.abs(lr.anyFixed - 0.05) < 0.02, `many: Bonferroni studies with any false finding = ${r3(lr.anyFixed)} (about 0.05 in total)`);
let pSum = 0, pN = 0, under = 0;
for (let s = 1; s <= 500; s++) for (const t of runMany({ seed: s }).tests) { pSum += t.p; pN++; if (t.p < 0.05) under++; }
ok(Math.abs(pSum / pN - 0.5) < 0.02 && Math.abs(under / pN - 0.05) < 0.01, `many: P values even-spread under no effect (mean ${r3(pSum / pN)}, share under 0.05 ${r3(under / pN)})`);
console.log(`     plain: ${manyReadout(g).real}\n     fixed: ${manyReadout(gc).real}`);

console.log(fail ? `\n${fail} FAILED` : "\nall passed");
process.exit(fail ? 1 : 0);
