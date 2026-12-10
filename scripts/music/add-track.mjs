#!/usr/bin/env node
// Drop a downloaded Suno track into the site (docs/music.md "Add a Suno track"). Copies the mp3 to
// public/music/<track>.mp3 and writes file, credit, licence and source into src/content/music.json. The synth theme
// stays as the fallback (data saver, offline, a file that fails to load).
//   node scripts/music/add-track.mjs --theme arcade --mp3 "C:/Users/me/Downloads/Doors Open.mp3" --plan pro --song https://suno.com/song/<id> --made-by "Amit Shenoy"
//   node scripts/music/add-track.mjs --theme welcome --world cozy --mp3 ... --plan premier --song ... --made-by ...
//   node scripts/music/add-track.mjs --theme arcade --remove            (back to the synth theme; deletes the mp3)
// Track ids and file names: node scripts/music/check-music.mjs --files
// Refuses: songs from the free (Basic) plan (Suno: "non-commercial purposes" only), files over ~3 MB, non-mp3 files.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MAN = path.join(ROOT, "src/content/music.json");
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const die = (m) => { console.error("✗ " + m); process.exit(1); };
const TERMS_READ = "2026-11-03";
const SYNTH = { credit: "Original theme for Relish, synthesised in the browser", licence: "Relish original", source: "src/ui/musicSynth.js" };

const M = JSON.parse(fs.readFileSync(MAN, "utf8"));
const id = opt("--theme");
const t = M.themes[id];
if (!t) die(`--theme must be one of: ${Object.keys(M.themes).join(", ")}`);
const world = opt("--world");
if (t.byWorld && !t.byWorld[world]) die(`theme ${id} has a version per world: add --world ${Object.keys(t.byWorld).join(" or --world ")}`);
if (!t.byWorld && world) die(`theme ${id} has one version for both worlds: leave out --world`);
const target = t.byWorld ? t.byWorld[world] : t;
const track = t.byWorld ? `${id}-${world}` : id;
const dest = path.join(ROOT, "public/music", `${track}.mp3`);

if (args.includes("--remove")) {
  delete target.file;
  if (t.byWorld) { delete target.credit; delete target.licence; delete target.source; delete target.madeBy; delete target.made; }
  else { Object.assign(target, SYNTH); delete target.madeBy; delete target.made; }
  if (fs.existsSync(dest)) fs.rmSync(dest);
  write();
  console.log(`✓ ${track}: back to the synth theme`);
  process.exit(0);
}

const src = opt("--mp3");
const plan = (opt("--plan") || "").toLowerCase();
const song = opt("--song");
const madeBy = opt("--made-by");
if (!src || !fs.existsSync(src)) die("--mp3 <path to the downloaded mp3> is required");
if (!["pro", "premier"].includes(plan)) die("--plan pro|premier is required. Free (Basic) plan songs are for non-commercial use only (help.suno.com/en/articles/2416769), so Relish can't use them.");
if (!song || !/^https:\/\/(www\.)?suno\.com\//.test(song)) die("--song <the song's suno.com URL> is required (it is the source line)");
if (!madeBy) die("--made-by \"<name of the Suno account holder>\" is required (Suno assigns the song to the subscriber; see docs/music.md)");
const buf = fs.readFileSync(src);
const mb = buf.length / 1048576;
if (mb > 3.2) die(`${path.basename(src)} is ${mb.toFixed(1)} MB; keep tracks under ~3 MB (trim to a loop, or re-encode at 128 kbps mono)`);
const isMp3 = buf.slice(0, 3).toString("latin1") === "ID3" || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
if (!isMp3) die(`${path.basename(src)} doesn't look like an mp3`);

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(src, dest);
const Plan = plan[0].toUpperCase() + plan.slice(1);
Object.assign(target, {
  file: `/music/${track}.mp3`,
  credit: `Made with Suno (${Plan} plan) for Relish`,
  licence: `Suno ${Plan} plan output: assigned to the subscriber, commercial use allowed under Suno's Terms of Service (read ${TERMS_READ})`,
  source: song,
  madeBy,
  made: new Date().toISOString().slice(0, 10),
});
write();
console.log(`✓ ${track}: ${path.relative(ROOT, dest)} (${mb.toFixed(2)} MB) and music.json updated. Now: node scripts/music/check-music.mjs`);

// same layout as the hand-written file: one line per theme / variant / route
function write() {
  const line = (o) => `{ ${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")} }`;
  const theme = (th) => {
    if (!th.byWorld) return line(th);
    const { byWorld, ...rest } = th;
    const head = line(rest).slice(0, -2);
    return `${head}, "byWorld": {\n${Object.entries(byWorld).map(([w, v]) => `      ${JSON.stringify(w)}: ${line(v)}`).join(",\n")} } }`;
  };
  const out = [
    "{",
    `  "$comment": ${JSON.stringify(M.$comment)},`,
    `  "volume": ${JSON.stringify(M.volume)},`,
    `  "themes": {`,
    Object.entries(M.themes).map(([k, th]) => `    ${JSON.stringify(k)}: ${theme(th)}`).join(",\n"),
    "  },",
    `  "routes": [`,
    M.routes.map((r) => `    ${line(r)}`).join(",\n"),
    "  ]",
    "}",
    "",
  ].join("\n");
  JSON.parse(out);   // never write a broken manifest
  fs.writeFileSync(MAN, out);
}
