// When a third thing makes two others look linked (confounding): a pure, seeded simulation (no React, no DOM), so
// node can test it (scripts/simulate/test-sims2.mjs). Every number is invented; none is data.
//
// The model. A pretend town of `n` people. A hidden factor (smoking, used here only as a made-up stand-in) does two
// things at once: smokers eat fewer vegetables, and smokers score higher on a made-up "breathing trouble" scale
// (0-100, higher is worse). Vegetables have NO effect on the score: the score formula never reads them.
// So any link between vegetables and the score comes only through smoking.
//
// The measure of "link" is the slope of a straight line fitted by least squares (ordinary least squares: the line
// that makes the squared vertical misses smallest): points of score per extra weekly serving. Inside each smoking
// group the true slope is zero, so the fitted within-group slopes only wobble around zero by chance.
import { rng, normal } from "./sim.js";

export const CONFOUND = {
  n: 300,
  shareSmokers: 0.3,
  vegNonSmoker: 14, vegSmoker: 9, vegSd: 3,       // servings of vegetables a week
  scoreBase: 30, scoreSmokerAdd: 20, scoreSd: 8,  // breathing-trouble score; vegetables are not in this formula
};

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// Least-squares slope and intercept, and Pearson's correlation (r, from -1 to 1), for points {x, y}.
export function fit(points) {
  const m = points.length;
  if (m < 2) return { slope: 0, intercept: 0, r: 0, n: m, meanX: 0, meanY: 0 };
  let sx = 0, sy = 0;
  for (const p of points) { sx += p.x; sy += p.y; }
  const mx = sx / m, my = sy / m;
  let sxx = 0, syy = 0, sxy = 0;
  for (const p of points) { const dx = p.x - mx, dy = p.y - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
  const slope = sxx ? sxy / sxx : 0;
  return { slope, intercept: my - slope * mx, r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0, n: m, meanX: mx, meanY: my,
    sxx, sxy };
}

// One pretend town. Pure: same seed -> same people.
export function runConfound({ seed = 1, ...over } = {}) {
  const c = { ...CONFOUND, ...over };
  const rand = rng(seed);
  const people = [];
  for (let i = 0; i < c.n; i++) {
    const smoker = rand() < c.shareSmokers;
    const veg = clamp((smoker ? c.vegSmoker : c.vegNonSmoker) + c.vegSd * normal(rand), 0, 28);
    const score = clamp(c.scoreBase + (smoker ? c.scoreSmokerAdd : 0) + c.scoreSd * normal(rand), 0, 100);
    people.push({ i, smoker, x: veg, y: score });
  }
  const all = fit(people);
  const non = fit(people.filter((p) => !p.smoker));
  const smk = fit(people.filter((p) => p.smoker));
  // pooled within-group slope: both groups' sums added before dividing (what "adjusting for smoking" gives)
  const within = non.sxx + smk.sxx ? (non.sxy + smk.sxy) / (non.sxx + smk.sxx) : 0;
  return { seed, n: c.n, people, all, non, smk, within };
}

const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const signed = (x) => { const v = Math.round(x * 10) / 10; return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1); };
const per = (s) => `${Math.abs(s) < 0.05 ? "no change" : `${f1(Math.abs(s))} points ${s < 0 ? "less" : "more"}`}`;

// The readout, computed from the run, in the two voices (Grounded = real, Approachable = cozy).
export function confoundReadout(run, shown) {
  const { all, non, smk, n } = run;
  if (!shown) {
    const real = `Across all ${n} pretend people, each extra weekly serving of vegetables goes with ${per(all.slope)} breathing trouble (correlation ${signed(all.r)}). It looks as if vegetables protect the lungs.`;
    const cozy = `Across all ${n} pretend people, every extra serving of veg a week comes with ${per(all.slope)} breathing trouble. Looks like veg saves lungs, right?`;
    return { real, cozy };
  }
  const real = `Compare people only with others in their own smoking group and the link shrinks from ${signed(all.slope)} to ${signed(run.within)} points per serving (${signed(non.slope)} among ${non.n} non-smokers, ${signed(smk.slope)} among ${smk.n} smokers, where fewer people means more wobble). Smoking was behind both.`;
  const cozy = `Sort people by smoking and the link melts from ${signed(all.slope)} to ${signed(run.within)} points per serving (non-smokers ${signed(non.slope)}, smokers ${signed(smk.slope)}). Smoking was pulling both strings.`;
  return { real, cozy };
}

// Many towns, for the tests: average raw slope and average within-group slope.
export function confoundLongRun({ towns = 200, seed = 100 } = {}) {
  let raw = 0, within = 0, rawMin = Infinity;
  for (let k = 0; k < towns; k++) {
    const r = runConfound({ seed: seed + k });
    raw += r.all.slope; within += r.within; rawMin = Math.min(rawMin, Math.abs(r.all.slope));
  }
  return { raw: raw / towns, within: within / towns, rawMinAbs: rawMin };
}
