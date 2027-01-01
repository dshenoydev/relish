// Tests splitLong (src/nutrients/deep/DeepCard.jsx): the helper that splits a deep-card text over 80 words into a short
// first paragraph and "Read on" paragraphs. The .jsx file cannot be imported by plain Node, so this cuts the marked,
// self-contained splitLong block out of it and evaluates that.
// Run: node scripts/nutrients/test-split-long.mjs   (exit 1 on any failure)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = fs.readFileSync(path.join(root, "src/nutrients/deep/DeepCard.jsx"), "utf8");
const block = src.match(/\/\/ ---- splitLong:start[^\n]*\n([\s\S]*?)\/\/ ---- splitLong:end/);
if (!block) { console.error("FAIL splitLong block markers not found in DeepCard.jsx"); process.exit(1); }
const splitLong = new Function(block[1].replace(/^export /m, "") + "\nreturn splitLong;")();
const READ = (() => { const m = src.match(/const READ = \{ keep: (\d+), max: (\d+) \}/); return m ? { keep: +m[1], max: +m[2] } : null; })();

const wc = (s) => (s.match(/\S+/g) || []).length;
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.error("FAIL " + msg); } };
const words = (n, w = "word") => Array.from({ length: n }, (_, i) => `${w}${i}`).join(" ");
// checks every split: exact rejoin, first part <= keep (or one sentence <= max), the rest <= max, no empty part
function check(text, opts, label) {
  const { keep = 60, max = 80 } = opts || {};
  const parts = splitLong(text, opts);
  ok(parts.join(" ") === text, `${label}: parts do not rejoin to the original text`);
  ok(parts.every((p) => wc(p) > 0), `${label}: an empty part`);
  if (wc(text) <= max) ok(parts.length === 1, `${label}: a text of ${wc(text)} words was split`);
  else ok(parts.length > 1, `${label}: a text of ${wc(text)} words was not split`);
  parts.forEach((p, i) => ok(wc(p) <= max, `${label}: part ${i + 1} has ${wc(p)} words (max ${max})`));
  if (parts.length > 1) ok(wc(parts[0]) <= keep || wc(parts[0]) <= max, `${label}: first part has ${wc(parts[0])} words`);
  return parts;
}

// 1. short text untouched; non-strings pass through
ok(splitLong("Short text.").length === 1, "short text split");
ok(splitLong(undefined)[0] === undefined, "non-string not passed through");

// 2. sentences: first part <= 60 words, later parts <= 80
const s20 = (k) => `Sentence ${k} ${words(17)} end.`; // 20 words each
const ten = Array.from({ length: 10 }, (_, k) => s20(k)).join(" ");
let parts = check(ten, undefined, "ten 20-word sentences");
ok(wc(parts[0]) === 60, `first part should take three whole sentences (60 words), got ${wc(parts[0])}`);
ok(parts.slice(1).every((p) => wc(p) <= 80 && /end\.$/.test(p)), "later parts should end at sentence ends");

// 3. a single sentence over 80 words with an arrow chain: cut at " -> " nearest the middle
const chain = Array.from({ length: 12 }, (_, k) => `step${k} ${words(8, "w" + k + "_")}`).join(" -> ") + ".";
parts = check(chain, undefined, "arrow chain");
ok(parts.slice(0, -1).every((p) => p.endsWith(" ->")), "arrow chain parts should end with the arrow, cut after it");
const uni = chain.replace(/ -> /g, " → ");
parts = check(uni, undefined, "unicode arrow chain");
ok(parts.slice(0, -1).every((p) => p.endsWith(" →")), "unicode arrow chain parts should end with the arrow");

// 4. a long sentence with semicolons and no arrows: cut after "; "
const semi = Array.from({ length: 6 }, (_, k) => `clause${k} ${words(18)}`).join("; ") + ".";
parts = check(semi, undefined, "semicolon sentence");
ok(parts.slice(0, -1).every((p) => p.endsWith(";")), "semicolon parts should end at a semicolon");

// 5. "e.g." and other abbreviations are not sentence ends
const eg = `${words(40)} e.g. Magnesium ${words(40)} i.e. The ${words(10)} U.S. Department ${words(10)} et al. (2020) said ${words(10)}.`;
parts = check(eg, undefined, "abbreviations");
for (const p of parts) ok(!/(e\.g\.|i\.e\.|U\.S\.|al\.)$/.test(p), `cut right after an abbreviation: "...${p.slice(-20)}"`);

// 6. decimals are never cut
const dec = `${words(50)} about 99.5 per cent ${words(20)}. Then 3.14 and 0.5 mg ${words(30)}.`;
parts = check(dec, undefined, "decimals");
ok(parts.some((p) => p.includes("99.5 per cent")) && parts.some((p) => p.includes("Then 3.14 and 0.5 mg")), "a decimal was cut");
ok(!parts.some((p) => /\d\.$/.test(p) && /^\d/.test(parts[parts.indexOf(p) + 1] || "")), "a part ends in a digit and a period and the next starts with a digit");

// 7. never inside a [[term|card]] link
const link = `${words(70)} [[magnesium ion|mg]]; ${words(30)}`;
parts = check(link, undefined, "glossary link");
ok(parts.every((p) => (p.match(/\[\[/g) || []).length === (p.match(/\]\]/g) || []).length), "a [[link]] was cut");

// 8. no punctuation at all still gets under the limit (last-resort space cut), words intact
parts = check(words(200), undefined, "no punctuation");

// 9. the page settings (READ) also hold
if (READ) check(ten, READ, "ten sentences at page settings"); else ok(false, "READ settings not found in DeepCard.jsx");

// 10. sweep: every string over 80 words in every deep card splits into parts <= 80 (and <= READ.max) that rejoin exactly
const dir = path.join(root, "src/nutrients/deep");
let swept = 0, lastResort = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const walk = (v, p) => {
    if (typeof v === "string") {
      if (wc(v) <= 80) return;
      swept++;
      check(v, undefined, `${f}${p}`);
      const ps = check(v, READ || undefined, `${f}${p} (page)`);
      // a part that neither ends a sentence nor ends at an arrow, ";" or "," was cut at a bare space: allowed, counted
      ps.slice(0, -1).forEach((x) => { if (!/([.?!]["'”’)\]]*|->|→|;|,)$/.test(x)) lastResort++; });
    } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${p}.${k}`);
  };
  walk(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")), "");
}
ok(swept > 0, "the sweep found no long strings (wrong folder?)");
console.log(`sweep: ${swept} card strings over 80 words; ${lastResort} cuts fell back to a bare space`);
console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
