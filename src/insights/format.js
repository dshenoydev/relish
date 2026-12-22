// The one question format for the insights basket AND the Get Certified courses (agreed with nutrition-cert-atlas).
// Full description: docs/question-format.md. A question is written ahead of time and checked by a second reader.
//
// {
//   id: "salt-channel-q1",              // stable, unique
//   about: "article:salt-channel",      // what it tests: "article:<slug>" or "term:<id>"
//   sentence: "the sentence on the page this question rests on",
//   source: "key-from-sources",         // a key in the page's sources; never invented
//   q: "one question, one idea",
//   choices: [ { t: "...", right: true|false, why: "why this is right, or what is mistaken in it" } ],   // 3 choices, exactly one right
//   reader: "second reader name",       // who answered it blind
//   reviewed: "2026-12-22"
// }

const ID = /^[a-z0-9][a-z0-9-]{2,80}$/;

/** Returns a list of problems; an empty list means the question may be used. */
export function problems(q) {
  const out = [];
  if (!ID.test(q.id || "")) out.push("id must be a short lowercase slug");
  if (!/^(article|term):[a-z0-9-]+$/.test(q.about || "")) out.push("about must be article:<slug> or term:<id>");
  if (!q.sentence) out.push("sentence (the page sentence the question rests on) is missing");
  if (!q.source) out.push("source is missing");
  if (!q.q || q.q.length > 160) out.push("q is missing or longer than 160 characters");
  if (!Array.isArray(q.choices) || q.choices.length !== 3) out.push("needs exactly 3 choices");
  else {
    if (q.choices.filter((c) => c.right === true).length !== 1) out.push("exactly one choice must be right");
    for (const c of q.choices) if (!c.t || !c.why) out.push("every choice needs t and why");
    if (new Set(q.choices.map((c) => c.t)).size !== 3) out.push("choices must differ");
  }
  if (!q.reader) out.push("reader (the second reader who answered blind) is missing");
  return out;
}
