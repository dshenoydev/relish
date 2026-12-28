// Copies the recipe bank from inbox/recipes into the app (src/recipes/bank) and turns its illustrations into webp
// (public/recipes/thumbs). Both destinations are git-ignored: the bank is private and not kitchen-tested.
// Usage: node scripts/recipes/sync-bank.mjs [path-to-bank]   (default: inbox/recipes)
// Thumbnails are converted by scripts/recipes/make-thumbs.py (Pillow), run through global/heavy.py on this machine.
import { readdirSync, copyFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const from = process.argv[2] || join(root, "inbox", "recipes");
const bankDir = join(root, "src", "recipes", "bank");
mkdirSync(bankDir, { recursive: true });
let n = 0;
for (const f of readdirSync(from)) {
  if (!f.endsWith(".json") || f === "INDEX.json") continue;
  const r = JSON.parse(readFileSync(join(from, f), "utf8"));
  if (r.schema !== "relish-recipe/0.1") continue;
  copyFileSync(join(from, f), join(bankDir, f));
  n++;
}
console.log(`recipes copied: ${n}`);
const thumbs = join(from, "thumbs");
if (existsSync(thumbs)) {
  const py = spawnSync("python", ["-P", join(root, "scripts", "recipes", "make-thumbs.py"), thumbs, join(root, "public", "recipes", "thumbs")], { stdio: "inherit" });
  if (py.status !== 0) process.exit(py.status || 1);
}
