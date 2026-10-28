#!/usr/bin/env node
// Checks src/content/glossary.json: schema, unique ids and forms, internal links resolve (article slugs, routes,
// atlas plates / nutrients), images exist (public/ files or src/atlas/data/images.json thumbs with their credit),
// banned words absent, and (unless --offline) every external link responds.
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

const { entries } = JSON.parse(read("src/content/glossary.json"));
const images = JSON.parse(read("src/atlas/data/images.json"));
const thumbs = new Map(); // one thumb can serve several images.json keys (Dal and Lentil share one)
for (const i of Object.values(images)) thumbs.set(i.thumb, [...(thumbs.get(i.thumb) || []), i]);
const slugs = new Set(fs.readdirSync(path.join(ROOT, "src/articles/content")).map((f) => f.replace(/\.json$/, "")));
const routes = new Set([...read("src/App.jsx").matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((p) => !p.includes(":")));
const sections = read("src/atlas/chat/sections.js");
const plateIds = new Set([...sections.split("export const NUTRIENTS")[0].matchAll(/\["([a-z0-9-]+)", "[IVXL]+"/g)].map((m) => m[1]));
const nutrientIds = new Set([...sections.split("export const NUTRIENTS")[1].split("export const PLATE_IDS")[0].matchAll(/\["([a-z0-9-]+)",/g)].map((m) => m[1]));

const KINDS = new Set(["nutrient", "body", "evidence", "food", "habit", "culture"]);
const KEYS = new Set(["id", "term", "aliases", "say", "kind", "short", "connotation", "image", "imageCredit", "imagePage", "links"]);
const words = (s) => (String(s).match(/\S+/g) || []).length;
// banned food language (CLAUDE.md hard rules). "superfood" is allowed only in a sentence that calls it marketing.
const BANNED = [/\bclean(s|se|sing)?\b/i, /\bcheat(s|ing)?\b/i, /\bdetox\w*/i, /\bguilt[- ]free\b/i, /\bcalorie count/i];
const SUPPLEMENT_REC = /\b(take|try|start|buy|use)\b[^.]{0,40}\b(supplement|capsule|pill|tablet|powder)s?\b/i;

const ids = new Set();
const forms = new Map();
const external = [];
for (const e of entries) {
  const id = e.id || "(no id)";
  for (const k of Object.keys(e)) if (!KEYS.has(k)) err(id, `unknown key "${k}"`);
  if (!/^[a-z0-9-]+$/.test(e.id || "")) err(id, "id must be kebab-case");
  if (ids.has(e.id)) err(id, "duplicate id");
  ids.add(e.id);
  for (const k of ["term", "short", "connotation"]) if (typeof e[k] !== "string" || !e[k].trim()) err(id, `missing ${k}`);
  if (!KINDS.has(e.kind)) err(id, `bad kind "${e.kind}"`);
  if (!Array.isArray(e.aliases)) err(id, "aliases must be an array");
  if (words(e.short) > 20) err(id, `short is ${words(e.short)} words (max 20)`);
  if (words(e.connotation) > 30) err(id, `connotation is ${words(e.connotation)} words (max 30)`);
  for (const f of [e.term, ...(e.aliases || [])]) {
    const k = String(f).toLowerCase();
    if (forms.has(k) && forms.get(k) !== e.id) err(id, `form "${f}" also used by ${forms.get(k)}`);
    else if (forms.has(k)) warns.push(`${id}: form "${f}" repeated`);
    forms.set(k, e.id);
  }
  const text = [e.term, e.short, e.connotation, e.say || ""].join(" ");
  for (const re of BANNED) if (re.test(text)) err(id, `banned word ${re}`);
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (/superfood/i.test(sentence) && !/marketing/i.test(sentence)) err(id, "'superfood' used without calling it marketing");
  }
  if (SUPPLEMENT_REC.test(text)) err(id, "reads like a supplement recommendation");
  if (e.image) {
    if (e.image.startsWith("/")) {
      if (!fs.existsSync(path.join(ROOT, "public", e.image))) err(id, `image not in public/: ${e.image}`);
      if (!e.imageCredit) err(id, "image without imageCredit");
    } else {
      const t = thumbs.get(e.image);
      if (!t) err(id, `remote image not from images.json: ${e.image}`);
      else if (!t.some((x) => x.credit === e.imageCredit)) err(id, `imageCredit should be one of ${t.map((x) => `"${x.credit}"`).join(", ")}`);
    }
  }
  if (!Array.isArray(e.links)) { err(id, "links must be an array"); continue; }
  const ext = e.links.filter((l) => !String(l.href).startsWith("/"));
  if (ext.length > 1) err(id, "at most one external link");
  for (const l of e.links) {
    if (!l.label || !l.href) { err(id, "link needs label and href"); continue; }
    if (l.href.startsWith("/")) {
      const [p, hash] = l.href.split("#");
      const art = p.match(/^\/articles\/([a-z0-9-]+)$/);
      if (art) { if (!slugs.has(art[1])) err(id, `no article ${art[1]}`); }
      else if (!routes.has(p)) err(id, `no route ${p}`);
      if (p === "/atlas" && hash) {
        const n = hash.match(/^n=([a-z0-9-]+)$/);
        if (n ? !nutrientIds.has(n[1]) : !plateIds.has(hash)) err(id, `no atlas target #${hash}`);
      }
    } else if (!/^https:\/\//.test(l.href)) err(id, `external link must be https: ${l.href}`);
    else external.push([id, l.href]);
  }
}

if (!OFFLINE) {
  const uniq = [...new Map(external.map(([id, u]) => [u, id])).entries()];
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
  for (const x of uniq) { const h = new URL(x[0]).host; byHost.set(h, [...(byHost.get(h) || []), x]); }
  await Promise.all([...byHost.values()].map(async (list) => { for (const x of list) { await check(x); await sleep(300); } }));
  console.log(`checked ${uniq.length} external links`);
}

const byKind = {};
for (const e of entries) byKind[e.kind] = (byKind[e.kind] || 0) + 1;
console.log(`${entries.length} entries`, byKind);
for (const w of warns) console.log("warn:", w);
for (const e of errors) console.log("ERROR:", e);
console.log(errors.length ? `${errors.length} error(s)` : "0 errors");
process.exit(errors.length ? 1 : 0);
