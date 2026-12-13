// Checks the presentation kit against the "decks answer questions on the slide" rule:
//  1. every .term data-t key exists in terms.js; every .stat data-n key exists in numbers.js with a value;
//  2. every questions.js key points to a real <section id> on its page;
//  3. no bare number is left in slide text on deck/present/pitch (a number with no click-through is a draft).
// Run: node kit/check-kit.mjs   Exit 1 on any error; bare numbers that are not claims are listed in ALLOW below.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const dir = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "site");
const ctx = { window: {} };
for (const f of ["numbers.js", "terms.js", "questions.js"]) vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx);
const { KIT_NUMS: N, KIT_TERMS: T, KIT_QUESTIONS: Q } = ctx.window;
const errs = [], notes = [];
// Not claims: dates, slide counters, portion sizes in an example sentence, "two minutes".
const ALLOW = [/^\d+ \/ \d+$/, /\b\d{1,2} Dec\b|\b(2017|2018)\b/, /Part \d\b/, /^(1 cup|2 tbsp)/];
const pages = { deck: "deck.html", present: "present.html", pitch: "pitch.html", dash: "index.html" };

for (const [key, file] of Object.entries(pages)) {
  const html = fs.readFileSync(path.join(dir, file), "utf8");
  for (const m of html.matchAll(/data-t="([^"]+)"/g)) if (!T[m[1]]) errs.push(`${file}: term "${m[1]}" not in terms.js`);
  for (const m of html.matchAll(/data-n="([^"]+)"/g)) if (!N[m[1]] || N[m[1]][0] == null) errs.push(`${file}: number "${m[1]}" missing from numbers.js`);
  if (key === "dash") continue;
  const ids = new Set([...html.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const k of Object.keys(Q).filter((k) => k.startsWith(key + ":"))) if (!ids.has(k.split(":")[1])) errs.push(`questions.js: ${k} has no matching section`);
  const main = (html.match(/<main[\s\S]*<\/main>/) || [""])[0]
    .replace(/<span class="stat"[^>]*><\/span>/g, " ")
    .replace(/<(style|script|code)[\s\S]*?<\/\1>/g, " ")
    .replace(/<a class="(num|n)"[^>]*>[^<]*<\/a>|<span class="n">[^<]*<\/span>/g, " ")
    .replace(/<[^>]+>/g, " ");
  for (const m of main.matchAll(/(?:\d[\d,.]*%?)(?:\s*(?:\/\s*\d+|cup|tbsp))?/g)) {
    const around = main.slice(Math.max(0, m.index - 6), m.index + m[0].length + 6).trim();
    if (ALLOW.some((r) => r.test(m[0].trim()) || r.test(around))) continue;
    notes.push(`${file}: bare number "${m[0].trim()}" in "...${around}..."`);
  }
}
const qCount = Object.keys(Q).length;
console.log(`terms ${Object.keys(T).length}, numbers ${Object.keys(N).length}, question drawers ${qCount}`);
notes.forEach((n) => console.log("BARE  " + n));
errs.forEach((e) => console.log("ERROR " + e));
console.log(errs.length || notes.length ? `${errs.length} errors, ${notes.length} bare numbers` : "ok: every term and number clicks through");
process.exit(errs.length || notes.length ? 1 : 0);
