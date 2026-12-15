// Guards the moving parts: every typewriter question finds a match with no safety flag missed, every object sheet and
// plate layer exists, intro links resolve to real articles, and no banned words. Run: node scripts/alive/check-alive.mjs
import fs from "node:fs";
import { spawnSync } from "node:child_process";
const R = (p) => fs.readFileSync(p, "utf8"), errs = [];
const L = JSON.parse(R("src/articles/typewriter.json"));
for (const q of [...L.real, ...L.cozy]) {
  const r = spawnSync(process.execPath, ["scripts/articles/why.mjs", q], { encoding: "utf8" });
  if (r.status !== 0 || !r.stdout.trim()) errs.push("finder failed: " + q); if (/no match/i.test(r.stdout)) errs.push("no match: " + q);
}
const code = ["src/alive/TabIntro.jsx", "src/alive/scenes.jsx", "src/tour/Tour.jsx", "src/chat/ChatDemo.jsx"].map(R).join("\n");
for (const m of code.matchAll(/(?:obj: "|Obj3D name="|t\(")([a-z]+)"/g)) if (!fs.existsSync(`public/tour/${m[1]}.webp`)) errs.push("no sheet " + m[1]);
for (const p of ["plate", "veg", "dal", "rice", "roti"]) if (!fs.existsSync(`public/tour/thali-${p}.webp`)) errs.push("no layer " + p);
for (const m of code.matchAll(/\/articles\/([a-z0-9-]+)"/g)) if (!fs.existsSync(`src/articles/content/${m[1]}.json`)) errs.push("no article " + m[1]);
for (const re of [/\bclean eating\b/i, /\bcheat (day|meal)/i, /\bdetox/i, /guilt[- ]free/i, /superfood/i, /\blicensed\b/i, /WhatsApp/i]) if (re.test(code)) errs.push("word " + re);
const kb = fs.readdirSync("public/tour").reduce((s, f) => s + fs.statSync("public/tour/" + f).size, 0) / 1024;
if (kb > 1600) errs.push(`3D sheets ${Math.round(kb)} KB`);
console.log(errs.length ? errs.join("\n") : `alive: ok (${L.real.length + L.cozy.length} questions, ${Math.round(kb)} KB of 3D)`); process.exit(errs.length ? 1 : 0);
