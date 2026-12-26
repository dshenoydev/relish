// Sentence tools shared by the guide's path builder and checker. Plain Node, no dependencies.
const ABBR = /(?:\b(?:e\.g|i\.e|vs|etc|approx|Dr|Mr|Mrs|Ms|St|No|U\.S|U\.K|a\.m|p\.m|cf|al|Fig|ca)\.)$/i;

/** Split text into sentences, keeping each sentence's exact characters (so it can be found on the page). */
export function sentences(text) {
  const s = String(text || "").trim();
  const out = [];
  let start = 0;
  const re = /[.!?…]["'”’)]*\s+(?=["'“‘(]?[A-Z0-9₹$£€])/g;
  let m;
  while ((m = re.exec(s))) {
    const end = m.index + m[0].trimEnd().length;
    const piece = s.slice(start, end);
    if (ABBR.test(piece.replace(/["'”’)]+$/, ""))) continue;
    out.push(piece.trim());
    start = m.index + m[0].length;
  }
  if (start < s.length) out.push(s.slice(start).trim());
  return out.filter(Boolean);
}

const words = (t) => (String(t).toLowerCase().replace(/[’]/g, "'").match(/[a-z0-9%']+/g) || []);
export const wordCount = (t) => words(t).length;
/** Share of a's words that also appear in b (0..1). */
export function overlap(a, b) {
  const A = words(a), B = new Set(words(b));
  return A.length ? A.filter((w) => B.has(w)).length / A.length : 0;
}

const OPENERS = new Set(["you", "your", "you're", "it", "its", "it's", "the", "a", "an", "this", "that", "these", "those", "they", "there", "in", "on", "at", "but", "and", "so", "if", "when", "we", "our", "i", "my", "he", "she", "one", "some", "most", "many"]);
/** How well a sentence works as the one thing to remember from its part. Higher is better. */
export function takeawayScore(sentence, mark) {
  const s = sentence.trim(), n = wordCount(s);
  const first = (s.match(/[A-Za-z'’]+/) || [""])[0].toLowerCase().replace("’", "'");
  let sc = 0;
  if (mark && s.includes(mark)) sc += 2;                       // the writer's own highlight
  if (/\?\s*$/.test(s)) sc -= 6;                                // a question is a set-up, not the point
  if (n < 4) sc -= 4; else if (n <= 24) sc += 1.5; else sc -= 1;
  if (first && !OPENERS.has(first) && /^[A-Z]/.test(s)) sc += 1.5;   // starts with a verb or a noun: often the move
  if (/\d/.test(s)) sc += 0.5;
  if (/\b(try|keep|swap|add|eat|cook|pick|start|use|ask|make|aim|skip|choose|pair|plan|save|batch|write|call|drink|walk|sleep|check|have|put|buy|get)\b/i.test(s)) sc += 1;
  if (/^(but|and|so|or)\b/i.test(s)) sc -= 1;
  return sc;
}
