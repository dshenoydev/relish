// Relative risk and absolute risk: pure arithmetic (no React, no DOM, no randomness), so node can test it
// (scripts/simulate/test-sims3.mjs). The 1,000 people are made up; no number here is data.
//
// The two ways to say the same change. Start with a baseline risk: how many people in every 1,000 get an illness
// over some stretch of time without the thing being studied. A "relative" increase multiplies that number: 18% higher
// means times 1.18. The "absolute" increase is the gap that multiplication opens up, counted in people: from 60 in
// 1,000 to 70.8 in 1,000 is 10.8 more people per 1,000. The same 18% is only 0.36 more people per 1,000 when the
// baseline is 2 in 1,000. A headline that gives only the percentage hides which of these it is.
//
// Why integer arithmetic first: 60 * 1.18 in binary floating point is 70.80000000000001, but 60 * 118 / 100 is the
// nearest double to 70.8. Multiplying by whole numbers and dividing last keeps the shown numbers exact.

export const RISK = {
  perN: 1000,                        // people in the icon array
  baseMin: 2, baseMax: 200,          // baseline slider, people per 1,000
  baseStart: 60,
  rises: [10, 18, 50, 100],          // relative increases on offer, percent
  riseStart: 18,
};

// baseline: people per 1,000 (may be fractional); risePct: relative increase in percent.
export function riskNumbers(baseline, risePct) {
  if (!(baseline >= 0) || !(risePct >= 0)) throw new Error("baseline and rise must be zero or more");
  const exposed = (baseline * (100 + risePct)) / 100;      // people per 1,000 with the exposure
  const extra = (baseline * risePct) / 100;                // more people per 1,000
  const points = extra / 10;                               // percentage points (per 100 people)
  const oneIn = extra > 0 ? RISK.perN / extra : Infinity;  // "one extra person in every N"
  return { baseline, risePct, exposed, extra, points, oneIn, ratio: (100 + risePct) / 100 };
}

// Icon array: which of the 1,000 icons are "would get it anyway" (base) and which are the extra people.
// Whole people only, so both counts are rounded; the exact numbers are always shown beside the picture.
export function iconCounts(baseline, risePct) {
  const { exposed } = riskNumbers(baseline, risePct);
  const base = Math.round(baseline);
  const extra = Math.max(0, Math.round(exposed) - base);
  return { base, extra, rest: RISK.perN - base - extra };
}

// At most one decimal place, no trailing ".0"; numbers under 1 keep two places so 0.36 does not read as 0.4.
export function fmt(x) {
  if (!Number.isFinite(x)) return "none";
  const d = Math.abs(x) < 1 && x !== 0 ? 100 : 10;
  return (Math.round(x * d) / d).toLocaleString("en-GB");
}

export function riskReadout(baseline, risePct) {
  const r = riskNumbers(baseline, risePct);
  const n = Math.round(r.oneIn);
  const every = r.oneIn >= 1.5 && n !== RISK.perN ? ` That is one extra person in every ${n.toLocaleString("en-GB")}.` : "";
  const people = r.extra === 1 ? "person" : "people";
  const real = `${risePct}% higher risk: from ${fmt(baseline)} to ${fmt(r.exposed)} people in 1,000, so ${fmt(r.extra)} more ${people} per 1,000.${every}`;
  const cozy = `"${risePct}% more risk!" really means ${fmt(r.extra)} more ${people} out of 1,000.${every}`;
  return { real, cozy };
}
