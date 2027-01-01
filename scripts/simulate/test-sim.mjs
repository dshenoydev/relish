// Tests for src/simulate/sim.js (the "why a small study can mislead" simulation). Run: node scripts/simulate/test-sim.mjs
import { runStudies, longRun, tCrit, readout, EFFECTS, rng } from "../../src/simulate/sim.js";

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); if (!cond) fail++; };
const r2 = (x) => Math.round(x * 1000) / 1000;

// 1. seeded runs are reproducible, different seeds differ
const a = runStudies({ n: 10, trueEffect: EFFECTS.small, seed: 42 });
const b = runStudies({ n: 10, trueEffect: EFFECTS.small, seed: 42 });
const c = runStudies({ n: 10, trueEffect: EFFECTS.small, seed: 43 });
ok(JSON.stringify(a) === JSON.stringify(b), "same seed -> identical 50 studies");
ok(a.studies[0].estimate !== c.studies[0].estimate, "different seed -> different studies");
ok(rng(1)() === rng(1)(), "generator is deterministic");

// 2. the t cut-off matches tables (df 18 -> 2.101, df 78 -> 1.991, df 1998 -> 1.961)
ok(Math.abs(tCrit(18) - 2.101) < 0.002 && Math.abs(tCrit(78) - 1.991) < 0.002 && Math.abs(tCrit(1998) - 1.961) < 0.002,
  `t cut-offs ${r2(tCrit(18))} ${r2(tCrit(78))} ${r2(tCrit(1998))}`);

// 3. with zero effect, about 5% look significant (either direction)
for (const n of [10, 40, 200]) {
  const z = longRun({ n, trueEffect: 0, studies: 20000, seed: 11 + n });
  ok(z.shareSignificant > 0.04 && z.shareSignificant < 0.06, `zero effect, n=${n}: ${r2(z.shareSignificant * 100)}% significant (want ~5%)`);
}

// 4. winner's curse: small n -> significant "wins" overstate the true effect; large n -> close to it
const small = longRun({ n: 10, trueEffect: EFFECTS.small, studies: 20000, seed: 5 });
const mid = longRun({ n: 40, trueEffect: EFFECTS.small, studies: 20000, seed: 6 });
const big = longRun({ n: 1000, trueEffect: EFFECTS.small, studies: 4000, seed: 8 });
ok(small.exaggeration > 3, `n=10: wins average ${r2(small.winMean)} points vs true 2 (x${r2(small.exaggeration)})`);
ok(mid.exaggeration > 1.5, `n=40: x${r2(mid.exaggeration)}`);
ok(big.exaggeration > 0.95 && big.exaggeration < 1.1, `n=1000: x${r2(big.exaggeration)} (close to 1); ${r2(big.shareWins * 100)}% wins`);
ok(Math.abs(small.meanAll - 2) < 0.15, `n=10: average of ALL studies ${r2(small.meanAll)} (unbiased before filtering)`);

// 5. the readout is computed from the run
const s = readout(a);
ok(s.real.startsWith("With 10 people a group, ") && s.real.includes(`${a.winCount} of 50`), `readout: ${s.real}`);
console.log(`     cozy: ${s.cozy}`);
console.log(`     zero: ${readout(runStudies({ n: 10, trueEffect: 0, seed: 3 })).real}`);
console.log(`     1000: ${readout(runStudies({ n: 1000, trueEffect: EFFECTS.small, seed: 1 })).real}`);

console.log(fail ? `\n${fail} FAILED` : "\nall passed");
process.exit(fail ? 1 : 0);
