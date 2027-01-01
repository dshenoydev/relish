#!/usr/bin/env node
// Post-build static pre-render for chatbots and AI search (ChatGPT, Perplexity, Claude, Google AI Overviews).
// The site is a Vite + React SPA: every route ships an empty <div id="root"> until JS runs, so crawlers that do not
// execute JS see nothing. This script runs after `vite build` and writes, into the build folder:
//   articles/<slug>.html   one per src/articles/content/*.json: title, description, canonical, OG/Twitter, JSON-LD
//                          (Article + BreadcrumbList) and a readable static copy of the article inside #root
//   articles/<slug>.md     a markdown twin of each article (llms.txt convention)
//   articles.html, for.html, for/<id>.html, story.html, atlas.html, play.html, you.html
//   nutrients.html, nutrients/<id>.html + .md (only articles released by --today / RELEASE_TODAY / today, per
//                          src/content/release.json), plate.html, foods.html, diya.html, glossary.html
//   index.html             the home head (title, description, static body; no canonical: it is also the SPA fallback)
//   sitemap.xml, robots.txt, llms.txt, llms-full.txt
// Each HTML file is the built index.html (same script/link tags, so the SPA still boots); createRoot replaces the
// static copy on boot (no hydration). Nothing here invents content: every word comes from the JSON/JS sources.
//
// Why <route>.html and not <route>/index.html: Cloudflare's asset server (html_handling "auto-trailing-slash",
// the default) serves `foo.html` at /foo with no trailing slash and `foo/index.html` at /foo/ (redirecting /foo).
// The app links to /articles/<slug> without a slash, so `<slug>.html` gives crawlers a direct 200 at the canonical
// URL instead of a redirect hop. See the _redirects note in scripts/atlas/deploy-atlas.mjs.
//
//   node scripts/seo/prerender.mjs [--dist <dir>] [--site <url>] [--today YYYY-MM-DD]     (SITE_URL env also works)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SITE as SITE_CONST } from "../../src/config/site.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const DIST = path.resolve(ROOT, arg("--dist") || "dist");
// default is the one site constant (src/config/site.js: the live v2 address until relish.org.uk resolves, 1 Jan 2027);
// preview deploys pass their own alias (scripts/atlas/deploy-atlas.mjs) and are noindex
const SITE = (arg("--site") || process.env.SITE_URL || SITE_CONST).replace(/\/+$/, "");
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
  // a previous run's home head/body in index.html (see "home" below), so re-running on the same build is safe
  .replace(/\s*<!--seo:head-->[\s\S]*?<!--\/seo:head-->/, "")
  .replace(/<div id="root"><!--seo:body-->[\s\S]*?<!--\/seo:body--><\/div>/, '<div id="root"></div>')
  // the start-up screen gives way to the readable copy on pre-built pages; other addresses keep it
  .replace(/<div id="root"><div class="rl-boot"[\s\S]*?<\/div><\/div>/, '<div id="root"></div>')
  // drop the site-wide defaults; each page writes its own
  .replace(/\s*<meta\s+name="description"[^>]*>/gi, "")
  .replace(/\s*<meta\s+property="og:[^"]*"[^>]*>/gi, "")
  .replace(/\s*<meta\s+name="twitter:[^"]*"[^>]*>/gi, "")
  .replace(/\s*<link\s+rel="canonical"[^>]*>/gi, "")
  .replace(/\s*<!-- Site-wide defaults[^>]*-->/i, "");
if (!/<div id="root"><\/div>/.test(TEMPLATE)) { console.error("prerender: index.html has no empty <div id=\"root\"></div>"); process.exit(1); }

// Minimal readable styling for the static copy, scoped so it cannot leak into the app (React replaces #root).
const STATIC_CSS = `<style>.seo-static{max-width:42rem;margin:0 auto;padding:2rem 1rem 4rem;font:17px/1.6 Georgia,serif;color:#2a2018}.seo-static a{color:#7a2e1a}.seo-static h1{font-size:2rem;line-height:1.2}.seo-static nav,.seo-static footer,.seo-static .meta{font-size:.85em;color:#6b5a4a}</style>`;

function page({ route, title, description, image, type = "website", ld = [], body, extraHead = "", canonical = true }) {
  const url = abs(route);
  const img = image ? (/^https?:/.test(image) ? image : abs(image)) : abs(DEFAULT_IMAGE);
  const head = [
    "<!--seo:head-->",
    `<meta name="description" content="${esc(description)}" />`,
    canonical ? `<link rel="canonical" href="${esc(url)}" />` : "",
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    canonical ? `<meta property="og:url" content="${esc(url)}" />` : "",
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    extraHead,
    ...ld.map((o) => `<script type="application/ld+json">${jsonLd(o)}</script>`),
    STATIC_CSS,
    "<!--/seo:head-->",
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
  for (const dir of ["articles/scene", "articles", "story"]) if (fs.existsSync(path.join(ROOT, "public", dir, `${key}.webp`))) return `/${dir}/${key}.webp`;
  return null;
}

// the instructive top (src/articles/Arc.jsx) for readers without JavaScript and for chatbots
const ARC = [["proof", "The proof"], ["why", "Why it happens"], ["women", "For women"]];
const WHO = { "men-only": "Main study: men only. ", "mostly-men": "Main studies: mostly men. ", tested: "Women were tested too. ", "women-only": "Tested in women. ", unclear: "Who was tested isn't clear. " };
// The plan comes FIRST (25 Dec 2026: "Do this, this week" at the top, then the explanations). Source numbers
// are unchanged: the plan carries no sources, so the numbering still follows proof, why, women.
const arcHtml = (r, sup) => !r ? "" : [`  <section>\n    <h2>Your plan this week</h2>\n    <ol>${r.plan.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>\n  </section>`,
  `  <section>\n    <p><strong>${esc(r.point)}</strong></p>`, ...ARC.filter(([k]) => r[k]).map(([k, h]) => `    <h2>${h}</h2>\n    <p>${esc(WHO[r[k].status] || "")}${esc(r[k].text)}${(r[k].src || []).map(sup).join("")}</p>`),
  `  </section>`].join("\n");
const arcMd = (r, sup) => ["## Your plan this week", "", ...r.plan.map((x, i) => `${i + 1}. ${mdText(x)}`), "", `**${mdText(r.point)}**`, "", ...ARC.filter(([k]) => r[k]).flatMap(([k, h]) => [`## ${h}`, "", `${WHO[r[k].status] || ""}${mdText(r[k].text)}${(r[k].src || []).map(sup).join("")}`, ""])];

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
  const image = imageFor(a.slug) || DEFAULT_IMAGE;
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
    arcHtml(a.arc, sup),
    !a.arc && skim.length ? `  <section>\n    <h2>The 10-second version</h2>\n    <ul>\n${skim.map((x) => `      <li>${esc(x)}</li>`).join("\n")}\n    </ul>\n  </section>` : "",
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
    ...(a.arc ? arcMd(a.arc, supMd) : ["## The 10-second version", "", ...skim.map((x) => `- ${mdText(x)}`)]),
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
  writePage(route, page({ route, title: `${x.name} · ${SITE_NAME}`, description, image: imageFor(`for-${x.id}`), body,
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
    `  <p><a href="/articles">All articles</a></p>`,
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
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({ route, title: `The Relish Arcade · ${SITE_NAME}`, description, image: "/story/char-mango.webp", body,
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "The Relish Arcade", description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}
{
  const route = "/you";
  const trail = [[SITE_NAME, "/"], ["Future You", route]];
  const description = "See the habits you could build in 3, 6 or 12 months.";
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <h1>Future You</h1>`, `  <p>${esc(description)}</p>`,
    `  <p><a href="/play">The Relish Arcade</a> · <a href="/articles">All articles</a></p>`,
    footHtml(), `</main>`,
  ].join("\n");
  writePage(route, page({ route, title: `Future You · ${SITE_NAME}`, description, image: "/story/char-carrot.webp", body,
    ld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "Future You", description, url: abs(route), publisher: ORG }, crumbs(trail)] }));
}

// ---------- v2 pages: home, nutrients, plate, foods, diya, glossary ----------
// The head (title + lede) of a v2 page, read from its <PageHead ...> in the JSX: plain strings or { real: "…" } pairs.
// While a page is still the v2 stub, the fallback is used, so a half-built page never ships "This page is being built".
function headOf(file, fallback) {
  if (!fs.existsSync(path.join(ROOT, file))) return fallback;
  const src = rd(file);
  if (/STUB \(v2 foundation\)/.test(src)) return fallback;
  const tag = (/<PageHead\b([\s\S]*?)\/?>/.exec(src) || [])[1] || "";
  const prop = (name) => {
    const m = new RegExp(`\\b${name}=(?:"([^"]*)"|\\{\\s*\\{[^}]*?real:\\s*"([^"]*)"|\\{\\s*"([^"]*)"\\s*\\})`).exec(tag);
    return m ? (m[1] ?? m[2] ?? m[3]) : "";
  };
  const title = prop("title"), lede = prop("lede");
  return { title: title || fallback.title, lede: lede || fallback.lede };
}
const TODAY = arg("--today") || process.env.RELEASE_TODAY || new Date().toISOString().slice(0, 10);
const simplePage = (route, crumb, h, extraBody = [], { image, ld = [], type = "WebPage" } = {}) => {
  const trail = route === "/" ? [[SITE_NAME, "/"]] : [[SITE_NAME, "/"], [crumb, route]];
  const body = [`<main class="seo-static">`, navHtml(trail), `  <h1>${esc(h.title)}</h1>`, h.lede ? `  <p>${esc(h.lede)}</p>` : "", ...extraBody, footHtml(), `</main>`].filter(Boolean).join("\n");
  writePage(route, page({ route, title: route === "/" ? `${SITE_NAME}: ${h.title}` : `${h.title} · ${SITE_NAME}`, description: mdText(h.lede || SITE_DESC), image, body,
    ld: [{ "@context": "https://schema.org", "@type": type, name: h.title, description: mdText(h.lede || SITE_DESC), url: abs(route), publisher: ORG }, crumbs(trail), ...ld] }));
};

// nutrients: the bite-sized atlas (src/nutrients/data, generated by scripts/nutrients/build-nutrients.mjs)
const NUT_DIR = path.join(ROOT, "src/nutrients/data");
const nutIndex = fs.existsSync(path.join(NUT_DIR, "index.json")) ? readJSON("src/nutrients/data/index.json") : { groups: [], nutrients: [] };
const nutOut = nutIndex.nutrients.filter((n) => n.release && n.release <= TODAY);
const nutData = new Map(nutOut.map((n) => [n.id, readJSON(`src/nutrients/data/${n.id}.json`)]));
const nutMd = new Map();
for (const n of nutData.values()) {
  const route = `/nutrients/${n.id}`;
  const trail = [[SITE_NAME, "/"], ["Nutrients", "/nutrients"], [n.name, route]];
  const S = n.refs;
  const sup = (ids) => (ids?.length ? ` <sup>${ids.map((i) => `<a href="#src-${i}">[${i}]</a>`).join("")}</sup>` : "");
  const supMd = (ids) => (ids?.length ? ` [${ids.join(", ")}]` : "");
  // sections as [heading, [{ text, refs }], isList]: rendered both as HTML and as the markdown twin
  const d = n.deep;
  const sections = [
    ["What it does for you", [{ text: n.does.real }], false],
    ["Where to get it", n.foods.slice(0, 5).map((f) => ({ text: `${f.food}: ${f.amount}${f.sa ? " (South Asian)" : ""}`, refs: f.refs })), true],
    n.need ? ["How much", [...n.need.rows.map((r) => ({ text: `${r.label}: ${r.text}` })), ...(n.need.turnover ? [{ text: `Turnover: ${n.need.turnover}` }] : [])].map((x, i, a) => (i === a.length - 1 ? { ...x, refs: n.need.refs } : x)), true] : null,
    n.risk ? ["Signs you're short, and who's at risk", [
      ...(n.risk.signs ? [{ text: `${n.risk.name ? n.risk.name + ". " : ""}${n.risk.signs}`, refs: n.risk.refs }] : []),
      ...(n.risk.india ? [{ text: `In India. ${n.risk.india}`, refs: n.risk.refs }] : []),
      ...n.risk.conditional.map((c) => ({ text: `${c.state}${c.evidence ? ` (${c.evidence} evidence)` : ""}: ${c.effect}`, refs: c.refs })),
    ], false] : null,
    ["Deep dive: the full atlas entry", [
      ...(d.why ? [{ text: d.why }] : []),
      ...d.reactions.map((r) => ({ text: `${r.name}${r.role ? `: ${r.role}` : ""}${r.enzyme ? `. ${r.enzyme}` : ""}${r.where ? `. ${r.where}` : ""}`, refs: r.refs })),
      ...(n.foods.length > 5 ? n.foods.slice(5).map((f) => ({ text: `${f.food}: ${f.amount}`, refs: f.refs })) : []),
      ...(d.deficiency?.global ? [{ text: `Worldwide. ${d.deficiency.global}`, refs: d.deficiency.refs }] : []),
      ...(d.deficiency?.india && d.deficiency.india !== n.risk?.india ? [{ text: `India. ${d.deficiency.india}`, refs: d.deficiency.refs }] : []),
      ...(d.excess ? [{ text: `Too much. ${d.excess.text}`, refs: d.excess.refs }] : []),
      ...(d.evolution ? [{ text: `Why we cannot simply make it. ${d.evolution.text}`, refs: d.evolution.refs }] : []),
      ...(d.concentrators?.text ? [{ text: `The creatures that carry it. ${d.concentrators.text}`, refs: d.concentrators.refs }] : []),
      ...d.ancestry.map((a) => ({ text: `${a.population}: ${a.claim}${a.practical ? ` ${a.practical}` : ""}`, refs: a.refs })),
      ...d.deeper.map((x) => ({ text: `${x.title}. ${x.body}`, refs: x.refs })),
    ], false],
  ].filter((s) => s && s[1].some((x) => x.text));
  const description = mdText(`${n.lede.real} ${n.does.real}`).slice(0, 300);
  const body = [
    `<main class="seo-static">`, navHtml(trail), `  <article>`,
    `  <header>\n    <p class="meta">${esc(n.classLabel)} · ${esc(n.statusLabel)}</p>\n    <h1>${esc(n.name)}</h1>\n    <p>${esc(n.lede.real)}</p>\n  </header>`,
    ...sections.map(([h, items, list]) => `  <section>\n    <h2>${esc(h)}</h2>\n${list
      ? `    <ul>\n${items.map((x) => `      <li>${esc(x.text)}${sup(x.refs)}</li>`).join("\n")}\n    </ul>`
      : items.map((x) => `    <p>${esc(x.text)}${sup(x.refs)}</p>`).join("\n")}\n  </section>`),
    S.length ? `  <section>\n    <h2>Sources</h2>\n    <ol>\n${S.map((r) => `      <li id="src-${r.n}"><a href="${esc(safeUrl(r.url))}" rel="noopener">${esc(r.title)}</a>${r.publisher ? ` (${esc(r.publisher)}${r.year ? `, ${esc(r.year)}` : ""})` : ""}</li>`).join("\n")}\n    </ol>\n  </section>` : "",
    `  <p><a href="/nutrients">All nutrients</a> · <a href="/plate">The plate</a> · <a href="/atlas#n=${esc(n.id)}">In the full atlas</a></p>`,
    `  </article>`, footHtml(`<a href="${route}.md">Markdown version</a> · `), `</main>`,
  ].filter(Boolean).join("\n");
  writePage(route, page({
    route, title: `${n.name}: what it does, where to get it, how much · ${SITE_NAME}`, description, type: "article", body,
    image: n.image?.real?.kind === "photo" ? n.image.real.src : undefined,
    ld: [{ "@context": "https://schema.org", "@type": "Article", headline: n.name, description, url: abs(route), mainEntityOfPage: abs(route), inLanguage: "en",
      about: { "@type": "Thing", name: n.name }, datePublished: n.release, author: ORG, publisher: ORG, isAccessibleForFree: true,
      citation: S.filter((r) => safeUrl(r.url)).map((r) => ({ "@type": "CreativeWork", name: r.title, url: r.url })) }, crumbs(trail)],
    extraHead: `<link rel="alternate" type="text/markdown" href="${esc(abs(route))}.md" />`,
  }), n.release);
  const md = [
    `# ${mdText(n.name)}`, "", `> ${mdText(n.lede.real)}`, "", `URL: ${abs(route)}  `, `Kind: ${n.classLabel} · ${n.statusLabel}  `, `Published: ${n.release}`, "",
    ...sections.flatMap(([h, items, list]) => [`## ${h}`, "", ...items.flatMap((x) => (list ? [`- ${mdText(x.text)}${supMd(x.refs)}`] : [`${mdText(x.text)}${supMd(x.refs)}`, ""])), ...(list ? [""] : [])]),
    ...(S.length ? ["## Sources", "", ...S.map((r) => `${r.n}. ${safeUrl(r.url) ? `[${mdLinkText(r.title)}](${r.url})` : mdText(r.title)}`), ""] : []),
  ].join("\n");
  writeFile(`nutrients/${n.id}.md`, md);
  written.md.push(`nutrients/${n.id}`);
  nutMd.set(n.id, md);
}
{
  const route = "/nutrients";
  const h = headOf("src/nutrients/NutrientsIndex.jsx", { title: "One nutrient at a time", lede: "Short, sourced articles: what each nutrient does, where to get it and how much you need." });
  const gl = nutIndex.groups.map((g) => ({ ...g, items: nutOut.filter((n) => n.group === g.id) })).filter((g) => g.items.length);
  simplePage(route, "Nutrients", h, [
    ...gl.map((g) => `  <section>\n    <h2>${esc(g.label)}</h2>\n    <ul>\n${g.items.map((n) => `      <li><a href="/nutrients/${esc(n.id)}">${esc(n.name)}</a>: ${esc(n.line.real)}</li>`).join("\n")}\n    </ul>\n  </section>`),
    `  <p><a href="/atlas">The full atlas</a> · <a href="/plate">The plate</a></p>`,
  ], { type: "CollectionPage" });
}

// the other v2 pages: head + a short static body (their own agents own the JSX; text is read from it once built)
const GLOSS = readJSON("src/content/glossary.json").entries || [];
{
  const h = headOf("src/plate/PlatePage.jsx", { title: "The plate", lede: "Build a day of whole-food meals and watch the nutrient bar fill: the interactive plate from the Relish atlas." });
  simplePage("/plate", "The plate", h, [`  <p><a href="/plate/build">Build your plate</a> · <a href="/nutrients">Nutrients, one at a time</a> · <a href="/atlas">The full atlas</a></p>`]);
}
{
  const B = readJSON("src/plate/build/foods.json");
  simplePage("/plate/build", "Build your plate", { title: "Build your plate", lede: "Type or say what's on your plate in cups, spoons and pieces, drag the foods on, and get an estimate of its energy and nutrients, a recipe and a shopping list. Every number comes from USDA FoodData Central." }, [
    `  <p>${B.foods.length} foods, each with nutrients per 100 g and the cup, spoon and piece weights USDA measured (${esc(B.source.name)}). An estimate for one plate: no daily totals, targets or food log.</p>`,
    `  <p><a href="/plate">The plate</a> · <a href="/nutrients">Nutrients</a></p>`,
  ]);
}
{
  const h = headOf("src/foods/FoodsIndex.jsx", { title: "Foods, inside and out", lede: "Everyday foods, part by part, and where in each one the nutrients sit." });
  // when the foods agent ships a data index (src/foods/data/index.json: [{ id, name }] or { foods: [...] }), list it
  // one file per food (src/foods/data/<id>.json, written by scripts/foods/build-anatomy.mjs); words are { real, cozy }
  const real = (v) => (v && typeof v === "object" ? v.real ?? v.cozy : v);
  const FD = path.join(ROOT, "src/foods/data");
  const foods = fs.existsSync(FD) ? fs.readdirSync(FD).filter((f) => f.endsWith(".json") && f !== "index.json")
    .map((f) => readJSON(`src/foods/data/${f}`)).filter((x) => x?.id && x.name).map((x) => ({ ...x, name: real(x.name), lede: real(x.lede) })) : [];
  for (const x of foods) {
    simplePage(`/foods/${x.id}`, x.name, { title: x.name, lede: x.lede || "" }, [
      `  <p>${esc(real(x.view) || "")}</p>`,
      `  <p>Numbers are USDA FoodData Central values per 100 g of each part. <a href="/foods">All foods</a> · <a href="/nutrients">Nutrients</a></p>`,
    ]);
  }
  simplePage("/foods", "Foods", h, [
    foods.length ? `  <ul>\n${foods.map((x) => `    <li><a href="/foods/${esc(x.id)}">${esc(x.name || x.title)}</a></li>`).join("\n")}\n  </ul>` : "",
    `  <p><a href="/nutrients">Nutrients, one at a time</a> · <a href="/plate">The plate</a></p>`,
  ], { type: "CollectionPage" });
}
{
  const h = headOf("src/body/BodyPage.jsx", { title: "Digestion simulator", lede: "Follow a fruit from the first bite: where it goes, how its energy is extracted, stored and lost, with every rate sourced." });
  simplePage("/body", "Digestion simulator", { title: h.title || "Digestion simulator", lede: h.lede }, [
    `  <p>Sources for every rate are listed on the page. <a href="/foods/apple">Inside an apple</a> · <a href="/nutrients">Nutrients</a></p>`,
  ]);
}
{
  const h = headOf("src/active/ActivePage.jsx", { title: "Little missions for real days", lede: "Small missions to move, cook and rest, picked for your days. You decide what's enough." });
  simplePage("/active", "Active mode", h, [
    `  <p>Tell Relish about your days (school or work, kitchen, time, budget, the moving you enjoy) and get a batch of small missions, each linked to the article that explains why. No ranks, nothing that resets if you miss a day, nothing about your body: you pick a weekly "enough", and when you reach it you are done.</p>`,
    `  <p><a href="/articles">All articles</a> · <a href="/plate/build">Build your plate</a></p>`,
  ]);
}
{
  const h = headOf("src/home/DiyaPage.jsx", { title: "Diya", lede: "Meet Diya Shenoy, who runs Relish, and how coaching with her works." });
  simplePage("/diya", "Diya", h, [`  <p><a href="/articles">Read the articles</a> · <a href="/nutrients">Nutrients</a></p>`], { type: "AboutPage" });
}
// get certified: every route's checklist in plain HTML, with its sources (src/certified/routes.js)
{
  const { ROUTES: CERT, SOURCES: CS, COUNTRIES: CC, CHECKED } = await import("../../src/certified/routes.js");
  const src = (k) => `<a href="${esc(CS[k][2])}">${esc(CS[k][0])}: ${esc(CS[k][1])}</a>`;
  simplePage("/certified", "Get certified", headOf("src/certified/CertifiedPage.jsx", { title: "Get certified in nutrition", lede: "Pick a route. Tick off one step at a time." }),
    CC.map(([c, l]) => `  <h2>${esc(l)}</h2>\n  <ul>\n${CERT.filter((r) => r.country === c).map((r) => `    <li><a href="/certified/${r.id}">${esc(r.name)}</a>: ${esc(r.for)} ${esc(r.time)}</li>`).join("\n")}\n  </ul>`));
  for (const r of CERT) simplePage(`/certified/${r.id}`, r.name, { title: `${r.name}, ${CC.find(([c]) => c === r.country)[1]}: the checklist`, lede: r.for }, [
    `  <p>You can: ${esc(r.can)}</p>\n  <p>You can't: ${esc(r.cannot)}</p>\n  <p>Time: ${esc(r.time)}</p>`,
    `  <ol>\n${r.steps.map((s) => `    <li><strong>${esc(s.t)}</strong>. ${esc(s.do)}${s.why && !s.noWhy ? ` Why: ${esc(s.why)}` : ""}${s.q.length ? ` Sources: ${[...new Set(s.q.map((x) => x[0]))].map(src).join("; ")}.` : ""}</li>`).join("\n")}\n  </ol>`,
    `  <h2>What it costs</h2>\n  <ul>\n${r.costs.map(([w, m, k]) => `    <li>${esc(w)}: ${esc(m)}${k ? ` (${src(k)})` : ""}</li>`).join("\n")}\n  </ul>`,
    `  <h2>What we couldn't check</h2>\n  <ul>\n${r.gaps.map((g) => `    <li>${esc(g)}</li>`).join("\n")}\n  </ul>\n  <p>Official pages read on ${CHECKED}. The official body has the final word. <a href="/certified">All routes</a></p>`,
  ]);
}
{
  const h = headOf("src/glossary/GlossaryPage.jsx", { title: "Words, decoded", lede: "" });
  const lede = h.lede && !/\$\{/.test(h.lede) ? h.lede : `${GLOSS.length} words you'll meet on Relish: what each one means, and what it quietly implies.`;
  simplePage("/glossary", "Glossary", { title: h.title, lede }, [
    `  <dl>\n${GLOSS.map((e) => `    <dt id="g-${esc(e.id)}"><strong>${esc(e.term)}</strong></dt>\n    <dd>${esc(e.short)}${e.connotation ? ` ${esc(e.connotation)}` : ""}${(e.links || []).length ? ` (${e.links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(", ")})` : ""}</dd>`).join("\n")}\n  </dl>`,
  ], { type: "DefinedTermSet" });
}

// how we grade evidence (src/method/HowWeGrade.jsx): the four badges, in plain HTML for readers without JavaScript
{
  const h = headOf("src/method/HowWeGrade.jsx", { title: "How we grade evidence", lede: "What the evidence badges on Relish mean." });
  const src = rd("src/method/HowWeGrade.jsx");
  const levels = [...src.matchAll(/\["(strong|moderate|weak|none)", "([^"]+)", "[^"]+",\s*"([^"]+)"\]/g)].map((m) => [m[2], m[3]]);
  simplePage("/how-we-grade", "How we grade evidence", h, [
    `  <h2>The four badges</h2>\n  <dl>\n${levels.map(([l, d]) => `    <dt><strong>${esc(l)}</strong></dt>\n    <dd>${esc(d)}</dd>`).join("\n")}\n  </dl>`,
    `  <p>Sources: <a href="https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-14">Cochrane Handbook, chapter 14</a> · <a href="https://uspstf.ahrq.gov/uspstf/about-uspstf/methods-and-processes/grade-definitions">USPSTF grade definitions</a> · <a href="/glossary">Glossary</a></p>`,
  ]);
}

// home: "/" is index.html itself. Cloudflare Pages also serves index.html as the SPA fallback for any route without a
// file, so it gets the home title, description and a static body but NO canonical/og:url (a fallback route must not
// claim to be "/"). The markers let a re-run strip it again (see TEMPLATE above).
{
  const h = headOf("src/home/Home.jsx", { title: "Eat with evidence", lede: SITE_DESC });
  const trail = [[SITE_NAME, "/"]];
  const description = mdText(h.lede || SITE_DESC);
  const body = [
    `<!--seo:body--><main class="seo-static">`, `  <h1>${esc(SITE_NAME)}: ${esc(h.title)}</h1>`, `  <p>${esc(description)}</p>`,
    `  <ul>`, `    <li><a href="/articles">Read: the mini-articles</a></li>`, `    <li><a href="/nutrients">Nutrients, one at a time</a></li>`,
    `    <li><a href="/plate">The plate</a></li>`, `    <li><a href="/certified">Get certified in nutrition</a></li>`, `    <li><a href="/diya">Diya</a></li>`, `  </ul>`,
    footHtml(), `</main><!--/seo:body-->`,
  ].join("\n");
  const html = page({ route: "/", title: `${SITE_NAME}: ${h.title}`, description, body, canonical: false,
    ld: [{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: abs("/"), description, publisher: ORG }, crumbs(trail)] })
    .replace(`<div id="root">\n<!--seo:body-->`, `<div id="root"><!--seo:body-->`).replace(`<!--/seo:body-->\n</div>`, `<!--/seo:body--></div>`);
  writeFile("index.html", html);
}

// ---------- sitemap ----------
{
  // /story is a client redirect to / in v2, so it is not listed (its static page stays for old links)
  const urls = [{ loc: abs("/") }, ...written.urls.filter((u) => u.loc !== abs("/story"))];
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
    `- [Home](${abs("/")}): ${SITE_DESC}`,
    `- [All articles](${abs("/articles")}): every article, grouped by kind`,
    `- [Nutrients](${abs("/nutrients")}): one short, sourced article per nutrient (what it does, where to get it, how much, who is at risk); new ones every week`,
    `- [The plate](${abs("/plate")}): the interactive plate: build a day of meals and watch the nutrient bar fill`,
    `- [Build your plate](${abs("/plate/build")}): type or say a meal in cups and spoons; USDA-sourced estimate, recipe and shopping list`,
    `- [Get certified](${abs("/certified")}): checklists for becoming a dietitian or nutritionist in the United States, the United Kingdom and India, each step sourced to the official page`,
    `- [Diya](${abs("/diya")}): who runs Relish, and coaching`,
    `- [Who it's for](${abs("/for")}): landing pages by reader (${AUD.map((x) => x.name).join(", ")})`,
    "",
    ...(nutData.size ? ["## Nutrients", "", ...[...nutData.values()].map((n) => `- [${mdLinkText(n.name)}](${abs(`/nutrients/${n.id}`)}.md): ${mdText(n.lede.real)}`), ""] : []),
    ...groups.flatMap((g) => [`## Articles: ${g.label}`, "", ...g.items.map((a) => `- [${mdLinkText(a.title)}](${abs(`/articles/${a.slug}`)}.md): ${mdText(a.dek)}`), ""]),
    "## Optional",
    "",
    `- [Glossary](${abs("/glossary")}): ${GLOSS.length} words you'll meet on Relish, defined`,
    `- [Foods](${abs("/foods")}): everyday foods, part by part`,
    `- [The Short Version](${abs("/story")}): ${mdText(CHAPTERS[0]?.steps?.map((s) => s.text).join(" "))}`,
    `- [An Atlas of Nutrients](${abs("/atlas")}): plates on every essential nutrient, where it is found and what it does`,
    ...AUD.map((x) => `- [${mdLinkText(x.name)}](${abs(`/for/${x.id}`)}): ${mdText(x.title)}`),
    `- [The Relish Arcade](${abs("/play")}): small games built on real food tables and sourced articles`,
    `- [Future You](${abs("/you")}): a character sheet of abilities and habits, never a body`,
    `- [Active mode](${abs("/active")}): small missions to move, cook and rest, matched to your days; a weekly "enough", no ranks, nothing that resets`,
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
    ...[...nutMd.values()].map((md) => `${md}\n\n---\n`),
  ];
  writeFile("llms-full.txt", full.join("\n"));
}

console.log(`prerender: ${written.html.length} HTML pages (${articles.length} articles), ${written.md.length} markdown twins, sitemap ${written.urls.length + 1} URLs, robots.txt, llms.txt, llms-full.txt -> ${path.relative(ROOT, DIST) || DIST}`);
console.log(`prerender: ${nutData.size}/${nutIndex.nutrients.length} nutrient articles released as of ${TODAY} (src/content/release.json); home head written into index.html`);
console.log(`prerender: site ${SITE}; git dates for ${articles.filter((a) => DATES.has(a.file)).length}/${articles.length} articles`);
