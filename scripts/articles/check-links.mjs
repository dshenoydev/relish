// Fetches every source URL cited by the mini-articles that is NOT already in the verified research/atlas lists
// (the "new sources" check-articles.mjs prints), and reports dead links. DOIs are also matched against their
// registered title (OpenAlex) so a mistyped DOI can't silently point at the wrong paper.
//   node scripts/articles/check-links.mjs          new sources only
//   node scripts/articles/check-links.mjs --all    every ref
// 403/429 and similar are reported as "blocked" (many publishers and .gov sites refuse scripts), not as dead.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const DIR = path.join(ROOT, "src/articles/content");
const all = process.argv.includes("--all");
const normUrl = (u) => u.replace(/[).,;]+$/, "").replace(/\/$/, "").replace(/^http:/, "https:").toLowerCase();

const VERIFIED = new Set();
for (const f of fs.readdirSync(path.join(ROOT, "research/12-personas/raw"))) {
  for (const m of fs.readFileSync(path.join(ROOT, "research/12-personas/raw", f), "utf8").matchAll(/https?:\/\/\S+/g)) VERIFIED.add(normUrl(m[0]));
}
for (const f of fs.readdirSync(path.join(ROOT, "src/atlas/data")).filter((f) => f.endsWith(".json"))) {
  for (const m of fs.readFileSync(path.join(ROOT, "src/atlas/data", f), "utf8").matchAll(/"url"\s*:\s*"(https?:[^"]+)"/g)) VERIFIED.add(normUrl(m[1]));
}

const refs = new Map(); // url -> { title, slugs: [] }
for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
  const a = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
  for (const r of Object.values(a.refs || {})) {
    if (!r?.url || (!all && VERIFIED.has(normUrl(r.url)))) continue;
    const e = refs.get(r.url) || { title: r.title, slugs: [] };
    e.slugs.push(a.slug);
    refs.set(r.url, e);
  }
}

const words = (s) => String(s || "").toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3);
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) relish-linkcheck", accept: "text/html,application/pdf,*/*" };
const dead = [], blocked = [], mismatch = [];
let ok = 0;
const list = [...refs.entries()];
for (let i = 0; i < list.length; i += 6) {
  await Promise.all(list.slice(i, i + 6).map(async ([url, e]) => {
    let status = 0;
    try {
      const r = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(25000) });
      status = r.status;
    } catch (err) { status = -1; }
    const where = `${url}  (${e.slugs.join(", ")})`;
    if (status === 404 || status === 410) dead.push(`${status} ${where}`);
    else if (status >= 400 || status === -1) blocked.push(`${status === -1 ? "timeout/err" : status} ${where}`);
    else ok++;
    const doi = url.match(/doi\.org\/(10\.\S+)/i)?.[1];
    if (doi) {
      const j = await fetch(`https://api.openalex.org/works/doi:${doi}`).then((x) => x.json()).catch(() => null);
      const real = j?.title || "";
      const tw = words(real), cw = new Set(words(e.title));
      const hit = tw.length ? tw.filter((w) => cw.has(w)).length / tw.length : 0;
      if (!real) mismatch.push(`no DOI record: ${doi}`);
      else if (hit < 0.5) mismatch.push(`${doi}\n    cited: ${e.title}\n    real:  ${real}`);
    }
  }));
}
console.log(`${all ? "all" : "new"} sources: ${refs.size} · ok ${ok} · blocked ${blocked.length} · dead ${dead.length} · DOI title problems ${mismatch.length}`);
if (dead.length) console.log(`\nDEAD (fix or remove):\n  ${dead.join("\n  ")}`);
if (mismatch.length) console.log(`\nDOI TITLE CHECK:\n  ${mismatch.join("\n  ")}`);
if (blocked.length) console.log(`\nBLOCKED for scripts (open by hand to confirm):\n  ${blocked.join("\n  ")}`);
process.exit(dead.length || mismatch.some((m) => !m.startsWith("no DOI")) ? 1 : 0);
