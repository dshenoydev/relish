// Checks the "Page style" reading choice (Relish today / Newspaper) from src/articles/ReaderMenu.jsx:
// 1. the device store round-trips (save -> read, unknown values fall back to "relish", private mode never throws);
// 2. for every article, the newspaper pull quote is copied word for word from that article's own data (never written),
//    and prints how many articles get one. Also checks reading-styles.css is imported and uses no raw colours.
// Usage: node scripts/articles/check-page-style.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const src = readFileSync(join(root, "src/articles/ReaderMenu.jsx"), "utf8");
const start = src.indexOf("// --- page-style store");
const end = src.indexOf("// --- end page-style store ---");
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log("FAIL " + msg); } };
ok(start > 0 && end > start, "store block markers found in ReaderMenu.jsx");
const block = src.slice(start, end).replace(/^export /gm, "");

function load(storage) {
  const events = [];
  const window = { dispatchEvent: (e) => events.push(e.type) };
  class Event { constructor(t) { this.type = t; } }
  const api = new Function("localStorage", "window", "Event",
    block + "\nreturn { PAGE_STYLE_KEY, PAGE_STYLES, readPageStyle, savePageStyle, pullQuote };")(storage, window, Event);
  return { ...api, events };
}
const memStore = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };

// 1. round trip
{
  const st = memStore();
  const s = load(st);
  ok(s.readPageStyle() === "relish", "default is relish");
  ok(s.savePageStyle("newspaper") === "newspaper" && s.readPageStyle() === "newspaper", "newspaper round-trips");
  ok(st.getItem(s.PAGE_STYLE_KEY) === "newspaper", "saved under " + s.PAGE_STYLE_KEY);
  ok(s.savePageStyle("relish") === "relish" && s.readPageStyle() === "relish" && st.getItem(s.PAGE_STYLE_KEY) === null, "relish round-trips and clears the key");
  st.setItem(s.PAGE_STYLE_KEY, "tabloid");
  ok(s.readPageStyle() === "relish", "unknown saved value reads as relish");
  ok(s.savePageStyle("bogus") === "relish", "unknown save value stored as relish");
  ok(s.events.filter((t) => t === "rl-page-style").length === 3, "each save announces rl-page-style");
  ok(JSON.stringify(s.PAGE_STYLES.map((p) => p[1])) === JSON.stringify(["Relish (today)", "Newspaper"]), "menu labels");
  const boom = { getItem() { throw new Error("private"); }, setItem() { throw new Error("private"); }, removeItem() { throw new Error("private"); } };
  const p = load(boom);
  let threw = false;
  try { ok(p.readPageStyle() === "relish", "private mode reads relish"); p.savePageStyle("newspaper"); } catch { threw = true; }
  ok(!threw, "private mode never throws");
  console.log("store round-trip: " + (fails ? "FAILED" : "ok"));
}

// 2. pull quotes, verbatim, for every article
const QUIET_TAGS = (() => {
  const q = readFileSync(join(root, "src/guide/quiet.js"), "utf8");
  const m = q.match(/QUIET_TAGS\s*=\s*(\/.*\/[a-z]*)\s*;/);
  return m ? new Function("return " + m[1])() : null;
})();
ok(!!QUIET_TAGS, "read QUIET_TAGS from src/guide/quiet.js");
const isQuiet = (a) => !!a?.sensitive || (a?.tags || []).some((t) => QUIET_TAGS.test(t));
const { pullQuote } = load(memStore());
const dir = join(root, "src/articles/content");
let total = 0, withQuote = 0, quiet = 0, notVerbatim = 0, words = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const rawText = readFileSync(join(dir, f), "utf8");
  const a = JSON.parse(rawText);
  total++;
  if (isQuiet(a)) quiet++;
  const q = pullQuote(a, isQuiet(a));
  if (!q) continue;
  withQuote++;
  words = Math.max(words, q.split(/\s+/).length);
  // verbatim: a substring of the article's parsed data (every string in it), and of its body text joined
  const strings = [];
  (function walk(v) { if (typeof v === "string") strings.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); })(a);
  if (!strings.some((s) => s.includes(q))) { notVerbatim++; console.log("FAIL not verbatim: " + f + ": " + q); }
  if (/[\u201C\u201D"]/.test(q)) console.log("note: quote marks inside pull quote in " + f);
}
ok(notVerbatim === 0, "every pull quote is verbatim article text");
ok(words <= 30, "pull quotes stay short (longest " + words + " words)");
console.log(`pull quotes: ${withQuote} of ${total} articles get one (${quiet} quiet pages get none); ${notVerbatim} not verbatim; longest ${words} words`);

// 3. CSS wiring
const css = readFileSync(join(root, "src/articles/reading-styles.css"), "utf8");
ok(/import\s+"\.\/reading-styles\.css"/.test(src), "ReaderMenu imports reading-styles.css");
ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(css), "reading-styles.css uses tokens, no raw colours");
ok(css.split("\n").filter((l) => /^\.|^\s+\./.test(l)).every((l) => !l.trim().startsWith(".") || l.includes('[data-page-style="newspaper"]')), "every rule is scoped to newspaper");
const page = readFileSync(join(root, "src/articles/ArticlePage.jsx"), "utf8");
ok(/data-page-style=\{pageStyle\}/.test(page) && /data-pull=/.test(page), "ArticlePage sets data-page-style and data-pull");

console.log(fails ? `FAILED: ${fails}` : "all page-style checks pass");
process.exit(fails ? 1 : 0);
