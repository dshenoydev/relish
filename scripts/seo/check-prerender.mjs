#!/usr/bin/env node
// Checks the output of scripts/seo/prerender.mjs: every article in src/articles/content has a pre-rendered HTML page
// with a non-empty <h1>, at least one source link, parseable JSON-LD (an Article among it), a canonical link, and a
// markdown twin; and the sitemap and llms.txt both list it. Also checks the non-article pages exist, every released
// nutrient article (src/content/release.json) is pre-rendered and listed, unreleased ones are not, and "/" has a head.
//   node scripts/seo/check-prerender.mjs [--dist <dir>] [--today YYYY-MM-DD]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const i = process.argv.indexOf("--dist");
const DIST = path.resolve(ROOT, i > 0 ? process.argv[i + 1] : "dist");
const errors = [];
const fail = (m) => errors.push(m);
const read = (rel) => { const p = path.join(DIST, rel); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null; };
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const slugs = fs.readdirSync(path.join(ROOT, "src/articles/content")).filter((f) => f.endsWith(".json")).sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/content", f), "utf8")).slug);
const sitemap = read("sitemap.xml") || (fail("sitemap.xml missing"), "");
const llms = read("llms.txt") || (fail("llms.txt missing"), "");
const full = read("llms-full.txt") || (fail("llms-full.txt missing"), "");
const robots = read("robots.txt") || (fail("robots.txt missing"), "");
const sitemapLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1].replace(/&amp;/g, "&")).pathname));
const llmsPaths = new Set([...llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => new URL(m[1]).pathname.replace(/\.md$/, "")));

let ok = 0, sourceLinks = 0, ldBlocks = 0;
for (const slug of slugs) {
  const route = `/articles/${slug}`;
  const html = read(`articles/${slug}.html`);
  const before = errors.length;
  if (!html) { fail(`${slug}: articles/${slug}.html missing`); continue; }
  const root = html.split('<div id="root">')[1] || "";
  const h1 = root.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1 || !strip(h1[1])) fail(`${slug}: empty or missing <h1>`);
  const src = root.split(/<h2>Sources<\/h2>/)[1] || "";
  const links = [...src.matchAll(/<a href="https?:\/\/[^"]+"/g)].length;
  if (links < 1) fail(`${slug}: no source links`);
  sourceLinks += links;
  const lds = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!lds.length) fail(`${slug}: no JSON-LD`);
  const types = [];
  for (const [, j] of lds) { try { types.push(JSON.parse(j)["@type"]); ldBlocks++; } catch (e) { fail(`${slug}: JSON-LD does not parse (${e.message})`); } }
  if (!types.includes("Article")) fail(`${slug}: no Article JSON-LD`);
  if (!types.includes("BreadcrumbList")) fail(`${slug}: no BreadcrumbList JSON-LD`);
  if (!/<link rel="canonical" href="[^"]+\/articles\/[^"]+"/.test(html)) fail(`${slug}: no canonical link`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${slug}: no meta description`);
  if (!/<script type="module"[^>]+src="\/assets\//.test(html)) fail(`${slug}: SPA script tag missing`);
  if ((html.match(/<title>/g) || []).length !== 1) fail(`${slug}: expected exactly one <title>`);
  if (!read(`articles/${slug}.md`)) fail(`${slug}: markdown twin missing`);
  if (!sitemapLocs.has(route)) fail(`${slug}: not in sitemap.xml`);
  if (!llmsPaths.has(route)) fail(`${slug}: not in llms.txt`);
  if (!full.includes(`/articles/${slug}`)) fail(`${slug}: not in llms-full.txt`);
  if (errors.length === before) ok++;
}

// nutrient articles: released ones are pre-rendered and listed; unreleased ones must not leak into the sitemap
const ti = process.argv.indexOf("--today");
const TODAY = (ti > 0 ? process.argv[ti + 1] : null) || process.env.RELEASE_TODAY || new Date().toISOString().slice(0, 10);
const release = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/release.json"), "utf8")).nutrients || [];
let nutOk = 0, nutHidden = 0;
for (const r of release) {
  const route = `/nutrients/${r.id}`;
  if (!(r.date && r.date <= TODAY)) {
    if (sitemapLocs.has(route)) fail(`${r.id}: unreleased (${r.date}) but in sitemap.xml`);
    if (llmsPaths.has(route)) fail(`${r.id}: unreleased (${r.date}) but in llms.txt`);
    if (read(`nutrients/${r.id}.html`)) fail(`${r.id}: unreleased (${r.date}) but nutrients/${r.id}.html exists`);
    nutHidden++;
    continue;
  }
  const before = errors.length;
  const html = read(`nutrients/${r.id}.html`);
  if (!html) { fail(`${r.id}: nutrients/${r.id}.html missing`); continue; }
  const root = html.split('<div id="root">')[1] || "";
  const h1 = root.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1 || !strip(h1[1])) fail(`${r.id}: empty or missing <h1>`);
  if (![...(root.split(/<h2>Sources<\/h2>/)[1] || "").matchAll(/<a href="https?:\/\/[^"]+"/g)].length) fail(`${r.id}: no source links`);
  if (!/<h2>What it does for you<\/h2>/.test(root)) fail(`${r.id}: no "What it does for you" section`);
  const types = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, j]) => { try { return JSON.parse(j)["@type"]; } catch { fail(`${r.id}: JSON-LD does not parse`); return null; } });
  if (!types.includes("Article")) fail(`${r.id}: no Article JSON-LD`);
  if (!new RegExp(`<link rel="canonical" href="[^"]+/nutrients/${r.id}"`).test(html)) fail(`${r.id}: no canonical link`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${r.id}: no meta description`);
  if (!read(`nutrients/${r.id}.md`)) fail(`${r.id}: markdown twin missing`);
  if (!sitemapLocs.has(route)) fail(`${r.id}: not in sitemap.xml`);
  if (!llmsPaths.has(route)) fail(`${r.id}: not in llms.txt`);
  if (errors.length === before) nutOk++;
}

// "/" is index.html: home head + static body, and no canonical (it is also the SPA fallback for every other route)
{
  const html = read("index.html") || (fail("index.html missing"), "");
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail("index.html: no meta description");
  if (/<link rel="canonical"/.test(html)) fail("index.html: has a canonical link (it is the SPA fallback; it must not claim every route is /)");
  const h1 = (html.split('<div id="root">')[1] || "").match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1 || !strip(h1[1])) fail("index.html: no static <h1>");
  if ((html.match(/<title>/g) || []).length !== 1) fail("index.html: expected exactly one <title>");
}

const pages = ["articles", "for", "story", "atlas", "play", "you", "nutrients", "plate", "foods", "diya", "glossary"];
const NOT_IN_SITEMAP = new Set(["story"]); // a client redirect to / in v2
const audiences = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/audiences.json"), "utf8")).audiences.map((a) => `for/${a.id}`);
for (const p of [...pages, ...audiences]) {
  const html = read(`${p}.html`);
  if (!html) { fail(`${p}.html missing`); continue; }
  const h1 = (html.split('<div id="root">')[1] || "").match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1 || !strip(h1[1])) fail(`${p}.html: empty or missing <h1>`);
  if (/This page is being built/.test(html)) fail(`${p}.html: stub text in the static copy`);
  for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j); } catch { fail(`${p}.html: JSON-LD does not parse`); } }
  if (!NOT_IN_SITEMAP.has(p) && !sitemapLocs.has(`/${p}`)) fail(`/${p} not in sitemap.xml`);
}
for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) if (!new RegExp(`User-agent:\\s*${bot}`, "i").test(robots)) fail(`robots.txt does not name ${bot}`);
if (!/^Sitemap:\s*\S+/m.test(robots)) fail("robots.txt has no Sitemap line");
if (!/^# \S/.test(llms) || !/^> \S/m.test(llms)) fail("llms.txt lacks the H1 + blockquote header");
if (fs.existsSync(path.join(DIST, "404.html"))) fail("dist/404.html exists: Pages would stop its SPA fallback (see public/_redirects)");
const redirects = read("_redirects") || "";
if (/^\s*\/\*\s+\/index\.html\s+200/m.test(redirects)) fail("_redirects has a /* /index.html 200 catch-all that shadows pre-rendered pages");

console.log(`articles: ${ok}/${slugs.length} pass (${sourceLinks} source links, ${ldBlocks} JSON-LD blocks)`);
console.log(`nutrients: ${nutOk} released pass, ${nutHidden} unreleased kept out (as of ${TODAY})`);
console.log(`pages: ${pages.length + audiences.length} checked; sitemap URLs: ${sitemapLocs.size}; llms.txt links: ${llmsPaths.size}; llms-full.txt: ${(full.length / 1024).toFixed(0)} KB`);
if (errors.length) { console.error(`${errors.length} error(s):\n  ` + errors.slice(0, 50).join("\n  ")); process.exit(1); }
console.log("check-prerender: OK");
