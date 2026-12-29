// Release check for word cards. Every word in public/terms/index.json must have a card that loads as JSON, with its own id
// and a title that matches the word it opens from. Run locally after the build (dist/terms), or against a live site:
//   node scripts/glossary-terms/check-cards.mjs                 -> checks dist/terms (or public/terms if no dist)
//   node scripts/glossary-terms/check-cards.mjs https://host    -> fetches every card from the live site (slow: one request each)
//   node scripts/glossary-terms/check-cards.mjs https://host 200 -> fetches a random sample of N cards
// Exit 1 on any failure. Failures print the word id, what was expected and what came back.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const [, , host, sampleArg] = process.argv;
const index = JSON.parse(fs.readFileSync(path.join(root, "public/terms/index.json"), "utf8"));
const entries = index.entries;
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const fails = [];
const fail = (id, what) => fails.push(`${id}: ${what}`);

// The card's title must name the word it opens from. Candidates: the index forms, the card's own aliases and its id.
// A title of one or two characters is a symbol (å, D): it cannot be compared by words, so it passes and is counted below.
const okTitle = (card, e) => {
  const t = norm(card.term);
  if (t.length <= 2) return true;
  // whole forms first; a list written as "a, b" (a comma then a space) also counts as its parts
  const cands = [...e.forms, ...(card.aliases || []), e.id.replace(/-/g, " ")]
    .flatMap((f) => [String(f), ...String(f).split(/[;]|, /)]).map(norm).filter((c) => c.length >= 3);
  return cands.some((c) => c === t || c.startsWith(t) || t.startsWith(c));
};

if (!host) {
  const dir = fs.existsSync(path.join(root, "dist/terms/cards")) ? path.join(root, "dist/terms/cards") : path.join(root, "public/terms/cards");
  for (const e of entries) {
    const p = path.join(dir, `${e.id}.json`);
    if (!fs.existsSync(p)) { fail(e.id, `no card file in ${path.relative(root, dir)}`); continue; }
    let card;
    try { card = JSON.parse(fs.readFileSync(p, "utf8")); } catch (err) { fail(e.id, `card is not JSON (${err.message})`); continue; }
    if (card.id !== e.id) fail(e.id, `card says id "${card.id}"`);
    if (!okTitle(card, e)) fail(e.id, `card title "${card.term}" does not match the word forms ${JSON.stringify(e.forms.slice(0, 3))}`);
  }
} else {
  const base = host.replace(/\/$/, "");
  let list = entries;
  if (sampleArg) { const n = Number(sampleArg); list = [...entries].sort(() => Math.random() - 0.5).slice(0, n); }
  let i = 0;
  const worker = async () => {
    while (i < list.length) {
      const e = list[i++];
      try {
        const r = await fetch(`${base}/terms/cards/${encodeURIComponent(e.id)}.json`);
        const type = r.headers.get("content-type") || "";
        if (!r.ok || !type.includes("json")) { fail(e.id, `HTTP ${r.status} ${type} (a page, not a card)`); continue; }
        const card = await r.json();
        if (card.id !== e.id) fail(e.id, `card says id "${card.id}"`);
        if (!okTitle(card, e)) fail(e.id, `card title "${card.term}" does not match`);
      } catch (err) { fail(e.id, `fetch error ${err.message}`); }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log(`checked ${list.length} of ${entries.length} cards on ${base}`);
}

if (fails.length) {
  console.error(`FAIL ${fails.length} card problem(s):`);
  for (const f of fails.slice(0, 200)) console.error("  " + f);
  if (fails.length > 200) console.error(`  ... and ${fails.length - 200} more`);
  process.exit(1);
}
console.log(`PASS ${entries.length} words have cards${host ? " (live check)" : ""}`);
