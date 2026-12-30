// Checks the mini-article JSON files in src/articles/content/ against docs/articles-plan.md.
//   node scripts/articles/check-articles.mjs            all articles, plus persona coverage
//   node scripts/articles/check-articles.mjs a b c      only these slugs
// Exit code 1 on any error. "new source" lines are not errors: they list refs that are not in the verified
// research/atlas lists, so a human (or scripts/articles/check-links.mjs) can confirm them.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const DIR = path.join(ROOT, "src/articles/content");
const only = process.argv.slice(2);

const KINDS = ["rescue", "science", "train", "quest", "sleep", "cook", "mind", "season", "festival", "vacation", "stretch", "work", "life", "goal", "home", "start"];
const SEASONS = ["winter", "spring", "summer", "fall", "any"];
const MOTIFS = ["snow", "leaves", "petals", "sun", "diyas", "stars", "rain", "confetti", "none"];
const REPEATS = ["weekdays", "daily", "weekly", "once"];
const BANNED = [/\bclean eating\b/i, /\beat clean\b/i, /\bcheat (day|meal)s?\b/i, /\bdetox/i, /\bguilt[- ]free\b/i, /\bsuperfoods?\b/i, /\bboosts? (your )?immun/i, /\bfat[- ]burning\b/i];
const CELEBS = [/tom holland/i, /downey/i, /rihanna/i, /beyonc/i, /taylor swift/i, /kardashian/i];
const DNC = [/wansink/i, /storhaug/i, /tian.{0,20}2018/i, /gawash/i, /PCC\.23r03532/i, /37923553/];
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

// slugs and persona IDs we expect
const plan = fs.readFileSync(path.join(ROOT, "docs/articles-plan.md"), "utf8");
const PLANNED = new Set([...plan.matchAll(/^\| [A-Z]{1,2} \| ([a-z0-9-]+) \|/gm)].map((m) => m[1]));
const readme = fs.readFileSync(path.join(ROOT, "research/12-personas/README.md"), "utf8");
const PERSONAS = new Set([...readme.matchAll(/\| (P-[WLGHF]\d+) \|/g)].map((m) => m[1]));
// round 2 (research/13-gap-sweep): P-A aesthetics, P-U practical, P-S situations, P-Q language
// round 3 (research/14-off-the-rails): P-K kitchen fails, P-E eating out, P-D derailed days, P-C coping
// round 4 (research/17-audiences): P-X fitness, P-Y cooking, P-Z side quests and sleep
// round 6 (research/19-everyone): P-I identity and faith, P-B bodies and ability, P-T ages, P-R resources, P-V vague wishes
for (const sweep of ["research/13-gap-sweep", "research/14-off-the-rails", "research/17-audiences", "research/19-everyone"]) {
  const SWEEP = path.join(ROOT, sweep);
  if (fs.existsSync(SWEEP)) for (const d of fs.readdirSync(SWEEP)) {
    const f = path.join(SWEEP, d, "README.md");
    if (fs.existsSync(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(/^\| (P-[AUSQKEDCXYZIBTRV]-?\d+) \|/gm)) PERSONAS.add(m[1]);
  }
}
// Query-language personas are served by the finder itself (two-word, Hinglish, misspelled and symptom-led searches),
// and are checked by scripts/articles/test-recommend.mjs ("persona queries"), not by article coverage.
const FINDER_PERSONAS = new Set(["P-Q1", "P-Q2", "P-Q5", "P-Q7"]);

// verified source URLs
const VERIFIED = new Set();
const normUrl = (u) => u.replace(/[).,;]+$/, "").replace(/\/$/, "").replace(/^http:/, "https:").toLowerCase();
for (const f of fs.readdirSync(path.join(ROOT, "research/12-personas/raw"))) {
  const t = fs.readFileSync(path.join(ROOT, "research/12-personas/raw", f), "utf8");
  for (const m of t.matchAll(/https?:\/\/\S+/g)) VERIFIED.add(normUrl(m[0]));
}
const DATA = path.join(ROOT, "src/atlas/data");
for (const f of fs.readdirSync(DATA).filter((f) => f.endsWith(".json"))) {
  const t = fs.readFileSync(path.join(DATA, f), "utf8");
  for (const m of t.matchAll(/"url"\s*:\s*"(https?:[^"]+)"/g)) VERIFIED.add(normUrl(m[1]));
}

let errors = 0;
const newSources = [];
const covered = new Set();
const err = (slug, msg) => { errors++; console.log(`ERROR ${slug}: ${msg}`); };
const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

// beats (one scroll each) must rebuild the step's text exactly; the skim mark must be a short phrase inside it
function checkBeats(s, where, st) {
  if (st.beats !== undefined) {
    if (!Array.isArray(st.beats) || !st.beats.length || st.beats.some((b) => typeof b !== "string" || !b.trim())) err(s, `${where}: beats must be a list of non-empty strings`);
    else {
      if (norm(st.beats.join(" ")) !== norm(st.text)) err(s, `${where}: beats don't join back to the text`);
      if (st.beats.length > 4) err(s, `${where}: ${st.beats.length} beats (max 4)`);
    }
  }
  if (st.mark !== undefined) {
    if (typeof st.mark !== "string" || !String(st.text || "").includes(st.mark)) err(s, `${where}: mark "${st.mark}" is not in the text`);
    else if (words(st.mark) > 7) err(s, `${where}: mark is ${words(st.mark)} words (max 7)`);
  }
}

// reading voices (src/articles/voices.js lists them; overlays in src/articles/voices/<slug>.json)
const VOICES_JS = fs.readFileSync(path.join(ROOT, "src/articles/voices.js"), "utf8");
const VOICE_IDS = new Set([...VOICES_JS.matchAll(/\{ id: "([a-z]+)"/g)].map((m) => m[1]));
const SENSITIVE_OK = new Set([...(VOICES_JS.match(/SENSITIVE_VOICES = new Set\(\[([^\]]*)\]/)?.[1] || "").matchAll(/"([a-z]+)"/g)].map((m) => m[1]));
const NO_PLAYFUL = new Set([...(VOICES_JS.match(/NO_PLAYFUL_TAGS = new Set\(\[([^\]]*)\]/)?.[1] || "").matchAll(/"([a-z-]+)"/g)].map((m) => m[1]));
const VOICE_MAX = { quick: 22, easy: 32, playful: 32, deep: 42 };
// digits glued to letters are names, not quantities (B12, HbA1c, D3), so they don't count as numbers
// (a plural "s" is fine: "over-65s" still counts as 65)
const nums = (t) => (String(t || "").match(/(?<![A-Za-z0-9])\d+(?:[.,:]\d+)*(?![0-9])(?!(?!s\b)[A-Za-z])/g) || []);
function checkVoices(s, a, v) {
  if (v.slug !== s) err(s, `voices file slug "${v.slug}"`);
  for (const [id, ov] of Object.entries(v.voices || {})) {
    const w = `voice ${id}`;
    if (!VOICE_IDS.has(id) || id === "sister") { err(s, `${w}: unknown voice (or the default, which lives in content/)`); continue; }
    if (a.sensitive && !SENSITIVE_OK.has(id)) err(s, `${w}: not allowed on a sensitive article`);
    if (id === "playful" && (a.tags || []).some((t) => NO_PLAYFUL.has(t))) err(s, `${w}: no Playful voice on food-money topics`);
    if (ov.dek && words(ov.dek) > 24) err(s, `${w}: dek over 24 words`);
    const secs = a.sections || [];
    if ((ov.sections || []).length !== secs.length) { err(s, `${w}: ${ov.sections?.length} sections, article has ${secs.length}`); continue; }
    secs.forEach((sec, si) => {
      const os = ov.sections[si] || {};
      if (os.title && words(os.title) > 8) err(s, `${w} section ${si + 1}: title over 8 words`);
      if ((os.steps || []).length !== sec.steps.length) { err(s, `${w} section ${si + 1}: ${os.steps?.length} steps, article has ${sec.steps.length}`); return; }
      sec.steps.forEach((st, i) => {
        const o = os.steps[i] || {}, where = `${w} section ${si + 1} step ${i + 1}`;
        if (!o.text) { err(s, `${where}: no text`); return; }
        if (words(o.text) > (VOICE_MAX[id] || 32)) err(s, `${where}: ${words(o.text)} words (max ${VOICE_MAX[id] || 32})`);
        checkBeats(s, where, o);
        // the facts don't move: every number in the default step stays, and no number appears that the step or its sourced claim lacks
        const have = nums(o.text), base = nums(st.text), allowed = new Set([...base, ...nums(st.fact?.claim)]);
        for (const n of base) if (!have.includes(n)) err(s, `${where}: dropped the number ${n}`);
        for (const n of have) if (!allowed.has(n)) err(s, `${where}: new number ${n} not in the step or its source claim`);
        for (const k of ["ANAD", "988", "Tele-MANAS", "911", "doctor"]) if (st.text.includes(k) && !o.text.includes(k)) err(s, `${where}: dropped "${k}"`);
      });
    });
    const blob = JSON.stringify(ov);
    for (const re of [...BANNED, ...CELEBS, ...DNC]) if (re.test(blob)) err(s, `${w}: banned phrase ${re}`);
  }
}
const VDIR = path.join(ROOT, "src/articles/voices");

const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json")) : [];
const allSlugs = new Set(files.map((f) => f.replace(/\.json$/, "")));
for (const f of files) {
  const slugFromFile = f.replace(/\.json$/, "");
  if (only.length && !only.includes(slugFromFile)) {
    try { for (const p of JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")).personas || []) covered.add(p); } catch { /* reported when checked */ }
    continue;
  }
  let a;
  try { a = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch (e) { err(slugFromFile, `invalid JSON: ${e.message}`); continue; }
  const s = a.slug || slugFromFile;
  if (a.slug !== slugFromFile) err(s, `slug "${a.slug}" does not match file name`);
  if (!PLANNED.has(s)) err(s, "slug is not in the docs/articles-plan.md catalog");
  for (const k of ["title", "dek", "kind", "season", "when", "motif", "art", "careLine"]) if (!a[k] || typeof a[k] !== "string") err(s, `missing ${k}`);
  if (words(a.title) > 7) err(s, "title over 7 words");
  if (words(a.dek) > 22) err(s, "dek over 22 words");
  if (!KINDS.includes(a.kind)) err(s, `kind "${a.kind}"`);
  if (!SEASONS.includes(a.season)) err(s, `season "${a.season}"`);
  if (!MOTIFS.includes(a.motif)) err(s, `motif "${a.motif}"`);
  if (!Array.isArray(a.months) || a.months.some((m) => !(m >= 1 && m <= 12))) err(s, "months must be 1–12");
  if (!Array.isArray(a.personas) || !a.personas.length) err(s, "no personas");
  for (const p of a.personas || []) { if (!PERSONAS.has(p)) err(s, `unknown persona ${p}`); covered.add(p); }
  if (!Array.isArray(a.intents) || a.intents.length < 6) err(s, "need 6+ intents");
  const refs = a.refs || {};
  const used = new Set();
  const useSrc = (where, id) => { if (!id) return; if (!refs[id]) err(s, `${where}: src "${id}" not in refs`); used.add(id); };
  const secs = a.sections || [];
  if (secs.length < 2 || secs.length > 4) err(s, `${secs.length} sections (want 2–3)`);
  let facts = 0;
  secs.forEach((sec, si) => {
    const steps = sec.steps || [];
    if (steps.length < 2 || steps.length > 6) err(s, `section ${si + 1} has ${steps.length} steps (want 3–5)`);
    steps.forEach((st, i) => {
      if (!st.text) err(s, `section ${si + 1} step ${i + 1} has no text`);
      if (words(st.text) > 32) err(s, `section ${si + 1} step ${i + 1} is ${words(st.text)} words (max 30)`);
      checkBeats(s, `section ${si + 1} step ${i + 1}`, st);
      if (st.fact) { facts++; if (!st.fact.claim) err(s, `section ${si + 1} step ${i + 1} fact has no claim`); useSrc(`section ${si + 1} step ${i + 1}`, st.fact.src); }
    });
  });
  if (facts < 3) err(s, `only ${facts} sourced facts (want 3+)`);
  for (const k of ["proof", "why", "women"]) for (const id of a.arc?.[k]?.src || []) useSrc(`arc.${k}`, id);
  const cp = a.checkpoint || {};
  if (!["quiz", "swipe"].includes(cp.type)) err(s, "checkpoint.type must be quiz or swipe");
  (cp.items || []).forEach((it, i) => {
    if (!it.why) err(s, `checkpoint item ${i + 1} has no why`);
    if (cp.type === "quiz" && (!Array.isArray(it.options) || it.options.length < 2 || !(it.answer >= 0 && it.answer < it.options.length))) err(s, `quiz item ${i + 1} options/answer`);
    if (cp.type === "swipe" && !(it.claim && [true, false, "kind of"].includes(it.verdict))) err(s, `swipe item ${i + 1} needs claim and verdict true/false/"kind of"`);
    useSrc(`checkpoint item ${i + 1}`, it.src);
  });
  if ((cp.items || []).length < 2) err(s, "checkpoint needs 2+ items");
  const tk = a.takeaway || {};
  if (!tk.title) err(s, "takeaway.title");
  if (!Array.isArray(tk.checklist) || tk.checklist.length < 4) err(s, "takeaway.checklist needs 4+ items");
  if (tk.shop && !Array.isArray(tk.shop)) err(s, "takeaway.shop must be a list");
  if (a.arc && !(Array.isArray(a.arc.plan) && a.arc.plan.length >= 2 && a.arc.plan.every((x) => typeof x === "string" && x.trim()))) err(s, "arc has plan (2+ plain-text steps); the build reads arc.plan.map");
  for (const c of tk.calendar || []) {
    if (!c.title || !/^\d{2}:\d{2}$/.test(c.time || "") || !REPEATS.includes(c.repeat)) err(s, `calendar item "${c.title}" needs title, time HH:MM, repeat`);
  }
  if (!tk.prompt || words(tk.prompt) < 25) err(s, "takeaway.prompt missing or too short");
  if (/\b\d{2,3}\s?(kg|lbs?|pounds)\b/i.test(tk.prompt || "")) err(s, "prompt contains personal-style body numbers");
  for (const r of a.related || []) if (!PLANNED.has(r)) err(s, `related "${r}" is not a catalog slug`);
  for (const [id, r] of Object.entries(refs)) {
    if (!r?.title || !/^https?:\/\//.test(r?.url || "")) err(s, `ref ${id} needs title and url`);
    else if (!VERIFIED.has(normUrl(r.url))) newSources.push(`${s} ${id} ${r.url}`);
    if (!used.has(id)) console.log(`warn ${s}: ref ${id} is never used`);
  }
  const vf = path.join(VDIR, `${s}.json`);
  if (fs.existsSync(vf)) {
    try { checkVoices(s, a, JSON.parse(fs.readFileSync(vf, "utf8"))); } catch (e) { err(s, `voices file: ${e.message}`); }
  }
  if (a.skim !== undefined && (!Array.isArray(a.skim) || a.skim.length !== 3 || a.skim.some((x) => words(x) > 16))) err(s, "skim must be 3 lines of 16 words or fewer");
  const blob = JSON.stringify(a);
  // our own words only: a debunking source may be titled "Detoxes and Cleanses" or "Superfoods or Superhype?"
  const ownWords = JSON.stringify({ ...a, refs: undefined });
  for (const re of BANNED) if (re.test(ownWords)) err(s, `banned phrase ${re}`);
  for (const re of CELEBS) if (re.test(blob)) err(s, `celebrity name ${re}`);
  for (const re of DNC) if (re.test(blob)) err(s, `do-not-cite ${re}`);
  if (/supplement/i.test(blob.replace(/no supplements?|not? (a )?supplements?|without supplements|supplements? (aren't|are not|isn't)/gi, ""))) console.log(`warn ${s}: mentions "supplement"; check it is not a recommendation`);
}

if (!only.length) {
  // audience landing pages (/for/:id) may only point at real articles and real voices
  const AUD = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/audiences.json"), "utf8")).audiences || [];
  for (const p of AUD) {
    const slugs = [...(p.asks || []).map((x) => x.slug), ...(p.jargon || []).map((x) => x.slug), ...(p.shelves || []).flatMap((s) => s.slugs)];
    for (const sl of slugs) if (!allSlugs.has(sl)) err(`for/${p.id}`, `unknown article "${sl}"`);
    if (p.voice && !VOICE_IDS.has(p.voice)) err(`for/${p.id}`, `unknown voice "${p.voice}"`);
    const blob = JSON.stringify(p);
    for (const re of [...BANNED, ...CELEBS, ...DNC]) if (re.test(blob)) err(`for/${p.id}`, `banned phrase ${re}`);
  }
  const missing = [...PERSONAS].filter((p) => !covered.has(p) && !FINDER_PERSONAS.has(p));
  if (missing.length) console.log(`coverage: ${missing.length} personas not yet in any article: ${missing.join(" ")}`);
  else console.log(`coverage: all ${PERSONAS.size} end-user personas appear in at least one article`);
  const notWritten = [...PLANNED].filter((p) => !allSlugs.has(p));
  if (notWritten.length) console.log(`not written yet (${notWritten.length}): ${notWritten.join(" ")}`);
}
if (newSources.length) console.log(`new sources (${newSources.length}), confirm with scripts/articles/check-links.mjs:\n  ${newSources.join("\n  ")}`);
console.log(errors ? `${errors} error(s)` : `ok: ${files.filter((f) => !only.length || only.includes(f.replace(/\.json$/, ""))).length} article(s)`);
process.exit(errors ? 1 : 0);
