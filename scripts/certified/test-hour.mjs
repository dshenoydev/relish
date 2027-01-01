// Tests the "In the next hour" rule (src/certified/hour.js) on made-up steps and on every real route.
// node scripts/certified/test-hour.mjs
import { nextHour } from "../../src/certified/hour.js";
import { ROUTES } from "../../src/certified/routes.js";

let fails = 0;
const eq = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) { fails++; console.error(`FAIL ${name}: got ${g}, want ${w}`); }
};
const S = (id, min, real) => (real ? { id, min, real } : { id, min });

// in order, stops at the first multi-day step, never skips past it
let r = nextHour([S("a", 20), S("b", 30), S("c", 10, "Four years"), S("d", 5)], {});
eq("order", r.out.map((s) => s.id), ["a", "b"]); eq("sum", r.sum, 50); eq("blocker", r.blocker?.id, "c");
// the hour cap
r = nextHour([S("a", 40), S("b", 30), S("c", 5)], {});
eq("cap", r.out.map((s) => s.id), ["a"]); eq("cap blocker", r.blocker, null);
// starts at the first unticked step; ticked later steps are skipped
r = nextHour([S("a", 20), S("b", 20), S("c", 20), S("d", 20)], { a: "x", c: "x" });
eq("resume", r.out.map((s) => s.id), ["b", "d"]);
// next step is multi-day: nothing to do in an hour, the blocker is named
r = nextHour([S("a", 30, "Three years"), S("b", 10)], {});
eq("blocked", r.out.length, 0); eq("blocked id", r.blocker?.id, "a");
// all ticked
r = nextHour([S("a", 10)], { a: "x" });
eq("done", [r.out.length, r.blocker], [0, null]);

// every real route: suggestions are consecutive unticked steps from the first one, within an hour, none multi-day
for (const route of ROUTES) {
  const { out, sum, blocker } = nextHour(route.steps, {});
  if (sum > 60) { fails++; console.error(`FAIL ${route.id}: ${sum} minutes`); }
  if (out.some((s) => s.real)) { fails++; console.error(`FAIL ${route.id}: suggests a multi-day step`); }
  const ids = route.steps.map((s) => s.id);
  out.forEach((s, i) => { if (ids.indexOf(s.id) !== i) { fails++; console.error(`FAIL ${route.id}: ${s.id} out of order`); } });
  if (!out.length && !blocker) { fails++; console.error(`FAIL ${route.id}: nothing to show on a fresh checklist`); }
  if (route.steps.some((s) => !(s.min > 0))) { fails++; console.error(`FAIL ${route.id}: a step has no minutes`); }
}
if (fails) { console.error(`hour: ${fails} failure(s)`); process.exit(1); }
console.log(`hour ok: rule cases pass; ${ROUTES.length} routes checked`);
