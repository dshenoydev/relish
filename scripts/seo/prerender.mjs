#!/usr/bin/env node
// Post-build static pre-render for chatbots and AI search (ChatGPT, Perplexity, Claude, Google AI Overviews).
// The site is a Vite + React SPA: every route ships an empty <div id="root"> until JS runs, so crawlers that do not
// execute JS see nothing. This script runs after `vite build` and writes, into the build folder:
//   articles/<slug>.html   one per src/articles/content/*.json: title, description, canonical, OG/Twitter, JSON-LD
//                          (Article + BreadcrumbList) and a readable static copy of the article inside #root
//   articles/<slug>.md     a markdown twin of each article (llms.txt convention)
//   articles.html, for.html, for/<id>.html, story.html, atlas.html, play.html, you.html
//   sitemap.xml, robots.txt, llms.txt, llms-full.txt
// Each HTML file is the built index.html (same script/link tags, so the SPA still boots); createRoot replaces the
// static copy on boot (no hydration). Nothing here invents content: every word comes from the JSON/JS sources.
//
// Why <route>.html and not <route>/index.html: Cloudflare's asset server (html_handling "auto-trailing-slash",
// the default) serves `foo.html` at /foo with no trailing slash and `foo/index.html` at /foo/ (redirecting /foo).
// The app links to /articles/<slug> without a slash, so `<slug>.html` gives crawlers a direct 200 at the canonical
// URL instead of a redirect hop. See the _redirects note in scripts/atlas/deploy-atlas.mjs.
//
//   node scripts/seo/prerender.mjs [--dist <dir>] [--site <url>]     (SITE_URL env also works)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const DIST = path.resolve(ROOT, arg("--dist") || "dist");
const SITE = (arg("--site") || process.env.SITE_URL || "https://feat-nutrient-atlas.relish-nutrient-atlas.pages.dev").replace(/\/+$/, "");
const SITE_NAME = "Relish";
const SITE_DESC = "Evidence-first whole-foods nutrition, South Asian-first. Every claim cited. No supplements, no ads.";
const DEFAULT_IMAGE = "/story/title-fruit.webp";

const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const readJSON = (p) => JSON.parse(rd(p));
const abs = (route) => SITE + route;

// ---------- escaping ----------
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const xml = esc;
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
const mdText = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const mdLinkText = (s) => mdText(s).replace(/([\[\]])/g, "\\$1");
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "")) ? String(u) : "");

// Pull a `const NAME = <literal>;` out of a source file that Node cannot import (JSX / Vite-only imports) and
// evaluate just that literal. `scope` supplies stubs for identifiers the literal references (e.g. React's lazy).
function extractConst(file, name, scope = {}) {
  const src = rd(file);
  const m = new RegExp(`(?:export\\s+)?const\\s+${name}\\s*=\\s*`).exec(src);
  if (!m) throw new Error(`${name} not found in ${file}`);
  let i = m.index + m[0].length;
  const open = src[i], close = open === "[" ? "]" : open === "{" ? "}" : null;
  if (!close) throw new Error(`${name} in ${file} is not an array/object literal`);
  let depth = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (q) { if (c === "\\") j++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) {
      const lit = src.slice(i, j + 1);
      return new Function(...Object.keys(scope), `return (${lit});`)(...Object.values(scope));
    }
  }
  throw new Error(`unbalanced ${name} in ${file}`);
}
const extractText = (file, re) => { const m = re.exec(rd(file)); return m ? m[1].replace(/\s+/g, " ").trim() : ""; };

// ---------- template ----------
const TEMPLATE_PATH = path.join(DIST, "index.html");
if (!fs.existsSync(TEMPLATE_PATH)) { console.error(`prerender: ${TEMPLATE_PATH} not found; run vite build first`); process.exit(1); }
const TEMPLATE = fs.readFileSync(TEMPLATE_PATH, "utf8")
  // drop the site-wide defaults; each page writes its own
  .replace(/\s*<meta\s+name="description"[^>]*>/gi, "")
  .replace(/\s*<meta\s+property="og:[^"]*"[^>]*>/gi, "")
  .replace(/\s*<meta\s+name="twitter:[^"]*"[^>]*>/gi, "")
  .replace(/\s*<link\s+rel="canonical"[^>]*>/gi, "")
  .replace(/\s*<!-- Site-wide defaults[^>]*-->/i, "");
if (!/<div id="root"><\/div>/.test(TEMPLATE)) { console.error("prerender: index.html has no empty <div id=\"root\"></div>"); process.exit(1); }

// Minimal readable styling for the static copy, scoped so it cannot leak into the app (React replaces #root).
const STATIC_CSS = `<style>.seo-static{max-width:42rem;margin:0 auto;padding:2rem 1rem 4rem;font:17px/1.6 Georgia,serif;color:#2a2018}.seo-static a{color:#7a2e1a}.seo-static h1{font-size:2rem;line-height:1.2}.seo-static nav,.seo-static footer,.seo-static .meta{font-size:.85em;color:#6b5a4a}</style>`;

function page({ route, title, description, image, type = "website", ld = [], body, extraHead = "" }) {
  const url = abs(route);
  const img = image ? abs(image) : abs(DEFAULT_IMAGE);
  const head = [
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    extraHead,
    ...ld.map((o) => `<script type="application/ld+json">${jsonLd(o)}</script>`),
    STATIC_CSS,
  ].filter(Boolean).map((l) => `    ${l}`).join("\n");
  return TEMPLATE
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${esc(title)}</title>`)
    .replace(/\s*<\/head>/i, () => `\n${head}\n  </head>`)
    .replace(/<div id="root"><\/div>/, () => `<div id="root">\n${body}\n</div>`);
}

const written = { html: [], md: [], urls: [] };
function writeFile(rel, content) {
  const p = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
function writePage(route, html, lastmod) {
  writeFile(`${route.replace(/^\//, "")}.html`, html);
  written.html.push(route);
  written.urls.push({ loc: abs(route), lastmod });
}

const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, route], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(route) })),
});
const ORG = { "@type": "Organization", name: SITE_NAME, url: abs("/") };
const navHtml = (items) => `  <nav aria-label="Breadcrumb">${items.map(([n, r], i) => (i === items.length - 1 ? esc(n) : `<a href="${r}">${esc(n)}</a>`)).join(" › ")}</nav>`;
const footHtml = (extra = "") => `  <footer><p>${SITE_NAME}: ${esc(SITE_DESC)} ${extra}<a href="/articles">All articles</a> · <a href="/llms.txt">llms.txt</a></p></footer>`;

// ---------- data ----------
const CONTENT_DIR = path.join(ROOT, "src/articles/content");
const articles = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".json")).sort()
  .map((f) => ({ file: f, ...JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, f), "utf8")) }));
const BY_SLUG = new Map(articles.map((a) => [a.slug, a]));
const KIND_LABEL = extractConst("src/articles/meta.js", "KIND_LABEL");
const KIND_ORDER = extractConst("src/articles/LibraryPage.jsx", "KIND_ORDER");
const KIND_PLURAL = extractConst("src/articles/LibraryPage.jsx", "KIND_PLURAL");
const kindsInOrder = [...KIND_ORDER, ...new Set(articles.map((a) => a.kind).filter((k) => !KIND_ORDER.includes(k)))];

// Git dates per article file: first commit (published) and last commit (modified). One git call for all files.
function gitDates() {
  const out = new Map();
  try {
    const log = execFileSync("git", ["log", "--format=@@%cI", "--name-only", "--", "src/articles/content"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });
    let date = null;
    for (const line of log.split(/\r?\n/)) {
      if (line.startsWith("@@")) { date = line.slice(2); continue; }
      const f = line.trim();
      if (!f || !date) continue;
      const base = path.basename(f);
      const d = out.get(base);
      if (!d) out.set(base, { modified: date, published: date }); // log is newest first
      else d.published = date;
    }
  } catch { /* no git: omit dates */ }
  return out;
}
const DATES = gitDates();

function imageFor(key) {
  if (!key) return null;
  for (const dir of ["articles", "story"]) if (fs.existsSync(path.join(ROOT, "public", dir, `${key}.webp`))) return `/${dir}/${key}.webp`;
  return null;
}

// Sources of an article, numbered in order of first use (step facts), then any refs not used in a step.
function sourcesOf(a) {
  const refs = a.refs || {};
  const order = [];
  const push = (k) => { if (k && refs[k] && !order.includes(k)) order.push(k); };
  for (const s of a.sections || []) for (const st of s.steps || []) push(st.fact?.src);
  Object.keys(refs).forEach(push);
  return order.map((k, i) => ({ key: k, n: i + 1, title: refs[k].title, url: safeUrl(refs[k].url) }));
}

// ---------- articles ----------
const mdTwins = new Map();
for (const a of articles) {
  const route = `/articles/${a.slug}`;
  const srcs = sourcesOf(a);
  const num = Object.fromEntries(srcs.map((s) => [s.key, s.n]));
  const dates = DATES.get(a.file);
  const description = mdText(a.dek || (a.skim || []).join(" "));
  const image = imageFor(a.art) || DEFAULT_IMAGE;
  const kindLabel = KIND_LABEL[a.kind] || a.kind || "";
  const skim = (a.skim || a.takeaway?.checklist || []).slice(0, 3);
  const related = (a.related || []).map((s) => BY_SLUG.get(s)).filter(Boolean);

  const article = {
    "@context": "https://schema.org", "@type": "Article",
    headline: a.title, description, url: abs(route), mainEntityOfPage: abs(route), image: [abs(image)], inLanguage: "en",
    ...(kindLabel ? { articleSection: kindLabel } : {}),
    ...(a.tags?.length ? { keywords: a.tags.join(", ") } : {}),
    ...(a.minutes ? { timeRequired: `PT${a.minutes}M` } : {}),
    ...(dates ? { datePublished: dates.published, dateModified: dates.modified } : {}),
    author: ORG, publisher: ORG, isAccessibleForFree: true,
    citation: srcs.filter((s) => s.url).map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })),
  };
  const trail = [[SITE_NAME, "/"], ["Articles", "/articles"], [a.title, route]];

  const sup = (k) => (num[k] ? ` <sup><a href="#src-${esc(k)}">[${num[k]}]</a></sup>` : "");
  const body = [
    `<main class="seo-static">`,
    navHtml(trail),
    `  <article>`,
    `  <header>`,
    kindLabel ? `    <p class="meta">${esc(kindLabel)}${a.minutes ? ` · ${esc(a.minutes)} min read` : ""}</p>` : "",
    `    <h1>${esc(a.title)}</h1>`,
    a.dek ? `    <p>${esc(a.dek)}</p>` : "",
    a.when ? `    <p class="meta">When: ${esc(a.when)}</p>` : "",
    `  </header>`,
    skim.length ? `  <section>\n    <h2>The 10-second version</h2>\n    <ul>\n${skim.map((x) => `      <li>${esc(x)}</li>`).join("\n")}\n    </ul>\n  </section>` : "",
    ...(a.sections || []).map((s) => [
      `  <section>`,
      `    <h2>${esc(s.title)}</h2>`,
      ...(s.steps || []).map((st) => `    <p>${esc(st.text)}${sup(st.fact?.src)}</p>`),
      `  </section>`,
    ].join("\n")),
    a.takeaway?.checklist?.length ? `  <section>\n    <h2>${esc(a.takeaway.title || "Your card")}</h2>\n    <ul>\n${a.takeaway.checklist.map((x) => `      <li>${esc(x)}</li>`).join("\n")}\n    </ul>\n  </section>` : "",
    a.careLine ? `  <aside role="note">\n    <p><strong>When to call in a pro.</strong> ${esc(a.careLine)}</p>\n  </aside>` : "",
    srcs.length ? `  <section>\n    <h2>Sources</h2>\n    <ol>\n${srcs.map((s) => `      <li id="src-${esc(s.key)}">${s.url ? `<a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</li>`).join("\n")}\n    </ol>\n  </section>` : "",
    related.length ? `  <nav aria-label="Related">\n    <h2>Related</h2>\n    <ul>\n${related.map((r) => `      <li><a href="/articles/${esc(r.slug)}">${esc(r.title)}</a>${r.dek ? `: ${esc(r.dek)}` : ""}</li>`).join("\n")}\n    </ul>\n  </nav>` : "",
    `  </article>`,
    footHtml(`<a href="/articles/${esc(a.slug)}.md">Markdown version</a> · `),
    `</main>`,
  ].filter(Boolean).join("\n");

  writePage(route, page({
    route, title: `${a.title} · ${SITE_NAME}`, description, image, type: "article", body,
    ld: [article, crumbs(trail)],
    extraHead: [
      dates ? `<meta property="article:published_time" content="${esc(dates.published)}" />` : "",
      dates ? `<meta property="article:modified_time" content="${esc(dates.modified)}" />` : "",
      `<link rel="alternate" type="text/markdown" href="${esc(abs(route))}.md" />`,
    ].filter(Boolean).join("\n    "),
  }), dates?.modified);

  // markdown twin
  const supMd = (k) => (num[k] ? ` [${num[k]}]` : "");
  const md = [
    `# ${mdText(a.title)}`,
    "",
    `> ${description}`,
    "",
    `URL: ${abs(route)}  `,
    `Kind: ${kindLabel}${a.when ? `  \nWhen: ${mdText(a.when)}` : ""}${dates ? `  \nUpdated: ${dates.modified.slice(0, 10)}` : ""}`,
    "",
    "## The 10-second version",
    "",
    ...skim.map((x) => `- ${mdText(x)}`),
    "",
    ...(a.sections || []).flatMap((s) => [`## ${mdText(s.title)}`, "", ...(s.steps || []).flatMap((st) => [`${mdText(st.text)}${supMd(st.fact?.src)}`, ""])]),
    ...(a.takeaway?.checklist?.length ? [`## ${mdText(a.takeaway.title || "Your card")}`, "", ...a.takeaway.checklist.map((x) => `- ${mdText(x)}`), ""] : []),
    ...(a.careLine ? [`**When to call in a pro.** ${mdText(a.careLine)}`, ""] : []),
    ...(srcs.length ? ["## Sources", "", ...srcs.map((s) => `${s.n}. ${s.url ? `[${mdLinkText(s.title)}](${s.url})` : mdText(s.title)}`), ""] : []),
    ...(related.length ? ["## Related", "", ...related.map((r) => `- [${mdLinkText(r.title)}](${abs(`/articles/${r.slug}`)}.md)`), ""] : []),
  ].join("\n");
  writeFile(`articles/${a.slug}.md`, md);
  written.md.push(a.slug);
  mdTwins.set(a.slug, md);
}

// ---------- library ----------
const groups = kindsInOrder.map((k) => ({ kind: k, label: KIND_PLURAL[k] || KIND_LABEL[k] || k, items: articles.filter((a) => a.kind === k) })).filter((g) => g.items.length);
const SEASONAL = (a) => (a.season && a.season !== "any" ? ` <span class="meta">(${esc(a.season)})</span>` : "");
{
  const route = "/articles";
  const trail = [[SITE_NAME, "/"], ["Articles", route]];
  const description = `Every Relish mini-article (${articles.length}), grouped by kind: short, sourced, whole-food answers for the week you're actually having.`;
  const body = [
    `<main class="seo-static">`, navHtml(trail),
    `  <h1>The Relish year: all articles</h1>`,
    `  <p>${esc(description)}</p>`,
    ...groups.map((g) => `  <section>\n    <h2>${esc(g.label)}</h2>\n    <ul>\n${g.items.map((a) => `      <li><a href="/articles/${esc(a.slug)}">${esc(a.title)}</a>${SEASONAL(a)}: ${esc(a.dek)}</li>`).join("\n")}\n    </ul>\n  </section>`),
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({
    route, title: `The Relish year · ${SITE_NAME}`, description, body,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "The Relish year", description, url: abs(route), publisher: ORG,
      mainEntity: { "@type": "ItemList", numberOfItems: articles.length, itemListElement: articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/articles/${a.slug}`), name: a.title })) } }, crumbs(trail)],
  }));
}

// ---------- audiences ----------
const AUD = readJSON("src/content/audiences.json").audiences || [];
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const artLink = (slug) => { const a = BY_SLUG.get(slug); return a ? link(`/articles/${slug}`, a.title) : ""; };
{
  const route = "/for";
  const trail = [[SITE_NAME, "/"], ["Who it's for", route]];
  const description = "Relish landing pages for the people who read it: lifters, runners, students, parents, cooks and more. Each puts the questions, the articles and the fridge on one page.";
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <h1>Who Relish is for</h1>`, `  <p>${esc(description)}</p>`,
    `  <ul>\n${AUD.map((x) => `    <li>${link(`/for/${x.id}`, `${x.name}: ${x.title}`)}${x.dek ? `. ${esc(x.dek)}` : ""}</li>`).join("\n")}\n  </ul>`,
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({ route, title: `Who it's for · ${SITE_NAME}`, description, body,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Who Relish is for", description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}
for (const x of AUD) {
  const route = `/for/${x.id}`;
  const trail = [[SITE_NAME, "/"], ["Who it's for", "/for"], [x.name, route]];
  const description = mdText(x.dek || x.title);
  const li = (inner) => `      <li>${inner}</li>`;
  const body = [
    `<main class="seo-static">`, navHtml(trail),
    x.kicker ? `  <p class="meta">${esc(x.kicker)}</p>` : "",
    `  <h1>${esc(x.title)}</h1>`, x.dek ? `  <p>${esc(x.dek)}</p>` : "",
    x.asks?.length ? `  <section>\n    <h2>What you're asking</h2>\n    <ul>\n${x.asks.map((q) => li(`${esc(q.q)}: ${artLink(q.slug)}`)).join("\n")}\n    </ul>\n  </section>` : "",
    x.jargon?.length ? `  <section>\n    <h2>In our words</h2>\n    <ul>\n${x.jargon.map((j) => li(`<strong>${esc(j.word)}</strong>: ${esc(j.ours)}${j.slug && BY_SLUG.get(j.slug) ? ` (${artLink(j.slug)})` : ""}`)).join("\n")}\n    </ul>\n  </section>` : "",
    ...(x.shelves || []).map((s) => `  <section>\n    <h2>${esc(s.title)}</h2>\n    <ul>\n${(s.slugs || []).filter((sl) => BY_SLUG.get(sl)).map((sl) => li(`${artLink(sl)}: ${esc(BY_SLUG.get(sl).dek)}`)).join("\n")}\n    </ul>\n  </section>`),
    x.kit ? `  <section>\n    <h2>The kit</h2>\n${Object.entries(x.kit).map(([k, v]) => `    <p><strong>${esc(k[0].toUpperCase() + k.slice(1))}:</strong> ${esc((v || []).join(", "))}</p>`).join("\n")}\n  </section>` : "",
    x.tools?.length ? `  <section>\n    <h2>Tools</h2>\n    <ul>\n${x.tools.map((t) => li(link(t.href, t.label))).join("\n")}\n    </ul>\n  </section>` : "",
    footHtml(), `</main>`,
  ].filter(Boolean).join("\n");
  writePage(route, page({ route, title: `${x.name} · ${SITE_NAME}`, description, image: imageFor(x.art), body,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: x.title, description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}

// ---------- story ----------
const { CHAPTERS } = await import(pathToFileURL(path.join(ROOT, "src/story/copy.js")).href);
{
  const route = "/story";
  const trail = [[SITE_NAME, "/"], ["The Short Version", route]];
  const cover = CHAPTERS[0];
  const description = mdText((cover?.steps || []).map((s) => s.text).join(" "));
  const storySrcs = [];
  const srcN = (src) => { if (!src?.url) return ""; let i = storySrcs.findIndex((s) => s.url === src.url); if (i < 0) { storySrcs.push(src); i = storySrcs.length - 1; } return ` <sup><a href="#story-src-${i + 1}">[${i + 1}]</a></sup>`; };
  const chapters = CHAPTERS.map((c) => `  <section>\n    <h2>${esc(c.title)}</h2>\n${(c.steps || []).map((s) => `    <p>${esc(s.text)}${srcN(s.fact?.src)}</p>`).join("\n")}\n  </section>`);
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <h1>The Short Version: ${esc(cover?.title || "")}</h1>`,
    ...chapters,
    storySrcs.length ? `  <section>\n    <h2>Sources</h2>\n    <ol>\n${storySrcs.map((s, i) => `      <li id="story-src-${i + 1}"><a href="${esc(safeUrl(s.url))}" rel="noopener">${esc(s.title)}</a></li>`).join("\n")}\n    </ol>\n  </section>` : "",
    `  <p><a href="/atlas">The full atlas</a> · <a href="/articles">All articles</a></p>`,
    footHtml(), `</main>`,
  ].filter(Boolean).join("\n");
  writePage(route, page({ route, title: `The Short Version · ${SITE_NAME}`, description, body,
    ld: [{ "@context": "https://schema.org", "@type": "Article", headline: "The Short Version", description, url: abs(route), author: ORG, publisher: ORG,
      citation: storySrcs.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) }, crumbs(trail)] }));
}

// ---------- atlas ----------
const { PLATES } = await import(pathToFileURL(path.join(ROOT, "src/atlas/chat/sections.js")).href);
{
  const route = "/atlas";
  const trail = [[SITE_NAME, "/"], ["An Atlas of Nutrients", route]];
  const CLASS_ORDER = extractConst("src/atlas/data.js", "CLASS_ORDER");
  const CLASS_LABEL = extractConst("src/atlas/data.js", "CLASS_LABEL");
  const seen = new Set();
  const nutrients = fs.readdirSync(path.join(ROOT, "src/atlas/data")).filter((f) => f.startsWith("nutrients-") && f.endsWith(".json")).sort()
    .flatMap((f) => readJSON(`src/atlas/data/${f}`)).filter((n) => n?.id && !seen.has(n.id) && seen.add(n.id))
    .sort((a, b) => CLASS_ORDER.indexOf(a.class) - CLASS_ORDER.indexOf(b.class) || a.name.localeCompare(b.name));
  const dek = extractText("src/atlas/AtlasPage.jsx", /className="cover-dek">\s*([\s\S]*?)\s*<\/p>/);
  const description = dek || "An atlas of the nutrients we cannot make: where they come from and where they go.";
  const classes = [...new Set(nutrients.map((n) => n.class))];
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <h1>An Atlas of Nutrients</h1>`, `  <p>${esc(description)}</p>`,
    `  <section>\n    <h2>Contents</h2>\n    <ol>\n${PLATES.map(([id, n, label]) => `      <li><a href="/atlas#${esc(id)}">${esc(n)}. ${esc(label)}</a></li>`).join("\n")}\n    </ol>\n  </section>`,
    `  <section>\n    <h2>The index of nutrients</h2>`,
    ...classes.map((c) => `    <h3>${esc(CLASS_LABEL[c] || c)}</h3>\n    <ul>\n${nutrients.filter((n) => n.class === c).map((n) => `      <li><strong>${esc(n.name)}</strong>${n.oneLiner ? `: ${esc(n.oneLiner)}` : ""}</li>`).join("\n")}\n    </ul>`),
    `  </section>`,
    `  <p><a href="/story">The short version</a> · <a href="/articles">All articles</a></p>`,
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({ route, title: `An Atlas of Nutrients · ${SITE_NAME}`, description, body,
    ld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "An Atlas of Nutrients", description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}

// ---------- play + you ----------
const GAMES = extractConst("src/play/registry.js", "GAMES", { lazy: () => null });
{
  const route = "/play";
  const trail = [[SITE_NAME, "/"], ["The Relish Arcade", route]];
  const description = extractText("src/play/PlayPage.jsx", /className="pk-dek">([\s\S]*?)<\/p>/) || "Small games built on real food tables and sourced articles.";
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <h1>The Relish Arcade</h1>`, `  <p>${esc(description)}</p>`,
    ...GAMES.map((g) => [
      `  <section>`, `    <h2>${esc(g.title)}</h2>`, `    <p class="meta">${esc(g.genre)}${g.minutes ? ` · about ${esc(g.minutes)} min` : ""}</p>`,
      `    <p>${esc(g.blurb)}</p>`, g.how ? `    <p>How to play: ${esc(g.how)}</p>` : "",
      `    <p><a href="/play/${esc(g.id)}">Play ${esc(g.title)}</a></p>`,
      (g.articles || []).filter((s) => BY_SLUG.get(s)).length ? `    <p>Built from: ${(g.articles || []).filter((s) => BY_SLUG.get(s)).map(artLink).join(", ")}</p>` : "",
      `  </section>`,
    ].filter(Boolean).join("\n")),
    `  <p><a href="/you">Future You</a></p>`,
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({ route, title: `The Relish Arcade · ${SITE_NAME}`, description, image: "/story/char-mango.webp", body,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "The Relish Arcade", description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}
{
  const route = "/you";
  const trail = [[SITE_NAME, "/"], ["Future You", route]];
  const description = extractText("src/you/YouPage.jsx", /className="yu-dek">([\s\S]*?)<\/p>/) || "Build a character and see who you'll be in a few months.";
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <h1>Future You</h1>`, `  <p>${esc(description)}</p>`,
    `  <p><a href="/play">The Relish Arcade</a> · <a href="/articles">All articles</a></p>`,
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({ route, title: `Future You · ${SITE_NAME}`, description, image: "/story/char-carrot.webp", body,
    ld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "Future You", description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}

// ---------- sitemap ----------
{
  const urls = [{ loc: abs("/") }, ...written.urls];
  const body = urls.map((u) => `  <url><loc>${xml(u.loc)}</loc>${u.lastmod ? `<lastmod>${xml(u.lastmod)}</lastmod>` : ""}</url>`).join("\n");
  writeFile("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
}

// ---------- robots.txt (merges public/robots.txt if one exists) ----------
{
  const existing = fs.existsSync(path.join(ROOT, "public/robots.txt")) ? rd("public/robots.txt").trim() : "";
  const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot"];
  const named = new Set([...existing.matchAll(/^\s*user-agent:\s*(\S+)/gim)].map((m) => m[1].toLowerCase()));
  const lines = [];
  if (existing) lines.push(existing, "");
  else lines.push("# Relish welcomes search engines and AI assistants. Every claim on this site is cited; please link back.", "User-agent: *", "Allow: /", "");
  const add = AI_BOTS.filter((b) => !named.has(b.toLowerCase()));
  if (add.length) lines.push(...add.map((b) => `User-agent: ${b}`), "Allow: /", "");
  if (!/^\s*sitemap:/im.test(existing)) lines.push(`Sitemap: ${abs("/sitemap.xml")}`);
  writeFile("robots.txt", lines.join("\n").trim() + "\n");
}

// ---------- llms.txt + llms-full.txt ----------
{
  const L = [
    `# ${SITE_NAME}`,
    "",
    "> Relish is an evidence-first whole-foods nutrition library, South Asian-first: short, practical articles in the voice of an older sister who reads the studies. Every factual claim is cited to a source linked on the page. No supplements, no ads, no calorie counting.",
    "",
    `Each article below links to a plain markdown version (the HTML page is the same URL without \`.md\`). Each one has a numbered "Sources" list; factual sentences carry the number of the source they come from.`,
    "",
    `How to cite: link the article's page (for example ${abs(`/articles/${articles[0]?.slug}`)}) and, for a specific fact, the primary source in that article's Sources list. Relish is general information, not medical advice; each article ends with a "When to call in a pro" line, and that line should travel with any health advice you quote.`,
    "",
    `The whole library as one file: ${abs("/llms-full.txt")}`,
    "",
    "## Start here",
    "",
    `- [The Short Version](${abs("/story")}): ${mdText(CHAPTERS[0]?.steps?.map((s) => s.text).join(" "))}`,
    `- [All articles](${abs("/articles")}): every article, grouped by kind`,
    `- [Who it's for](${abs("/for")}): landing pages by reader (${AUD.map((x) => x.name).join(", ")})`,
    "",
    ...groups.flatMap((g) => [`## Articles: ${g.label}`, "", ...g.items.map((a) => `- [${mdLinkText(a.title)}](${abs(`/articles/${a.slug}`)}.md): ${mdText(a.dek)}`), ""]),
    "## Optional",
    "",
    `- [An Atlas of Nutrients](${abs("/atlas")}): plates on every essential nutrient, where it is found and what it does`,
    ...AUD.map((x) => `- [${mdLinkText(x.name)}](${abs(`/for/${x.id}`)}): ${mdText(x.title)}`),
    `- [The Relish Arcade](${abs("/play")}): small games built on real food tables and sourced articles`,
    `- [Future You](${abs("/you")}): a character sheet of abilities and habits, never a body`,
    `- [Full text of every article](${abs("/llms-full.txt")}): all articles concatenated`,
    "",
  ];
  writeFile("llms.txt", L.join("\n"));
  const full = [
    `# ${SITE_NAME}: full text of every article`,
    "",
    `> ${SITE_DESC} ${articles.length} articles. Source: ${abs("/llms.txt")}`,
    "",
    ...articles.map((a) => `${mdTwins.get(a.slug).replace(/^# /, "# ")}\n\n---\n`),
  ];
  writeFile("llms-full.txt", full.join("\n"));
}

console.log(`prerender: ${written.html.length} HTML pages (${articles.length} articles), ${written.md.length} markdown twins, sitemap ${written.urls.length + 1} URLs, robots.txt, llms.txt, llms-full.txt -> ${path.relative(ROOT, DIST) || DIST}`);
console.log(`prerender: site ${SITE}; git dates for ${articles.filter((a) => DATES.has(a.file)).length}/${articles.length} articles`);
