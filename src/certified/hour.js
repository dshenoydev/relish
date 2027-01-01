// Rule for the "In the next hour" panel on /certified/:route (CertifiedPage NextHour). Pure, tested by
// scripts/certified/test-hour.mjs.
export function nextHour(steps, done, cap = 60) {
  const out = []; let sum = 0, blocker = null;
  const start = steps.findIndex((s) => !done[s.id]);
  if (start < 0) return { out, sum, blocker };
  for (const s of steps.slice(start)) {
    if (done[s.id]) continue;
    if (s.real) { blocker = s; break; }
    if (sum + s.min > cap) { if (!out.length) blocker = s; break; }
    out.push(s); sum += s.min;
  }
  return { out, sum, blocker };
}

