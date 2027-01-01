// Tests the practice logic (src/certified/practice.js): the hint ladder, the mock and the score.
// node scripts/certified/test-practice.mjs
import { wrongOrder, ladder, ruledOut, assembleMock, shuffle, score, announce } from "../../src/certified/practice.js";
import { QUIZ } from "../../src/certified/tracks.js";

let fails = 0, checks = 0;
const ok = (name, cond) => { checks++; if (!cond) { fails++; console.error(`FAIL ${name}`); } };
const eq = (name, got, want) => ok(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`, JSON.stringify(got) === JSON.stringify(want));

// made-up items: 3, 4 and 5 choices, with and without a hint, the answer in every position
const made = [];
for (const n of [3, 4, 5]) for (let right = 0; right < n; right++) for (const hint of ["A nudge.", null]) {
  made.push([`q${n}-${right}-${hint ? "h" : "n"}`, Array.from({ length: n }, (_, k) => `c${k}`), right, "why", null, hint]);
}
const real = Object.values(QUIZ).flat();

for (const item of [...made, ...real]) {
  const [q, choices, right, , , hint] = item, n = choices.length, { steps, skipped } = ladder(item);
  ok(`${q}: at most three hints`, steps.length <= 3);
  ok(`${q}: hint 1 is the question's own hint`, !hint || (steps[0].kind === "text" && steps[0].text === hint));
  for (let open = 0; open <= steps.length; open++) {
    const out = ruledOut(item, open);
    ok(`${q}: never rules out the right answer (${open} open)`, !out.includes(right));
    ok(`${q}: at least two choices left (${open} open)`, n - out.length >= 2);
    ok(`${q}: no choice ruled out twice`, new Set(out).size === out.length);
  }
  const all = ruledOut(item, steps.length);
  if (hint && n >= 4) eq(`${q}: hint 3 leaves exactly two`, n - all.length, 2);
  if (hint && n >= 4) ok(`${q}: three hints, none skipped`, steps.length === 3 && !skipped);
  if (n === 3) ok(`${q}: three choices, third hint skipped and said so`, skipped && all.length === 1);
  if (!hint) ok(`${q}: no hint of its own, hint 1 rules one out`, steps[0].kind === "out");
  if (!hint && n >= 4) eq(`${q}: no hint of its own, hint 2 leaves two`, n - all.length, 2);
  // hint 2 = the first wrong answer after the right one
  const firstOut = steps.find((s) => s.kind === "out");
  ok(`${q}: first rule-out is the wrong choice after the answer`, firstOut.ks.length === 1 && firstOut.ks[0] === (right + 1) % n);
}
eq("wrongOrder wraps", wrongOrder(4, 2), [3, 0, 1]);

// the mock: every QUIZ question once, this track first, each labelled with its track
for (const first of Object.keys(QUIZ)) {
  const mock = assembleMock(QUIZ, first), total = real.length;
  eq(`${first}: mock size`, mock.length, total);
  eq(`${first}: every question exactly once`, new Set(mock.map((m) => m.item[0])).size, total);
  ok(`${first}: each real question is in it`, real.every((it) => mock.some((m) => m.item === it)));
  ok(`${first}: this track first`, mock.slice(0, QUIZ[first].length).every((m) => m.track === first));
  ok(`${first}: labels match`, mock.every((m) => QUIZ[m.track][m.i] === m.item));
  for (const seed of [1, 2, 99]) {
    const s = shuffle(mock, seed);
    eq(`${first}/${seed}: shuffle keeps every question once`, new Set(s.map((m) => m.item[0])).size, total);
    eq(`${first}/${seed}: shuffle repeats for one seed`, s.map((m) => m.item[0]), shuffle(mock, seed).map((m) => m.item[0]));
  }
}
ok("different seeds give a different order", shuffle(assembleMock(QUIZ, "coach"), 1).map((m) => m.item[0]).join() !== shuffle(assembleMock(QUIZ, "coach"), 2).map((m) => m.item[0]).join());

// score counts right picks only; a skip is not right
const mock = assembleMock(QUIZ, "dietitian");
eq("all right", score(mock, mock.map((m) => m.item[2])), mock.length);
eq("none picked", score(mock, []), 0);
eq("all wrong", score(mock, mock.map((m) => (m.item[2] + 1) % m.item[1].length)), 0);
const some = mock.map((m, i) => (i % 2 ? m.item[2] : undefined));
eq("every other one", score(mock, some), Math.floor(mock.length / 2));

// the countdown speaks on tens only
eq("announce", [60, 59, 50, 41, 10, 1, 0].map(announce), [true, false, true, false, true, false, true]);

if (fails) { console.error(`test-practice: ${fails} of ${checks} checks failed`); process.exit(1); }
console.log(`test-practice: ok (${checks} checks, ${made.length} made-up and ${real.length} real questions)`);
