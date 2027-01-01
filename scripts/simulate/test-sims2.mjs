// Tests for src/simulate/confound.js and src/simulate/regress.js. Run: node scripts/simulate/test-sims2.mjs
import { runConfound, confoundLongRun, confoundReadout } from "../../src/simulate/confound.js";
import { runRegress, regressReadout } from "../../src/simulate/regress.js";

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); if (!cond) fail++; };
const r2 = (x) => Math.round(x * 1000) / 1000;

// --- confounding ---
const a = runConfound({ seed: 42 }), b = runConfound({ seed: 42 }), c = runConfound({ seed: 43 });
ok(JSON.stringify(a) === JSON.stringify(b), "confound: same seed -> identical town");
ok(a.people[0].x !== c.people[0].x, "confound: different seed -> different town");
const lr = confoundLongRun({ towns: 300, seed: 500 });
ok(lr.raw < -1.0, `confound: raw slope over 300 towns ${r2(lr.raw)} points/serving (clearly non-zero)`);
ok(lr.rawMinAbs > 0.6, `confound: smallest |raw slope| in any town ${r2(lr.rawMinAbs)} (never near zero)`);
ok(Math.abs(lr.within) < 0.05, `confound: within-group slope over 300 towns ${r2(lr.within)} (near zero)`);
let bigWithin = 0;
for (let s = 1; s <= 300; s++) { const r = runConfound({ seed: s }); if (Math.abs(r.within) > 0.5 * Math.abs(r.all.slope)) bigWithin++; }
ok(bigWithin <= 3, `confound: towns where within-group slope reaches half the raw slope: ${bigWithin}/300`);
ok(Math.abs(a.all.r) > 0.3, `confound: seed 42 raw correlation ${r2(a.all.r)}`);
const cr = confoundReadout(a, false), cs = confoundReadout(a, true);
ok(cr.real.includes("300 pretend people") && cs.real.includes(`${a.smk.n} smokers`), "confound: readout built from the run");
console.log(`     raw:   ${cr.real}\n     split: ${cs.real}`);

// --- regression to the mean ---
const g = runRegress({ seed: 42 }), h = runRegress({ seed: 42 });
ok(JSON.stringify(g) === JSON.stringify(h), "regress: same seed -> identical readings");
let moved = 0, closedSum = 0;
for (let s = 1; s <= 200; s++) {
  const r = runRegress({ seed: s });
  if (r.all.second < r.all.first && r.all.second > r.popFirst) moved++;
  closedSum += r.closed;
}
ok(moved === 200, `regress: worst 10% second mean moves toward (not past) the average in ${moved}/200 seeds`);
ok(Math.abs(closedSum / 200 - 0.5) < 0.05, `regress: average share of gap closed ${r2(closedSum / 200)} (theory 0.5 when noise = true spread)`);
ok(Math.abs(g.popSecond - g.popFirst) < 2, `regress: whole-town average unchanged (${r2(g.popFirst)} -> ${r2(g.popSecond)})`);
const t = runRegress({ seed: 42, treat: true });
ok(t.all.first === g.all.first && t.all.second === g.all.second, "regress: the useless pill changes no reading");
let pillDiff = 0;
for (let s = 1; s <= 200; s++) { const r = runRegress({ seed: s, treat: true }); pillDiff += (r.pill.first - r.pill.second) - (r.noPill.first - r.noPill.second); }
ok(Math.abs(pillDiff / 200) < 1, `regress: pill drop minus no-pill drop, averaged over 200 seeds: ${r2(pillDiff / 200)} (near zero)`);
console.log(`     plain: ${regressReadout(g).real}\n     pill:  ${regressReadout(t).real}`);

console.log(fail ? `\n${fail} FAILED` : "\nall passed");
process.exit(fail ? 1 : 0);
