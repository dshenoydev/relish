// The guide's bubble says a short takeaway or prompt, not the sentence again (the highlight already carries it).
// Written lines live in src/guide/lines/<slug>.json: { "<stop id>": "line" }. This checker keeps them honest:
//   - at most 12 words, one or two short sentences;
//   - every number in the line is in the stop's own text (no new or changed figures);
//   - every content word is in the article (no new claims), apart from a small list of prompt and joining words;
//   - no banned food words (clean, cheat, detox, guilt-free, junk, sinful), no body or weight talk;
//   - quiet pages (eating disorders, crisis help, grief): no exclamation marks, no jokes.
export const PROMPT_WORDS = new Set(("a an the and or but so to of in on at for with from by as is are was be it its this that these those " +
  "you your you're yours we our us here there now then next first start starts starting begin try tap read look see keep go " +
  "one two three four five six seven eight nine ten half week weeks day days today tonight sunday " +
  "what why how who when where which line point plan proof key idea part bit step steps worth know means mean matters " +
  "just only also still even more less most every each all any not no yes up out down off over into than then very " +
  "easy simple small big good better best real really whole same own help call ask talk take make get do does done " +
  "if can could will would should may might").split(/\s+/));
const BANNED = /\b(clean eating|cheat|detox|guilt-?free|junk|sinful|burn (it )?off|earn (your|the) (food|meal)|skinny|slim down|weight loss|lose weight)\b/i;
const NUM = /\d+(?:[.,]\d+)*%?/g;
const stem = (w) => w.toLowerCase().replace(/[’']s$/, "").replace(/(ing|ed|es|s)$/, "").slice(0, 6);

/** Problems with one line. `own` = the stop's own text (sentence or block), `article` = all the article's words. */
export function lineProblems(line, own, article, quiet) {
  const bad = [];
  const words = String(line).match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  if (!line || !line.trim()) return ["empty line"];
  const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (norm(line) && norm(line) === norm(own)) bad.push("repeats the highlighted sentence (the bubble must add a takeaway)");
  if (words.length > 12) bad.push(`${words.length} words (max 12)`);
  for (const n of String(line).match(NUM) || []) if (!String(own).includes(n.replace(/%$/, ""))) bad.push(`number ${n} is not in the text`);
  const pool = new Set((String(article).match(/[A-Za-z][A-Za-z'’-]*/g) || []).map(stem));
  for (const w of words) {
    const lw = w.toLowerCase().replace("’", "'");
    if (PROMPT_WORDS.has(lw) || lw.length < 3) continue;
    for (const part of lw.split("-")) if (part.length >= 3 && !PROMPT_WORDS.has(part) && !pool.has(stem(part))) bad.push(`"${part}" is not in the article`);
  }
  if (BANNED.test(line)) bad.push("banned food or body word");
  if (quiet && /!/.test(line)) bad.push("exclamation mark on a quiet page");
  return bad;
}
