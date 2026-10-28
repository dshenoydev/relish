#!/usr/bin/env node
// Checks the output of scripts/seo/prerender.mjs: every article in src/articles/content has a pre-rendered HTML page
// with a non-empty <h1>, at least one source link, parseable JSON-LD (an Article among it), a canonical link, and a
// markdown twin; and the sitemap and llms.txt both list it. Also checks the non-article pages exist.
//   node scripts/seo/check-prerender.mjs [--dist <dir>]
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

const pages = ["articles", "for", "story", "atlas", "play", "you"];
const audiences = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/audiences.json"), "utf8")).audiences.map((a) => `for/${a.id}`);
for (const p of [...pages, ...audiences]) {
  const html = read(`${p}.html`);
  if (!html) { fail(`${p}.html missing`); continue; }
  const h1 = (html.split('<div id="root">')[1] || "").match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1 || !strip(h1[1])) fail(`${p}.html: empty or missing <h1>`);
  for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j); } catch { fail(`${p}.html: JSON-LD does not parse`); } }
  if (!sitemapLocs.has(`/${p}`)) fail(`/${p} not in sitemap.xml`);
}
for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) if (!new RegExp(`User-agent:\\s*${bot}`, "i").test(robots)) fail(`robots.txt does not name ${bot}`);
if (!/^Sitemap:\s*\S+/m.test(robots)) fail("robots.txt has no Sitemap line");
if (!/^# \S/.test(llms) || !/^> \S/m.test(llms)) fail("llms.txt lacks the H1 + blockquote header");
if (fs.existsSync(path.join(DIST, "404.html"))) fail("dist/404.html exists: Pages would stop its SPA fallback (see public/_redirects)");
const redirects = read("_redirects") || "";
if (/^\s*\/\*\s+\/index\.html\s+200/m.test(redirects)) fail("_redirects has a /* /index.html 200 catch-all that shadows pre-rendered pages");

console.log(`articles: ${ok}/${slugs.length} pass (${sourceLinks} source links, ${ldBlocks} JSON-LD blocks)`);
console.log(`pages: ${pages.length + audiences.length} checked; sitemap URLs: ${sitemapLocs.size}; llms.txt links: ${llmsPaths.size}; llms-full.txt: ${(full.length / 1024).toFixed(0)} KB`);
if (errors.length) { console.error(`${errors.length} error(s):\n  ` + errors.slice(0, 50).join("\n  ")); process.exit(1); }
console.log("check-prerender: OK");
