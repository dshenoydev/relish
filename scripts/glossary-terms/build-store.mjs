#!/usr/bin/env node
// Merge every term-card source into one store, one id per meaning.
//   node scripts/glossary-terms/build-store.mjs
// 1. each source found on disk is normalised into src/content/terms/NN-<source>.json (a missing source is skipped and
//    its last normalised file, if any, is kept); 00-phosphatidylcholine.json is written elsewhere and only read here.
// 2. all src/content/terms/*.json are merged in filename order (= priority) into public/terms/index.json and
//    public/terms/cards/<id>.json. Also writes scripts/glossary-terms/{conflicts,held,need-how}.json and src/glossary/quiet.json.
// Source locations can be moved with RELISH_TEMP and RELISH_MOVE_REF.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { SAME, DIFFERENT, FORM_OWNER, AMBIGUOUS, TERM, NOT_ALIAS } from "./merge-rules.mjs";
import { readSenses, ruleOf } from "./senses.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// Outside sources (other sessions' folders) are read only with --refresh. Without it the committed, already
// normalised src/content/terms/NN-*.json files are the input, so a build never depends on another folder.
const at0 = (p) => path.join(path.dirname(fileURLToPath(import.meta.url)), p);
const REFRESH = process.argv.includes("--refresh");
const TEMP = REFRESH ? process.env.RELISH_TEMP || at0("no-such-folder") : at0("no-such-folder");
const MOVE_REPO = REFRESH ? process.env.RELISH_MOVE_REPO || at0("no-such-folder") : at0("no-such-folder"); // read only, committed head
const MOVE_REF = process.env.RELISH_MOVE_REF || "move-sleep/worker";
const at = (...p) => path.join(ROOT, ...p);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const tryJson = (p) => { try { return fs.existsSync(p) ? readJson(p) : null; } catch (e) { console.log(`warn: cannot parse ${p}: ${e.message}`); return null; } };
const writeJson = (p, v, pretty = 1) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, pretty) + "\n"); };
const git = (...a) => { try { return execFileSync("git", ["-C", MOVE_REPO, ...a], { encoding: "utf8", cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 27, stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
const gitJson = (file) => { const s = git("show", `${MOVE_REF}:${file}`); return s ? JSON.parse(s) : null; };

const arr = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);
const text = (v) => (typeof v === "string" ? v.trim() : "");
const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = (s) => String(s).toLowerCase().replace(/\bhaem/g, "heme").replace(/isation/g, "ization").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
  .split(" ").map((w) => (w.length > 3 && w.endsWith("s") && !/(ss|is|us)$/.test(w) ? w.slice(0, -1) : w)).join(" ");

const COMMON = new Set(fs.readFileSync(at0("common-words.txt"), "utf8").split(/\s+/).map((x) => x.toLowerCase()));

const KINDS = new Set(["nutrient", "body", "food", "evidence", "habit", "culture"]);
const KIND_MAP = { compound: "nutrient", form: "nutrient", cooking: "habit", method: "evidence", source: "evidence", database: "evidence", concept: "evidence", process: "body", condition: "body", symptom: "body", medicine: "body", drug: "body", "blood-test": "body", test: "body", term: "body" };
const CARE_KINDS = new Set(["condition", "symptom", "medicine", "drug", "blood-test"]);
const CARE = "for a clinician: medical card, not yet reviewed by one";

const slugs = new Set(fs.readdirSync(at("src/articles/content")).map((f) => f.replace(/\.json$/, "")));
const images = tryJson(at("src/atlas/data/images.json")) || {};
let droppedLinks = 0;

/** A link this branch can serve: https, or an internal route that exists here (move-sleep articles arrive with its merge). */
function okHref(h) {
  if (typeof h !== "string") return false;
  if (/^https?:\/\//.test(h)) return true;
  const m = h.match(/^\/articles\/([a-z0-9-]+)/);
  if (!h.startsWith("/") || (m && !slugs.has(m[1]))) { droppedLinks++; return false; }
  return true;
}

function structure(ref, alt, credit, licence) {
  const cid = String(ref).match(/CID\s*(\d+)/i), pdb = String(ref).match(/PDB\s*([0-9][A-Za-z0-9]{3})\b/i);
  if (cid) return { kind: "structure", src: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid[1]}/PNG`, alt, credit: credit || "PubChem, NCBI", licence: licence || "PubChem data", page: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid[1]}` };
  if (pdb) { const id = pdb[1].toLowerCase(); return { kind: "structure", src: `https://cdn.rcsb.org/images/structures/${id}_assembly-1.jpeg`, alt, credit: credit || "RCSB Protein Data Bank", licence: licence || "CC0 (PDB archive data)", page: `https://www.rcsb.org/structure/${id.toUpperCase()}` }; }
  return null;
}

function picture(c, term) {
  const p = c.picture;
  if (p && typeof p === "object") {
    if (p.src) return { kind: p.kind || "image", src: p.src, alt: p.alt || term, credit: text(p.credit), licence: text(p.licence), page: text(p.page), ...(p.caption && { caption: text(p.caption) }), ...(p.computed && { computed: true }), ...(p.parts && { parts: p.parts }) };
    if (p.kind === "structure") return structure(p.source, p.alt || term, p.credit, p.licence);
    if (p.type === "pubchem" && p.id) return structure(`CID ${p.id}`, term);
    return null;
  }
  if (c.image) {
    const thumb = Object.values(images).find((i) => i.thumb === c.image && i.credit === c.imageCredit) || Object.values(images).find((i) => i.thumb === c.image);
    return { kind: "image", src: c.image, alt: term, credit: text(c.imageCredit), licence: text(thumb?.license || thumb?.licence), page: text(c.imagePage || thumb?.page) };
  }
  return null;
}

/** Remove working notes that must not reach a reader, and turn {{id}} markers into plain words. */
function reader(s, refs) {
  return text(s)
    .replace(/\{\{([^}|]+)(?:\|([^}]*))?\}\}/g, (_, a, b) => { refs.push(a.trim()); return (b || a).trim().replace(/-/g, " "); })
    .replace(/\s*\([^()]*(?:not cited|NOT READ|UNVERIFIED|[Uu]nverified)[^()]*\)/g, "")
    // nutrient-card source numbers, e.g. "(iron s3)", and sentences that are a writer's note on what was not read
    .replace(/\s*\((?:[a-z0-9-]+ )?s\d{1,2}(?:\s*[;,]\s*(?:[a-z0-9-]+ )?s\d{1,2})*\)/g, "")
    .split(/(?<=[.!?])\s+/)
    .filter((x) => !/FULL sources|in the record I read|^Not stated in/i.test(x))
    .join(" ")
    .trim();
}

/** Any source card -> the one schema. `terms` and `unresolved` are resolved after the merge. */
function normalize(c) {
  const inner = c.card && typeof c.card === "object" ? c.card : {};
  let term = text(c.term);
  const extra = [];
  const paren = term.match(/^(.*?)\s*\(([^)]*)\)$/);
  if (paren) { term = paren[1]; // "Over (cricket)": a bracketed everyday word says which sense, it is not another name
  if (paren[2].split(/\s+/).length <= 2 && !COMMON.has(paren[2].toLowerCase())) extra.push(paren[2]); }
  if (/^[a-z]+( [a-z]+)*$/.test(term)) term = term[0].toUpperCase() + term.slice(1);
  if (c.term === "pka") term = "pKa";
  term = TERM[slug(c.id)] || term;
  const refs = arr(c.terms).slice();
  for (const h of arr(c.hard_words).concat(arr(c.hard_terms))) refs.push(typeof h === "string" ? h.replace(/\s*\(.*\)$/, "") : h.id || h.term || h.word);
  let how = reader(c.how || c.mechanism || inner.mechanism, refs);
  if (c.mechanism_status === "not stated" || /^not stated/i.test(how)) how = "";
  const sources = [];
  for (const s of arr(c.sources || inner.sources || c.src || c.source)) {
    if (!s || typeof s !== "object") continue;
    const href = s.href || s.url || (s.pmcid && `https://pmc.ncbi.nlm.nih.gov/articles/${s.pmcid}/`);
    const read = text(s.read || s.readMethod || s.read_method || s.method);
    if (!href || !okHref(href) || /^NOT READ/i.test(read)) continue;
    const quote = text(s.quote || s.passage || s.passage_quoted);
    sources.push({ label: text(s.label || s.title) || new URL(href).hostname.replace(/^www\./, ""), href, ...(read && { read }), ...(quote && { quote }) });
  }
  let links = arr(c.links).filter((l) => l?.label && okHref(l.href)).map((l) => ({ label: l.label, href: l.href }));
  if (!links.length) links = [...new Map(sources.map((s) => [s.href, { label: s.label, href: s.href }])).values()].slice(0, 2);
  const rawKind = c.kind || "body";
  const flag = text(c.flag) || text(c.care) || (c.care_line === true || CARE_KINDS.has(rawKind) ? CARE : "");
  const out = {
    id: slug(c.id), term, aliases: [...new Set([...arr(c.aliases), ...extra].map((a) => text(a).replace(/\s*\(see [^)]*\)$/, "")).filter(Boolean))],
    kind: KINDS.has(rawKind) ? rawKind : KIND_MAP[rawKind] || "body",
    short: reader(c.short, refs),
    why: reader(c.why || c.why_it_matters || inner.why, refs),
    connotation: reader(c.connotation, refs),
    how,
    elsewhere: reader(c.elsewhere || c.where_else || inner.elsewhere, refs),
    terms: [...new Set(refs.filter(Boolean))],
    sources, links,
    picture: picture(c, term),
    flag,
    unresolved: arr(c.unresolved || inner.unresolved),
    say: text(c.say), figure: text(c.figure),
    ...(c.depth && typeof c.depth === "object" && { depth: c.depth }),
  };
  for (const [k, v] of Object.entries(out)) if (v === null || v === "" || (Array.isArray(v) && !v.length && !["aliases", "links"].includes(k))) delete out[k];
  return out;
}

// ---------------------------------------------------------------- sources
function emit(file, source, cards, held = []) {
  writeJson(at("src/content/terms", file), { version: 1, source, entries: cards.filter((c) => c.short || c.aliasOf).map((c) => ({ ...normalize(c), ...(c.aliasOf && { aliasOf: c.aliasOf }) })), held: [...held, ...cards.filter((c) => !c.short && !c.aliasOf).map((c) => ({ id: c.id, why: "no short line" }))] });
}
const skipped = [];

const live = tryJson(at("src/content/glossary.json"));
if (live) emit("10-glossary.json", "src/content/glossary.json (live)", live.entries);

// the live science entries (src/glossary/science.json): cards of their own, plus extra spellings for live cards
{
  const sci = tryJson(at("src/glossary/science.json"));
  if (sci && live) {
    const byId = new Map(live.entries.map((e) => [e.id, e]));
    const extra = Object.entries(sci.extra || {}).filter(([id]) => byId.has(id)).map(([id, aliases]) => ({ id, aliasOf: id, term: byId.get(id).term, aliases }));
    emit("11-science.json", "src/glossary/science.json (live)", [...sci.entries, ...extra]);
  }
}
// molecule cards (molecules/*.json, written to the relish-depth FORMAT.md): the term-card keys plus `depth`
{
  const dir = at("molecules");
  const fix = (m) => (m && m.src && !/^(https?:|\/)/.test(m.src) ? { ...m, src: "/terms/" + m.src } : m);
  const cards = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort().map((x) => readJson(path.join(dir, x))) : [];
  for (const c of cards) {
    c.picture = fix(c.picture);
    for (const l of c.depth?.layers || []) l.media = arr(l.media).map(fix);
  }
  if (cards.length) emit("15-molecules.json", "molecules/*.json (relish-molecules, second-read)", cards);
  if (fs.existsSync(path.join(dir, "media"))) fs.cpSync(path.join(dir, "media"), at("public/terms/media"), { recursive: true });
}

for (const [n, name] of [["20", "lipids"], ["21", "cells"], ["22", "pathways"]]) {
  const file = `${TEMP}/relish-atlas/cards/cards-${name}.json`;
  const cards = tryJson(file);
  if (!cards) { skipped.push(file); continue; }
  const checkFile = `${TEMP}/relish-atlas/cards/check-${name}.json`;
  const check = new Map((tryJson(checkFile)?.cards || []).map((c) => [c.id, String(c.verdict).toLowerCase()]));
  const ok = [], held = [];
  for (const c of cards) {
    const v = check.get(c.id);
    if (c.checkedBy || v === "ok") ok.push(c);
    else if (v === "drop") continue; // checker: duplicate of a better card elsewhere
    else held.push({ id: c.id, why: v === "fix" ? "second reader asked for fixes that are not applied yet" : "no second-reader check" });
  }
  emit(`${n}-atlas-${name}.json`, `relish-atlas cards-${name}.json`, ok, held);
}

const cwFile = `${TEMP}/relish-cardwave/wt2/src/content/glossary-cardwave.json`;
const cw = tryJson(cwFile);
if (cw) emit("30-cardwave.json", "relish-cardwave glossary-cardwave.json", cw.entries.filter((c) => c.check), cw.entries.filter((c) => !c.check).map((c) => ({ id: c.id, why: "no second-reader check" })));
else skipped.push(cwFile);

// relish-refcards, with checks/term-evidence-second-read.md applied
{
  const cards = [], held = [];
  const secondRead = tryJson(`${TEMP}/relish-refcards/checks/second-read.json`); // optional, not used yet
  const notes = fs.existsSync(`${TEMP}/relish-refcards/checks/term-evidence-second-read.md`) ? fs.readFileSync(`${TEMP}/relish-refcards/checks/term-evidence-second-read.md`, "utf8") : "";
  for (const batch of ["A", "B", "C"]) {
    const file = `${TEMP}/relish-refcards/units/term-evidence-${batch}.json`;
    const d = tryJson(file);
    if (!d) { skipped.push(file); continue; }
    for (const [id, v] of Object.entries(d)) {
      if (id === "//") continue;
      if (!notes.includes(`| ${id} |`) && !secondRead) { held.push({ id, why: "no second-reader check" }); continue; }
      if (id === "europe-pmc") { held.push({ id, why: "second reader: source unreadable (bot check), claim not supported" }); continue; }
      const src = typeof v.source === "string" ? (v.source.match(/https?:\/\/[^\s),;]+/g) || []).slice(-1).map((u) => ({ href: u.replace(/\.$/, ""), read: (v.source.match(/Read method:\s*(\w+)/) || [])[1], quote: v.quote })) : arr(v.source).map((s, i) => ({ ...s, quote: i ? "" : v.quote }));
      const c = { ...v, id, sources: src, source: undefined, picture: null };
      if (id === "efsa" || id === "cochrane") c.mechanism = ""; // mechanism not supported by the page read
      if (id === "fooddata-central") for (const s of src) delete s.quote; // quote belongs to an unclear panel
      if (v.alias_of) c.aliasOf = v.alias_of;
      cards.push(c);
    }
  }
  if (cards.length) emit("40-refcards.json", "relish-refcards term-evidence units", cards, held);
}

// relish-nutrition-kg: a cards-N.json counts once its check-N.md exists
{
  const dir = `${TEMP}/relish-nutrition-kg/glossary-slice`;
  const cards = [], held = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => /^cards-\d+\.json$/.test(x)).sort() : []) {
    const d = tryJson(`${dir}/${f}`);
    if (!d) continue;
    const list = arr(d.entries || d);
    if (fs.existsSync(`${dir}/${f.replace("cards", "check").replace(".json", ".md")}`)) cards.push(...list);
    else held.push(...list.map((c) => ({ id: c.id, why: `${f} has no second-reader check yet` })));
  }
  if (cards.length || held.length) emit("50-nutrition-kg.json", "relish-nutrition-kg glossary-slice", cards, held);
  else skipped.push(dir);
}

// relish-move-sleep: the committed head of its branch (live on its preview)
let quiet = null;
{
  const main = gitJson("src/content/glossary.json");
  if (main) emit("60-move-sleep.json", `${MOVE_REF} src/content/glossary.json`, main.entries);
  else skipped.push(`${MOVE_REF}:src/content/glossary.json`);
  const sci = gitJson("src/glossary/science.json");
  if (sci) {
    const byId = new Map((main?.entries || []).map((e) => [e.id, e]));
    const extra = Object.entries(sci.extra || {}).filter(([id]) => byId.has(id)).map(([id, aliases]) => ({ id, aliasOf: id, term: byId.get(id).term, aliases }));
    emit("61-move-sleep-science.json", `${MOVE_REF} src/glossary/science.json`, [...sci.entries, ...extra]);
  }
  const q = gitJson("src/glossary/quiet.json");
  if (q) {
    const skipCards = {};
    for (const line of (git("grep", "-l", "skipCards", MOVE_REF, "--", "src/articles/content") || "").split("\n").filter(Boolean)) {
      const file = line.slice(MOVE_REF.length + 1);
      const a = gitJson(file);
      if (a?.skipCards?.length) skipCards[path.basename(file, ".json")] = a.skipCards;
    }
    quiet = { ...q, skipCards };
  }
}

// relish-nutrient-cards glossary slices: a card needs at least one passage found word for word in its nutrient card
{
  const dir = `${TEMP}/relish-nutrient-cards/deliver/glossary-slices`;
  const nutrient = new Map();
  const nutrientCard = (name) => {
    if (!nutrient.has(name)) {
      const d = tryJson(`${TEMP}/relish-nutrient-cards/deliver/${name}.json`);
      nutrient.set(name, d && { text: JSON.stringify(d), sources: new Map(arr(d.sources).map((s) => [s.id, s])) });
    }
    return nutrient.get(name);
  };
  const byId = new Map();
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => /-out\.json$/.test(x)).sort() : [];
  for (const f of files) for (const e of tryJson(`${dir}/${f}`) || []) byId.set(e.id, e); // later waves replace earlier ones
  const cards = [], held = [];
  for (const e of byId.values()) {
    const sources = [];
    for (const s of arr(e.sources)) {
      const card = s.passage && nutrientCard(s.card), ref = card?.sources.get(s.source);
      if (ref && card.text.includes(JSON.stringify(s.passage).slice(1, -1))) sources.push({ label: ref.title, href: ref.url, read: ref.read, quote: s.passage });
    }
    if (sources.length) cards.push({ ...e, sources });
    else held.push({ id: e.id, why: "no verified passage" });
  }
  if (files.length) emit("70-nutrient-slices.json", "relish-nutrient-cards glossary-slices", cards, held);
  else skipped.push(dir);
}

// second-read term cards and aliases (scripts/glossary-terms/wave/*.checked.json)
{
  const dir = at("scripts/glossary-terms/wave");
  // The readable name of each id comes from the TRACKED term files, never from public/terms/cards (gitignored output of
  // this same script). Reading that output made the result depend on whether a previous build had run (1 Jan 2027).
  const trackedTerm = new Map();
  // first: the names already committed in this file (last build's output), so a rebuild keeps them
  const prev = tryJson(at("src/content/terms", "80-wave.json"));
  for (const e of (Array.isArray(prev) ? prev : (prev?.entries || []))) if (e?.id && e.term && !trackedTerm.has(e.id)) trackedTerm.set(e.id, e.term);
  for (const f of fs.readdirSync(at("src/content/terms")).filter((x) => x.endsWith(".json") && x !== "80-wave.json").sort()) {
    const raw = tryJson(at("src/content/terms", f));
    const rows = Array.isArray(raw) ? raw : (raw?.entries || []);
    for (const e of rows) if (e?.id && e.term && !trackedTerm.has(e.id)) trackedTerm.set(e.id, e.term);
  }
  const cards = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith(".checked.json")).sort() : []) {
    for (const c of tryJson(path.join(dir, f)) || []) {
      // an alias row has no short line: it points at an existing card, so it carries that card's id and name
      if (c.short) cards.push(c);
      else cards.push({ id: c.id, aliasOf: c.id, term: trackedTerm.get(c.id) || c.id, aliases: c.aliases });
    }
  }
  if (cards.length) emit("80-wave.json", "scripts/glossary-terms/wave/*.checked.json", cards);
}

// ---------------------------------------------------------------- merge
const store = new Map(); // id -> card
const idOf = new Map(); // any source id (or "source:id") -> store id
const byName = new Map(); // norm(term) -> store id
const conflicts = [];
const held = [];
const perSource = [];
const FIELDS = ["short", "why", "connotation", "how", "elsewhere", "picture", "flag", "say", "figure", "depth", "example", "not"];
const pendingAlias = [];

const termsDir = at("src/content/terms");
for (const file of fs.readdirSync(termsDir).filter((f) => f.endsWith(".json")).sort()) {
  const d = tryJson(path.join(termsDir, file));
  if (!d) continue;
  const src = file.replace(/\.json$/, "");
  const raw = Array.isArray(d) ? d : d.entries || d.cards || [];
  const own = file.startsWith("00-") ? raw.map((c) => ({ ...normalize(c), ...(c.aliasOf && { aliasOf: c.aliasOf }) })) : raw;
  held.push(...arr(d.held).map((h) => ({ source: src, ...h })));
  let added = 0;
  for (const c of own) {
    if (c.aliasOf) { pendingAlias.push([src, c]); continue; }
    let id = DIFFERENT[`${src}:${c.id}`] || SAME[c.id] || c.id;
    if (!DIFFERENT[`${src}:${c.id}`] && !store.has(id)) id = byName.get(norm(c.term)) || id;
    if (id !== c.id) idOf.set(`${src}:${c.id}`, id);
    if (DIFFERENT[`${src}:${c.id}`]) conflicts.push({ type: "same id, two meanings", id: c.id, kept: c.id, moved: id, source: src });
    else if (id !== c.id) idOf.set(c.id, id);
    const cur = store.get(id);
    if (!cur) {
      store.set(id, { ...c, id, from: [src] });
      if (!byName.has(norm(c.term))) byName.set(norm(c.term), id);
      added++;
      continue;
    }
    cur.from.push(src);
    for (const k of FIELDS) if (!cur[k] && c[k]) cur[k] = c[k];
    cur.aliases = [...cur.aliases, c.term, ...c.aliases];
    for (const k of ["terms", "unresolved"]) if (c[k]) cur[k] = [...new Set([...(cur[k] || []), ...c[k]])];
    for (const k of ["sources", "links"]) if (c[k]?.length) cur[k] = [...new Map([...(cur[k] || []), ...c[k]].map((x) => [x.href, x])).values()].slice(0, k === "links" ? 4 : 8);
  }
  perSource.push({ source: src, cards: own.length, newIds: added });
}
const resolveId = (x) => idOf.get(x) || SAME[x] || x;
for (const [src, c] of pendingAlias) { // cards that only add spellings (or missing fields) to an existing id
  const cur = store.get(resolveId(c.aliasOf));
  if (!cur) { held.push({ source: src, id: c.id, why: `alias of ${c.aliasOf}, which has no card` }); continue; }
  cur.aliases = [...cur.aliases, ...(norm(c.term) === norm(cur.term) ? [c.term] : []), ...c.aliases];
  for (const k of FIELDS) if (!cur[k] && c[k]) cur[k] = c[k];
  idOf.set(c.id, cur.id);
}

for (const [id, bad] of Object.entries(NOT_ALIAS)) { const e = store.get(resolveId(id)); if (e) e.aliases = e.aliases.filter((f) => !bad.includes(f.toLowerCase()) && !bad.includes("=" + f)); }

// one owner per form: FORM_OWNER, else a card's own name beats another card's alias, else source priority
const quietWords = new Set([...(quiet?.words || tryJson(at("src/glossary/quiet.json"))?.words || []), ...AMBIGUOUS].map((w) => w.toLowerCase()));
const claims = new Map(); // lowercased form -> [{ id, spellings, isTerm }]
for (const e of store.values()) {
  for (const [i, f] of [e.term, ...e.aliases].entries()) {
    const k = f.toLowerCase();
    if (f.length < 2 || quietWords.has(k)) continue;
    let list = claims.get(k);
    if (!list) claims.set(k, (list = []));
    let c = list.find((x) => x.id === e.id);
    if (!c) list.push((c = { id: e.id, spellings: new Set(), isTerm: false }));
    c.spellings.add(f);
    if (i === 0) c.isTerm = true;
  }
}
const forms = new Map(); // id -> [spellings]
for (const [k, list] of claims) {
  const win = list.find((c) => c.id === resolveId(FORM_OWNER[k])) || list.find((c) => c.isTerm) || list[0];
  if (list.length > 1) conflicts.push({ type: "one form, two meanings", form: k, kept: win.id, dropped: list.filter((c) => c !== win).map((c) => c.id) });
  if (!forms.has(win.id)) forms.set(win.id, []);
  forms.get(win.id).push(...win.spellings);
}

// "how it works" lines: only those a second reader passed (scripts/glossary-terms/how/*.checked.json); never overwrites
const howDir = at("scripts/glossary-terms/how");
for (const f of fs.existsSync(howDir) ? fs.readdirSync(howDir).filter((x) => x.endsWith(".checked.json")).sort() : []) {
  for (const h of tryJson(path.join(howDir, f)) || []) {
    const cur = store.get(resolveId(h.id));
    if (!cur || cur.how || !h.how || !["pass", "fixed"].includes(h.verdict)) continue;
    cur.how = h.how;
    cur.sources = [...(cur.sources || []), ...(h.sources || []).map((x) => ({ label: x.label, href: x.href || x.url, read: x.read, quote: x.quote }))];
  }
}
// molecule pictures (PubChem structures in public/structures), only for cards that have no picture
for (const p of tryJson(at("scripts/glossary-terms/pictures.json")) || []) {
  const cur = store.get(p.id);
  if (cur && !cur.picture) cur.picture = p.picture;
}
// no dead ends: a card with nothing to go on to offers its first source
for (const e of store.values()) {
  const first = (e.sources || []).find((x) => x.href);
  if (!e.links?.length && !e.terms?.length && first) e.links = [{ label: first.label || "Source", href: first.href }];
}
// the judged sense of each single word per card ("always" needs no rule); later files override earlier ones
const judged = new Map();
for (const r of readSenses(at0("senses"))) {
  const rule = ruleOf(r.decision), key = `${r.word}\t${resolveId(r.id)}`;
  if (rule) judged.set(key, rule); else judged.delete(key);
}
const senseById = new Map(); // id -> { word as written on the page, lowercased: rule }
for (const [key, rule] of judged) { const [word, id] = key.split("\t"); if (!senseById.has(id)) senseById.set(id, {}); senseById.get(id)[word] = rule; }
const formId = new Map([...forms].flatMap(([id, fs_]) => fs_.map((f) => [norm(f), id])));
const outDir = at("public/terms/cards");
fs.rmSync(outDir, { recursive: true, force: true });
const index = [], needHow = [], refCount = new Map();
for (const e of store.values()) {
  const mine = forms.get(e.id) || [];
  e.aliases = mine.filter((f) => f !== e.term);
  const terms = [], missing = [];
  for (const r of e.terms || []) {
    const id = store.has(resolveId(r)) ? resolveId(r) : formId.get(norm(r)) || formId.get(norm(String(r).replace(/-/g, " ")));
    if (!id) missing.push(String(r));
    else if (id !== e.id && !terms.includes(id)) terms.push(id);
  }
  e.terms = terms;
  e.unresolved = [...new Set([...(e.unresolved || []), ...missing])];
  for (const t of terms) refCount.set(t, (refCount.get(t) || 0) + 1);
}
// [[id|words]] marks inside depth layers: point at the id the store ended up with; a mark with no card becomes plain words
const noCard = [];
const marks = (s, owner) => String(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => {
  const r = resolveId(id.trim());
  const to = store.has(r) && forms.has(r) ? r : formId.get(norm(id.replace(/-/g, " "))) || (label && formId.get(norm(label)));
  if (to) return `[[${to}|${label || id.replace(/-/g, " ")}]]`;
  noCard.push({ card: owner, id, words: label || id });
  return label || id.replace(/-/g, " ");
});
for (const e of store.values()) {
  if (!e.depth) continue;
  e.depth = JSON.parse(JSON.stringify(e.depth));
  for (const l of e.depth.layers || []) { if (l.skim) l.skim = marks(l.skim, e.id); l.body = arr(l.body).map((p) => marks(p, e.id)); }
  for (const n of e.depth.notKnown || []) if (n.text) n.text = marks(n.text, e.id);
}
writeJson(at("scripts/glossary-terms/out/marks-without-card.json"), noCard);
// card text rewritten so it reads on any page (text-fixes.json: whole strings, old -> new, per card)
const textFixes = new Map();
for (const f of tryJson(at0("text-fixes.json")) || []) { if (!textFixes.has(f.id)) textFixes.set(f.id, new Map()); textFixes.get(f.id).set(f.old, f.new); }
let unusedFixes = [...textFixes.values()].reduce((n, m) => n + m.size, 0);
const used = new Set();
const fixText = (v, m, id) => {
  if (typeof v === "string") { if (!m.has(v)) return v; used.add(`${id}\t${v}`); return m.get(v); }
  if (Array.isArray(v)) return v.map((x) => fixText(x, m, id));
  return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "sources" || k === "links" ? x : fixText(x, m, id)])) : v;
};
for (const e of [...store.values()].sort((a, b) => a.id.localeCompare(b.id))) {
  const { from, ...rest } = e;
  const card = textFixes.has(e.id) ? fixText(rest, textFixes.get(e.id), e.id) : rest;
  for (const k of ["terms", "unresolved", "sources"]) if (!card[k]?.length) delete card[k];
  card.links ||= [];
  if (from.some((x) => /^1[01]-/.test(x))) card.listed = true; // also on /glossary
  writeJson(path.join(outDir, `${e.id}.json`), card, 0);
  if (forms.has(e.id)) {
    const senses = senseById.get(e.id);
    index.push({ id: e.id, forms: forms.get(e.id), kind: e.kind, ...(senses && { senses }) });
  }
  else held.push({ source: from[0], id: e.id, why: "every spelling belongs to another card or is quieted" });
  if (!card.how) needHow.push(e);
}
if (used.size < unusedFixes) console.log(`warn: ${unusedFixes - used.size} text fix(es) no longer match their card`);
const movedIds = Object.fromEntries([...idOf].filter(([k, v]) => !k.includes(":") && k !== v && store.has(v) && !store.has(k)));
writeJson(at("public/terms/index.json"), { version: 1, entries: index, moved: movedIds }, 0);

// need-how, ranked: how often other cards point at it, then how many sources carry it, body and nutrient first
const rank = (e) => (refCount.get(e.id) || 0) * 10 + new Set(e.from).size + ({ body: 0.5, nutrient: 0.5, evidence: 0.3, food: 0.2 }[e.kind] || 0);
writeJson(at("scripts/glossary-terms/need-how.json"), needHow.sort((a, b) => rank(b) - rank(a) || a.id.localeCompare(b.id)).map((e) => e.id));
writeJson(at("scripts/glossary-terms/conflicts.json"), conflicts);
writeJson(at("scripts/glossary-terms/held.json"), held);
if (quiet) {
  for (const [page, ids] of Object.entries(quiet.skipCards)) quiet.skipCards[page] = [...new Set(ids.map(resolveId))];
  writeJson(at("src/glossary/quiet.json"), quiet);
}

if (!process.argv.includes('--quiet')) console.table(perSource);
for (const s of skipped) console.log(`skipped (missing): ${s}`);
console.log(`${store.size} cards, ${index.length} indexed, ${claims.size} forms, ${conflicts.length} conflicts, ${held.length} held, ${needHow.length} without "how", ${droppedLinks} internal links dropped (article not on this branch)`);
