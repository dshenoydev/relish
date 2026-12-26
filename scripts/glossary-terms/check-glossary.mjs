#!/usr/bin/env node
// Checks the merged term store (public/terms/index.json + public/terms/cards/<id>.json, built by build-store.mjs):
// schema, unique ids and spellings, one card per index entry, inner terms resolve, internal links resolve
// (article slugs, routes, atlas plates / nutrients), pictures carry a source and a credit, banned words, and
// (unless --offline) every external link responds.
//   node scripts/glossary/check-glossary.mjs [--offline]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const OFFLINE = process.argv.includes("--offline");
const errors = [];
const warns = [];
const err = (id, m) => errors.push(`${id}: ${m}`);
const warn = (kind, id) => warns.push([kind, id]);

const { version, entries } = JSON.parse(read("public/terms/index.json"));
const slugs = new Set(fs.readdirSync(path.join(ROOT, "src/articles/content")).map((f) => f.replace(/\.json$/, "")));
const routes = new Set([...read("src/App.jsx").matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((p) => !p.includes(":")));
const sections = read("src/atlas/chat/sections.js");
const plateIds = new Set([...sections.split("export const NUTRIENTS")[0].matchAll(/\["([a-z0-9-]+)", "[IVXL]+"/g)].map((m) => m[1]));
const nutrientIds = new Set([...sections.split("export const NUTRIENTS")[1].split("export const PLATE_IDS")[0].matchAll(/\["([a-z0-9-]+)",/g)].map((m) => m[1]));

const KINDS = new Set(["nutrient", "body", "evidence", "food", "habit", "culture"]);
const KEYS = new Set(["id", "term", "aliases", "kind", "short", "why", "connotation", "how", "elsewhere", "terms", "sources", "links", "picture", "flag", "unresolved"]);
const PIC_KEYS = new Set(["kind", "src", "alt", "credit", "licence", "page", "parts"]);
const words = (s) => (String(s).match(/\S+/g) || []).length;
// banned food language (CLAUDE.md hard rules): a warning here, because a card may have to name the word it explains
const BANNED = [/\bclean(s|se|sing)?\b/i, /\bcheat(s|ing)?\b/i, /\bdetox\w*/i, /\bguilt[- ]free\b/i, /\bcalorie count/i];
const SUPPLEMENT_REC = /\b(take|try|start|buy)\b[^.]{0,40}\b(supplement|capsule|pill|tablet|powder)s?\b/i;

if (version !== 1) err("index", "version must be 1");
const ids = new Set();
const forms = new Map();
for (const x of entries) {
  if (!/^[a-z0-9-]+$/.test(x.id || "")) err(x.id, "id must be kebab-case");
  if (ids.has(x.id)) err(x.id, "duplicate id");
  ids.add(x.id);
  if (!KINDS.has(x.kind)) err(x.id, `bad kind "${x.kind}"`);
  if (!Array.isArray(x.forms) || !x.forms.length) err(x.id, "index entry has no forms");
  for (const f of x.forms || []) {
    const k = f.toLowerCase();
    if (forms.has(k) && forms.get(k) !== x.id) err(x.id, `form "${f}" also used by ${forms.get(k)}`);
    forms.set(k, x.id);
  }
}

const onDisk = new Set(fs.readdirSync(path.join(ROOT, "public/terms/cards")).map((f) => f.replace(/\.json$/, "")));
for (const id of ids) if (!onDisk.has(id)) err(id, "indexed but has no card file");

const external = new Map(); // url -> first card using it
const byKind = {};
for (const id of onDisk) {
  const e = JSON.parse(read(`public/terms/cards/${id}.json`));
  if (e.id !== id) err(id, `file name and id differ (${e.id})`);
  if (!ids.has(id)) warn("card file with no index entry (no spelling of its own)", id);
  byKind[e.kind] = (byKind[e.kind] || 0) + 1;
  for (const k of Object.keys(e)) if (!KEYS.has(k)) err(id, `unknown key "${k}"`);
  for (const k of ["term", "short"]) if (typeof e[k] !== "string" || !e[k].trim()) err(id, `missing ${k}`);
  if (!KINDS.has(e.kind)) err(id, `bad kind "${e.kind}"`);
  if (!Array.isArray(e.aliases)) err(id, "aliases must be an array");
  if (words(e.short) > 30) warn("short line over 30 words", id);
  for (const t of e.terms || []) if (!onDisk.has(t)) err(id, `inner term has no card: ${t}`);
  const text = [e.term, e.short, e.why, e.connotation, e.how, e.elsewhere].filter(Boolean).join(" ");
  if (/\{\{|\}\}/.test(text)) err(id, "unrendered {{marker}}");
  for (const re of BANNED) if (re.test(text)) warn(`banned word ${re}`, id);
  if (SUPPLEMENT_REC.test(text)) warn("may read like a supplement recommendation", id);
  const pic = e.picture;
  if (pic) {
    for (const k of Object.keys(pic)) if (!PIC_KEYS.has(k)) err(id, `unknown picture key "${k}"`);
    for (const k of ["kind", "src", "alt"]) if (!pic[k]) err(id, `picture without ${k}`);
    if (!pic.credit) err(id, "picture without credit");
    if (!pic.licence) warn("picture without licence", id);
    if (String(pic.src).startsWith("/") && !fs.existsSync(path.join(ROOT, "public", pic.src))) err(id, `picture not in public/: ${pic.src}`);
  }
  if (!Array.isArray(e.links)) { err(id, "links must be an array"); continue; }
  for (const l of [...e.links, ...(e.sources || [])]) {
    if (!l.label || !l.href) { err(id, "link needs label and href"); continue; }
    if (l.href.startsWith("/")) {
      const [p, hash] = l.href.split("#");
      const art = p.match(/^\/articles\/([a-z0-9-]+)$/);
      if (art) { if (!slugs.has(art[1])) err(id, `no article ${art[1]}`); }
      else if (!routes.has(p) && !/^\/(nutrients|foods|cells|pathways|deep)\//.test(p)) err(id, `no route ${p}`);
      if (p === "/atlas" && hash) {
        const n = hash.match(/^n=([a-z0-9-]+)$/);
        if (n ? !nutrientIds.has(n[1]) : !plateIds.has(hash)) err(id, `no atlas target #${hash}`);
      }
    } else if (/^http:\/\//.test(l.href)) warn("http link, not https", id);
    else if (!/^https:\/\//.test(l.href)) err(id, `bad link: ${l.href}`);
    else if (!external.has(l.href)) external.set(l.href, id);
  }
}

if (!OFFLINE) {
  const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // Some sites (NIH ODS) refuse Node's fetch by TLS fingerprint but serve browsers and curl; fall back to curl on 403.
  const viaCurl = (u) => {
    try {
      return Number(execFileSync("curl", ["-s", "-L", "-m", "20", "-o", process.platform === "win32" ? "NUL" : "/dev/null",
        "-w", "%{http_code}", "-A", UA, u], { encoding: "utf8" }).trim());
    } catch { return 0; }
  };
  const check = async ([u, id]) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(u, { redirect: "follow", headers: { "user-agent": UA, accept: "text/html,*/*" }, signal: AbortSignal.timeout(20000) });
        if (res.ok) return;
        if (res.status === 403) { const c = viaCurl(u); if (c >= 200 && c < 400) return; }
        if (attempt === 2) err(id, `HTTP ${res.status} ${u}`);
      } catch (x) { if (attempt === 2) err(id, `fetch failed (${x.name}) ${u}`); }
      await sleep(1500 * (attempt + 1));
    }
  };
  // one request at a time per host (some government sites rate-limit bursts), hosts in parallel
  const byHost = new Map();
  for (const x of external) { const h = new URL(x[0]).host; byHost.set(h, [...(byHost.get(h) || []), x]); }
  await Promise.all([...byHost.values()].map(async (list) => { for (const x of list) { await check(x); await sleep(300); } }));
  console.log(`checked ${external.size} external links`);
}

console.log(`${onDisk.size} cards, ${ids.size} indexed, ${forms.size} forms`, byKind);
const grouped = new Map();
for (const [k, id] of warns) grouped.set(k, [...(grouped.get(k) || []), id]);
for (const [k, list] of grouped) console.log(`warn: ${k}: ${list.length} (${list.slice(0, 6).join(", ")}${list.length > 6 ? ", ..." : ""})`);
for (const e of errors.slice(0, 80)) console.log("ERROR:", e);
console.log(errors.length ? `${errors.length} error(s)` : "0 errors");
process.exit(errors.length ? 1 : 0);
