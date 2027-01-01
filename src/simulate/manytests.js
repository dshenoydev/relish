// Many tests: a pure, seeded simulation (no React, no DOM), so node can test it (scripts/simulate/test-sims3.mjs).
// Every number is invented; none is data.
//
// The model. One pretend study gives a food to `n` people and nothing to another `n`, then measures 20 made-up
// outcomes (sleep, mood, and so on). The food does NOTHING to any of them: every person's score on every outcome is
// drawn from the same bell curve (mean 0, spread SD) whichever group they are in. For each outcome the study compares
// the two group averages with a z-test (the difference divided by its standard error; the spread is known here, so
// no t-table is needed) and turns that into a P value: the chance that luck alone would give a gap at least this big
// if the food did nothing. An outcome "looks like a finding" when P falls under the bar.
//
// Why 20 tests give about 1 false finding: each outcome has a 1-in-20 chance of P < 0.05 by luck, so 20 outcomes give
// 20 x 0.05 = 1 on average, and at least one in 1 - 0.95^20 = 64% of studies. The Bonferroni correction (after the
// Italian mathematician Carlo Emilio Bonferroni) divides the bar by the number of tests: 0.05 / 20 = 0.0025. Now the
// average is 20 x 0.0025 = 0.05 false findings per study, and at least one in about 5% of studies: the 5% promised
// for the study as a whole.
import { rng, normal } from "./sim.js";

export const MANY = { n: 100, sd: 10, alpha: 0.05 };

export const OUTCOMES = [
  "Sleep", "Mood", "Energy", "Headaches", "Skin", "Focus", "Blood pressure", "Heart rate", "Cholesterol", "Blood sugar",
  "Digestion", "Grip strength", "Memory test", "Walking speed", "Colds caught", "Stress", "Hunger", "Joint ache",
  "Reaction time", "Breathing test",
];

// Complementary error function, Numerical Recipes "erfcc" (Chebyshev fit; fractional error under 1.2e-7 everywhere).
export function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806
    + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}

// Two-sided P value for a z score: chance that a bell-curve number lands at least |z| from zero.
export const pTwoSided = (z) => erfc(Math.abs(z) / Math.SQRT2);

// One pretend study, 20 outcomes. `correct` only moves the bar; the data are identical either way.
export function runMany({ seed = 1, correct = false, ...over } = {}) {
  const c = { ...MANY, ...over };
  const k = OUTCOMES.length;
  const bar = correct ? c.alpha / k : c.alpha;
  const rand = rng(seed);
  const se = c.sd * Math.sqrt(2 / c.n);
  const tests = OUTCOMES.map((name, i) => {
    let sFood = 0, sNone = 0;
    for (let j = 0; j < c.n; j++) { sFood += c.sd * normal(rand); sNone += c.sd * normal(rand); }  // no food term
    const diff = sFood / c.n - sNone / c.n;
    const z = diff / se;
    const p = pTwoSided(z);
    return { i, name, diff, z, p, hit: p < bar };
  });
  const hits = tests.filter((t) => t.hit).length;
  return { seed, correct, k, n: c.n, alpha: c.alpha, bar, tests, hits };
}

// Many studies pooled, for the tests and the page's "over many studies" line.
export function manyLongRun({ runs = 1000, seed = 1000, ...over } = {}) {
  let plain = 0, fixed = 0, anyPlain = 0, anyFixed = 0;
  for (let s = 0; s < runs; s++) {
    const a = runMany({ seed: seed + s, ...over });
    const b = a.tests.filter((t) => t.p < a.alpha / a.k).length;   // same data, stricter bar
    plain += a.hits; fixed += b;
    if (a.hits) anyPlain++;
    if (b) anyFixed++;
  }
  return { runs, meanPlain: plain / runs, meanFixed: fixed / runs, anyPlain: anyPlain / runs, anyFixed: anyFixed / runs };
}

// P values shown to a reader: 2 significant figures from 0.001 up, otherwise "under 0.001".
export const fmtP = (p) => (p < 0.001 ? "under 0.001" : p.toPrecision(2));

export function manyReadout(run) {
  const { hits, k, correct, bar } = run;
  const what = hits === 1 ? "1 outcome" : `${hits} outcomes`;
  if (!correct) {
    if (!hits) {
      const real = `No outcome of ${k} crossed P < 0.05 this time. Run a few more studies: on average about 1 in ${k} does, by luck alone.`;
      const cozy = `Nothing lit up this time. Roll again: usually about 1 of ${k} does.`;
      return { real, cozy };
    }
    const real = `${what} of ${k} crossed P < 0.05, though the food does nothing. Report only ${hits === 1 ? "that one" : "those"} and it looks like a finding.`;
    const cozy = `${what} of ${k} lit up "it works!" for a food that does nothing at all.`;
    return { real, cozy };
  }
  const real = `With the stricter bar (0.05 ÷ ${k} = ${bar}), ${what} of ${k} crossed it. Same data, judged more strictly.`;
  const cozy = `Stricter bar on: ${hits ? what : "nothing"} lit up. Same pretend data, judged more strictly.`;
  return { real, cozy };
}
