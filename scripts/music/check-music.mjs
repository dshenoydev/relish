#!/usr/bin/env node
// Site music check (docs/music.md). Exits 1 on any error.
//   - every route in src/content/music.json names a theme that exists
//   - every theme has id (= its key), title, credit, licence, source, and a `synth` or a `file` (or both); a theme with
//     `byWorld` is checked per variant (real required, cozy optional), each variant merged over the theme
//   - files are named after the track: /music/<id>.mp3, or /music/<id>-real.mp3 / <id>-cozy.mp3 for byWorld variants
//   node scripts/music/check-music.mjs --files   prints every track id and the file name it expects
//   - `synth` themes compile (bar lengths, tokens, scales, sounds) in src/ui/musicSynth.js
//   - `file` exists under public/, is an .mp3/.ogg/.m4a, and is at most ~3 MB
//   - every arcade game in src/play/registry.js has its own route and theme
//   - a sample of paths resolves to the expected theme (first match wins)
//   node scripts/music/check-music.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (...a) => path.join(ROOT, ...a);
const M = JSON.parse(fs.readFileSync(P("src/content/music.json"), "utf8"));
const { THEMES, compile } = await import(pathToFileURL(P("src/ui/musicSynth.js")).href);
const errs = [];
const err = (m) => errs.push(m);

for (const r of M.routes) {
  if (!r.path || !r.theme) err(`route ${JSON.stringify(r)}: needs path and theme`);
  else if (!M.themes[r.theme]) err(`route ${r.path}: theme "${r.theme}" is not in themes`);
}
const used = new Set(M.routes.map((r) => r.theme));
let secs = [];
// a theme, or each of its byWorld variants merged over it, is one playable "track"
const tracks = [];
for (const [k, t] of Object.entries(M.themes)) {
  if (t.id !== k) err(`theme ${k}: id is "${t.id}"`);
  if (!used.has(k)) err(`theme ${k}: no route uses it`);
  if (t.byWorld) {
    for (const w of Object.keys(t.byWorld)) if (!["real", "cozy"].includes(w)) err(`theme ${k}: byWorld.${w} is not a world (real, cozy)`);
    if (!t.byWorld.real) err(`theme ${k}: byWorld needs a real variant (the fallback)`);
    for (const [w, v] of Object.entries(t.byWorld)) tracks.push([`${k}-${w}`, { ...t, ...v }]);
  } else tracks.push([k, t]);
}
if (process.argv.includes("--files")) { console.log(tracks.map(([k, t]) => `${k}\tpublic/music/${k}.mp3\t${t.title}${t.file ? "\t(has file)" : ""}`).join("\n")); process.exit(0); }
for (const [k, t] of tracks) {
  for (const f of ["title", "credit", "licence", "source"]) if (!t[f]) err(`theme ${k}: missing ${f}`);
  if (!t.synth && !t.file) err(`theme ${k}: needs synth or file`);
  if (t.file && t.file !== `/music/${k}.mp3`) err(`theme ${k}: file should be /music/${k}.mp3, got ${t.file}`);
  if (t.synth) {
    if (!THEMES[t.synth]) err(`theme ${k}: synth "${t.synth}" is not in src/ui/musicSynth.js`);
    else try { secs.push([k, compile(t.synth).loopSeconds]); } catch (e) { err(`theme ${k}: ${e.message}`); }
  }
  if (t.file) {
    const f = P("public", t.file);
    if (!/^\/music\/[a-z0-9-]+\.(mp3|ogg|m4a)$/.test(t.file)) err(`theme ${k}: file should be /music/<id>.mp3, got ${t.file}`);
    else if (!fs.existsSync(f)) err(`theme ${k}: ${t.file} not found in public/`);
    else if (fs.statSync(f).size > 3.2 * 1024 * 1024) err(`theme ${k}: ${t.file} is ${(fs.statSync(f).size / 1048576).toFixed(1)} MB (keep it under ~3 MB)`);
    if (/suno/i.test(t.source || "") && !/pro|premier/i.test(t.licence || "")) err(`theme ${k}: a Suno file must say which paid plan (Pro or Premier) it was made on (licence)`);
  }
}
for (const k of Object.keys(THEMES)) if (!tracks.some(([, t]) => t.synth === k)) err(`musicSynth theme "${k}" is not in the manifest`);

const reg = fs.readFileSync(P("src/play/registry.js"), "utf8");
const games = [...reg.matchAll(/^\s*id: "([a-z0-9-]+)", tab:/gm)].map((m) => m[1]);
for (const g of games) {
  const r = M.routes.find((x) => x.path === `/play/${g}`);
  if (!r) err(`game ${g}: no /play/${g} route`);
  else if (r.theme === "arcade") err(`game ${g}: uses the hub theme; give it its own`);
}

// first-match resolution, same rules as src/ui/music.js
const match = (pat, p) => { const q = p.replace(/\/+$/, "") || "/"; if (pat === "*") return true; if (pat.endsWith("/*")) { const b = pat.slice(0, -2); return q === b || q.startsWith(b + "/"); } return q === pat; };
const themeFor = (p) => M.routes.find((r) => match(r.path, p))?.theme || null;
const expect = { "/play": "arcade", "/play/": "arcade", "/play/prize": "arcade", "/play/from-scratch": "from-scratch", "/plate/build": "plate-build",
  "/plate": "library", "/atlas": "atlas", "/story": "welcome", "/": "welcome", "/articles/back-on-track": "library", "/account": "welcome", "/home": "welcome" };
for (const [p, want] of Object.entries(expect)) if (themeFor(p) !== want) err(`path ${p} resolves to ${themeFor(p)}, expected ${want}`);

if (errs.length) { console.error(errs.map((e) => "✗ " + e).join("\n")); process.exit(1); }
console.log(`music ok: ${Object.keys(M.themes).length} themes (${tracks.length} tracks), ${M.routes.length} routes, ${games.length} games each with a theme; loops ${secs.map(([k, s]) => `${k} ${s.toFixed(1)}s`).join(", ")}`);
