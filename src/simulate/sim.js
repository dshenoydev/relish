// Why a small study can mislead: a pure, seeded simulation (no React, no DOM), so node can test it
// (scripts/simulate/test-sim.mjs). Every number it makes is invented to show how chance works; none is data.
//
// The model. Each pretend study randomly splits people into two groups of `n`: one gets a "treatment", one does not.
// Everyone's score on a made-up 0-100-style scale is drawn from a bell curve (normal distribution) with a spread
// (standard deviation) of SD points; the treatment shifts the treated group's average by `trueEffect` points.
// The study's estimate is the difference between the two group averages. It "looks significant" when a two-sided
// t-test (Student's t-test: the difference divided by its standard error, compared with a cut-off) gives p < 0.05,
// i.e. a difference that big would turn up less than 1 time in 20 if the treatment did nothing.
//
// Why simulate people one by one instead of drawing the group average directly: the t-test also has to estimate
// the spread from the same small sample, and that extra wobble is part of why small studies mislead.

export const SD = 10;                 // spread of one person's score, in points
export const EFFECTS = { none: 0, small: 2 };   // "small" = 0.2 of the spread, a common size for a diet change
export const GROUP_SIZES = [10, 40, 200, 1000];

// mulberry32: a tiny, fast pseudo-random generator. Same seed -> same stream of numbers in [0, 1), on every machine,
// because it only uses 32-bit integer arithmetic (Math.imul, >>>), never the platform's Math.random.
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Box-Muller: turns two even-spread numbers into one bell-curve number (mean 0, spread 1).
export function normal(rand) {
  let u = 0;
  while (u === 0) u = rand();           // log(0) would be -infinity
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Two-sided 5% cut-off for Student's t with `df` degrees of freedom, by the Cornish-Fisher expansion around the
// normal cut-off 1.959964. Accurate to about 0.001 for df >= 10 (df = 18 gives 2.101; tables say 2.101).
export function tCrit(df) {
  const z = 1.959963985;
  const z3 = z ** 3, z5 = z ** 5, z7 = z ** 7;
  return z + (z3 + z) / (4 * df) + (5 * z5 + 16 * z3 + 3 * z) / (96 * df ** 2)
    + (3 * z7 + 19 * z5 + 17 * z3 - 15 * z) / (384 * df ** 3);
}

// One pretend study. Returns its estimate (treated average minus control average), the standard error, t and
// whether it looked significant (and in which direction).
export function oneStudy(rand, n, trueEffect, sd = SD) {
  let sT = 0, qT = 0, sC = 0, qC = 0;
  for (let i = 0; i < n; i++) {
    const t = trueEffect + sd * normal(rand), c = sd * normal(rand);
    sT += t; qT += t * t; sC += c; qC += c * c;
  }
  const mT = sT / n, mC = sC / n;
  const varT = (qT - n * mT * mT) / (n - 1), varC = (qC - n * mC * mC) / (n - 1);
  const pooled = (varT + varC) / 2;               // equal group sizes: pooled variance is the plain average
  const se = Math.sqrt(pooled * 2 / n);
  const estimate = mT - mC;
  const t = estimate / se;
  const significant = Math.abs(t) > tCrit(2 * n - 2);
  return { estimate, se, t, significant, win: significant && estimate > 0, harm: significant && estimate < 0 };
}

// Run `count` studies of `n` people a group. Pure: same arguments -> same result.
export function runStudies({ n, trueEffect, count = 50, seed = 1, sd = SD }) {
  if (!(n >= 2)) throw new Error("n must be at least 2 per group");
  const rand = rng(seed);
  const studies = [];
  for (let i = 0; i < count; i++) studies.push({ i, ...oneStudy(rand, n, trueEffect, sd) });
  return { n, trueEffect, count, seed, studies, ...summarise(studies, trueEffect) };
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

// What a reader would take away from the run. `exaggeration` = average estimate among the "wins" divided by the
// true effect (the winner's curse: filtering on significance keeps only the studies that chance pushed upward).
export function summarise(studies, trueEffect) {
  const sig = studies.filter((s) => s.significant);
  const wins = studies.filter((s) => s.win);
  const harms = studies.filter((s) => s.harm);
  const est = studies.map((s) => s.estimate);
  const winMean = mean(wins.map((s) => s.estimate));
  return {
    significantCount: sig.length,
    winCount: wins.length,
    harmCount: harms.length,
    meanAll: mean(est),
    minEstimate: Math.min(...est),
    maxEstimate: Math.max(...est),
    winMean,
    exaggeration: winMean != null && trueEffect > 0 ? winMean / trueEffect : null,
  };
}

// Many runs pooled, for the tests and for the "over 10,000 studies" line: share significant and the winner's curse.
export function longRun({ n, trueEffect, studies = 10000, seed = 7, sd = SD }) {
  const r = runStudies({ n, trueEffect, count: studies, seed, sd });
  return { shareSignificant: r.significantCount / studies, shareWins: r.winCount / studies, winMean: r.winMean,
    exaggeration: r.exaggeration, meanAll: r.meanAll };
}

const fmt1 = (x) => (Math.abs(x) >= 10 ? Math.round(x).toString() : (Math.round(x * 10) / 10).toString());
const times = (x) => (x >= 1.95 ? `${fmt1(x)} times` : x >= 1.05 ? `${Math.round((x - 1) * 100)}% bigger than` : "about the same as");

// The one-sentence readout, in the two voices (Grounded = real, Approachable = cozy). Computed from the run only.
export function readout(run) {
  const { n, count, winCount, winMean, exaggeration, trueEffect, harmCount } = run;
  const who = `With ${n.toLocaleString("en-GB")} people a group`;
  const harmNote = harmCount ? ` (${harmCount} more looked significant the wrong way, as if it did harm.)` : "";
  if (winCount === 0) {
    const s = `${who}, none of ${count} studies looked like a win.${harmNote}`;
    return { real: s, cozy: s };
  }
  const studyWord = "studies";          // "1 of 50 studies", "7 of 50 studies"
  const theirAvg = winCount === 1 ? "its effect" : "their average effect";
  if (trueEffect === 0) {
    const real = `${who}, ${winCount} of ${count} ${studyWord} looked like a win, though the treatment does nothing; ${theirAvg} was ${fmt1(winMean)} points, all of it chance.${harmNote}`;
    const cozy = `${who}, ${winCount} of ${count} pretend ${studyWord} cheered "it works!" for a treatment that does nothing at all (${theirAvg}: ${fmt1(winMean)} points of pure luck).${harmNote}`;
    return { real, cozy };
  }
  const tail = `${times(exaggeration)} the true one`;
  const real = `${who}, ${winCount} of ${count} ${studyWord} looked like a win; ${theirAvg} was ${tail}.${harmNote}`;
  const cozy = `${who}, ${winCount} of ${count} pretend ${studyWord} cheered "it works!"; ${theirAvg} was ${tail}.${harmNote}`;
  return { real, cozy };
}
