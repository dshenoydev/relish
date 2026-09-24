#!/usr/bin/env node
// Re-checks links the parallel validator could not confirm (HTTP 429 rate limits, 403 bot walls).
// PubMed URLs are confirmed through NCBI E-utilities (the official API); everything else is
// re-fetched slowly, one at a time, with a browser user agent. Appends results to REPORT.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = path.join(ROOT, "research/atlas/verification");
const links = JSON.parse(fs.readFileSync(path.join(DIR, "links.json"), "utf8"));
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const todo = Object.entries(links).filter(([, r]) => !(r.status >= 200 && r.status < 400));
const pmids = [];
const others = [];
for (const [u] of todo) {
  const m = u.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/);
  if (m) pmids.push([u, m[1]]);
  else others.push(u);
}

const ok = [], bad = [];
// PubMed: batch esummary, 100 ids per call
for (let i = 0; i < pmids.length; i += 100) {
  const chunk = pmids.slice(i, i + 100);
  const res = await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${chunk.map((c) => c[1]).join(",")}`);
  const j = await res.json();
  for (const [u, id] of chunk) {
    const rec = j.result?.[id];
    if (rec && !rec.error && rec.title) ok.push(`${u} — PubMed: "${rec.title.slice(0, 90)}"`);
    else bad.push(`${u} — PMID ${id} not found in PubMed`);
  }
  await sleep(400);
}
for (const u of others) {
  // DOIs: confirm in the Crossref registry (publishers often bot-wall the landing page).
  const doi = u.match(/doi\.org\/(10\.\d{4,}\/[^\s?#]+)/)?.[1];
  if (doi) {
    await sleep(300);
    try {
      const j = await (await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`)).json();
      const t = j?.message?.title?.[0];
      if (t) { ok.push(`${u} — Crossref: "${t.slice(0, 90)}"`); continue; }
    } catch {}
  }
  let status = 0;
  for (let attempt = 0; attempt < 2 && !(status >= 200 && status < 400); attempt++) {
    await sleep(1500);
    try {
      const r = await fetch(u, { redirect: "follow", headers: { "user-agent": BROWSER_UA, accept: "text/html,application/pdf,*/*", "accept-language": "en-US,en" } });
      status = r.status;
    } catch { status = -1; }
  }
  (status >= 200 && status < 400 ? ok : bad).push(`${u} — HTTP ${status}`);
}

const md = [
  "", "## Recheck of rate-limited and bot-blocked links", `Run: ${new Date().toISOString()}`, "",
  `Confirmed: ${ok.length} · Still unconfirmed: ${bad.length}`, "",
  "### Still unconfirmed (open by hand in a browser)", ...(bad.length ? bad.map((b) => `- ${b}`) : ["None."]),
  "", "### Confirmed", ...ok.map((o) => `- ${o}`),
].join("\n");
fs.appendFileSync(path.join(DIR, "REPORT.md"), md + "\n");
console.log(`rechecked ${todo.length}: confirmed ${ok.length}, unconfirmed ${bad.length}`);
bad.forEach((b) => console.log("  " + b));
