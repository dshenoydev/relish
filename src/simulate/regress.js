// Regression to the mean: a pure, seeded simulation (no React, no DOM), so node can test it
// (scripts/simulate/test-sims2.mjs). Every number is invented; none is data.
//
// The model. `n` pretend people each have a steady true level of a made-up blood marker (higher is worse), drawn
// from a bell curve around POP_MEAN. Each blood test reads that true level plus day-to-day noise (what you ate,
// sleep, the lab), drawn fresh for every test. We pick the people whose FIRST reading landed in the worst 10% and
// test them again. Nothing about them changed, yet their second average sits closer to POP_MEAN: many were picked
// partly because the noise happened to push them up on day one, and that luck does not repeat.
//
// With the "useless treatment" switch on, the picked group is split by chance into two halves: one gets a pill that
// does nothing (the simulation never reads the pill when making the second reading), one gets nothing. Both halves
// drop by about the same amount, which is exactly what a control group is for.
import { rng, normal } from "./sim.js";

export const REGRESS = { n: 1000, popMean: 100, trueSd: 10, noiseSd: 10, worstShare: 0.1 };

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function runRegress({ seed = 1, treat = false, ...over } = {}) {
  const c = { ...REGRESS, ...over };
  const rand = rng(seed);
  const people = [];
  for (let i = 0; i < c.n; i++) {
    const level = c.popMean + c.trueSd * normal(rand);
    const first = level + c.noiseSd * normal(rand);
    const second = level + c.noiseSd * normal(rand);    // no treatment term: the pill does nothing
    const coin = rand() < 0.5;                           // drawn for everyone so the switch never changes readings
    people.push({ i, level, first, second, coin });
  }
  const sorted = [...people].sort((a, b) => b.first - a.first);
  const k = Math.max(2, Math.round(c.n * c.worstShare));
  const picked = sorted.slice(0, k).map((p) => ({ ...p, pill: treat ? p.coin : false }));
  const cutoff = picked[picked.length - 1].first;
  const grp = (ps) => ({ n: ps.length, first: mean(ps.map((p) => p.first)), second: mean(ps.map((p) => p.second)) });
  const all = grp(picked);
  const pill = grp(picked.filter((p) => p.pill));
  const noPill = grp(picked.filter((p) => !p.pill));
  const popFirst = mean(people.map((p) => p.first));
  const popSecond = mean(people.map((p) => p.second));
  // share of the gap to the average that closed on its own: 0 = none, 1 = all the way back
  const closed = (all.first - all.second) / (all.first - popFirst);
  return { seed, treat, n: c.n, k, cutoff, popMean: c.popMean, popFirst, popSecond, picked, all, pill, noPill, closed };
}

const r0 = (x) => Math.round(x).toString();
const pct = (x) => `${Math.round(x * 100)}%`;

export function regressReadout(run) {
  const { k, all, pill, noPill, popFirst, closed, treat } = run;
  if (!treat) {
    const real = `The worst ${k} first readings averaged ${r0(all.first)}. With no treatment at all, the same people averaged ${r0(all.second)} the second time: ${r0(all.first - all.second)} points better, ${pct(closed)} of the way back to the town average of ${r0(popFirst)}.`;
    const cozy = `The ${k} scariest first results averaged ${r0(all.first)}. Nobody did anything, and next time they averaged ${r0(all.second)}. That's ${r0(all.first - all.second)} points "better" for free.`;
    return { real, cozy };
  }
  const real = `Pill group: ${r0(pill.first)} to ${r0(pill.second)} (${r0(pill.first - pill.second)} points better). It looks as if the pill worked. But the group given nothing went ${r0(noPill.first)} to ${r0(noPill.second)} (${r0(noPill.first - noPill.second)} points better). The pill added nothing.`;
  const cozy = `The ${pill.n} people given the do-nothing pill dropped ${r0(pill.first - pill.second)} points. "It works!" Except the ${noPill.n} people given nothing dropped ${r0(noPill.first - noPill.second)}. Same drop, no pill.`;
  return { real, cozy };
}
