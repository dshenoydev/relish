// Quick-check questions made on the spot from the words a reader collected: the card's own one-line definition is the
// question, and the answers are three words. Nothing new is claimed. A definition that names its own word is skipped.
import { loadCard, loadIndex, oldIdsOf } from "../glossary/store.js";

const plain = (s) => String(s || "").replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1").replace(/\[\[([^\]]+)\]\]/g, (_, id) => id.replace(/-/g, " "));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const names = (c, text) => [c.term, ...(c.aliases || [])].some((n) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(n)}(?:e?s)?(?![\\p{L}\\p{N}])`, "iu").test(text));
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export async function termQuestions(refs, max = 3) {
  if (max <= 0 || !refs.length) return [];
  const index = await loadIndex();
  const mine = (await Promise.all(refs.map((r) => loadCard(r)))).filter((c) => c?.short);
  const out = [];
  for (const card of shuffle(mine)) {
    if (out.length >= max) break;
    const short = plain(card.short);
    if (names(card, short)) continue;
    // wrong answers: the reader's other words first, then words of the same kind
    const taken = new Set([card.term.toLowerCase()]), wrong = [];
    const pool = [...shuffle(mine.filter((c) => c.id !== card.id).map((c) => c.id)), ...shuffle(index.filter((e) => e.kind === card.kind)).slice(0, 12).map((e) => e.id)];
    for (const id of pool) {
      if (wrong.length === 2) break;
      const c = await loadCard(id);
      if (!c?.short || oldIdsOf(card.id).includes(c.id) || taken.has(c.term.toLowerCase()) || names(c, short)) continue;
      taken.add(c.term.toLowerCase()); wrong.push(c);
    }
    if (wrong.length < 2) continue;
    out.push({
      id: `auto-${card.id}`, about: `term:${card.id}`, q: `Which word means this? “${short}”`,
      choices: shuffle([{ t: card.term, right: true, why: short }, ...wrong.map((c) => ({ t: c.term, right: false, why: `${c.term}: ${plain(c.short)}` }))]),
    });
  }
  return out;
}
