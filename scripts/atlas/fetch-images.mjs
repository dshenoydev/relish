#!/usr/bin/env node
// Resolves every `wiki` page title used in src/atlas/data/*.json to a Wikipedia/Wikimedia thumbnail,
// writing src/atlas/data/images.json. Titles with no lead image are simply absent, and the UI renders
// no snapshot for them (never a broken image).  Run: node scripts/atlas/fetch-images.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = path.join(ROOT, "src/atlas/data");
const OUT = path.join(DATA, "images.json");
const UA = "RelishNutrientAtlas/1.0 (https://github.com/dshenoydev/relish)";

function collectWiki(node, out) {
  if (Array.isArray(node)) node.forEach((x) => collectWiki(x, out));
  else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if ((k === "wiki" || /Wiki$/.test(k)) && typeof v === "string" && v.trim()) out.add(v.trim());
      else collectWiki(v, out);
    }
  }
}

const titles = new Set();
for (const f of fs.readdirSync(DATA)) {
  if (!f.endsWith(".json") || f === "images.json" || f === "worldbank.json") continue;
  collectWiki(JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")), titles);
}

const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const out = {};
const missing = [];
const list = [...titles].sort();
let i = 0;
async function worker() {
  while (i < list.length) {
    const t = list[i++];
    // keep resolved entries (with their licence fields) and entries scripts/images/fetch-licences.mjs dropped as non-free
    if (prev[t]?.thumb || prev[t]?.dropped) { out[t] = prev[t]; continue; }
    await new Promise((r) => setTimeout(r, 700)); // stay under Wikipedia's REST rate limit
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}`, { headers: { "user-agent": UA } });
      if (!res.ok) { missing.push(`${t} (HTTP ${res.status})`); continue; }
      const j = await res.json();
      const src = j.thumbnail?.source || j.originalimage?.source;
      if (!src) { missing.push(`${t} (no lead image)`); continue; }
      out[t] = {
        thumb: src.replace(/\/\d+px-/, "/400px-").replace(/\?.*$/, ""),
        page: j.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(t)}`,
        credit: `Wikipedia · ${j.title}`,
      };
    } catch (e) {
      missing.push(`${t} (${e.message})`);
    }
  }
}
await Promise.all(Array.from({ length: 2 }, worker));

// verify the rewritten 400px thumbnails actually exist; fall back to the API's own URL if not
for (const [t, v] of Object.entries(out)) {
  if (!v.thumb) continue;
  const r =await fetch(v.thumb, { method: "HEAD", headers: { "user-agent": UA } }).catch(() => null);
  if (!r || !r.ok) {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}`, { headers: { "user-agent": UA } });
    const j = res.ok ? await res.json() : {};
    if (j.thumbnail?.source) v.thumb = j.thumbnail.source.replace(/\?.*$/, "");
    else { delete out[t]; missing.push(`${t} (thumbnail unreachable)`); }
  }
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(`${Object.keys(out).length}/${titles.size} titles resolved to images`);
console.log("Next: node scripts/images/fetch-licences.mjs (adds licence + author, drops non-free images)");
if (missing.length) console.log("No image for:\n  " + missing.join("\n  "));
