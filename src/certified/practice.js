// Practice logic for the track pages (Amit, 2026-12-22, C160: "Practice questions with three hints and timed mock").
// Pure functions, no React, so scripts/certified/test-practice.mjs can run them in plain node.
// A QUIZ item is [question, choices, right, why, claim, hint] (tracks.js). No hint adds a new fact: the first is the
// question's own nudge, the others only rule out wrong answers.

// Wrong answers in the order hints rule them out: the first wrong one after the right answer, then onwards,
// wrapping round. Fixed, so the same question always greys out the same choices.
export function wrongOrder(n, right) {
  const out = [];
  for (let d = 1; d < n; d++) out.push((right + d) % n);
  return out;
}

// The ladder for one question: up to three steps, opened one at a time.
//   { kind: "text", text }   the question's own hint
//   { kind: "out", ks }      grey out these choices
// The first rule-out greys one wrong answer; the next greys all but one of the rest, so two choices are left and the
// reader still has to choose. With three choices only one rule-out is possible, and `skipped` says the third hint
// was left out on purpose.
export function ladder(item) {
  const [, choices, right, , , hint] = item;
  const steps = [], wrong = wrongOrder(choices.length, right);
  if (hint) steps.push({ kind: "text", text: hint });
  if (wrong.length >= 2) steps.push({ kind: "out", ks: [wrong[0]] });
  if (wrong.length >= 3 && steps.length < 3) steps.push({ kind: "out", ks: wrong.slice(1, -1) });
  return { steps, skipped: steps.length < 3 };
}

// Choices greyed out once the reader has opened `opened` hints.
export function ruledOut(item, opened) {
  return ladder(item).steps.slice(0, opened).flatMap((s) => (s.kind === "out" ? s.ks : []));
}

// Every QUIZ question once: this track's first, then the others in QUIZ order. Each says where it comes from.
export function assembleMock(quiz, firstId) {
  const ids = [firstId, ...Object.keys(quiz).filter((id) => id !== firstId)].filter((id) => quiz[id]);
  return ids.flatMap((track) => quiz[track].map((item, i) => ({ track, i, item })));
}

// A seeded shuffle (mulberry32 + Fisher-Yates), so "Try again" gives a new order and a test can repeat one.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, seed) {
  const out = list.slice(), r = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// picks[n] = index of the choice picked for mock question n (undefined = skipped)
export function score(mock, picks) {
  return mock.reduce((n, q, i) => n + (picks[i] === q.item[2] ? 1 : 0), 0);
}

export const SECONDS = 60;
// The countdown is read aloud only on whole tens (and at zero), never every second.
export const announce = (left) => left % 10 === 0;
