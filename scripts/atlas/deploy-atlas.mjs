#!/usr/bin/env node
// Builds the site and deploys it to the standalone Cloudflare Pages project that hosts the
// Nutrient Atlas preview (replaces the old Vercel project, which was too expensive). Since 2026-10-23 the preview's
// root goes to the scroll story at /story (was /atlas; change the one line below to revert). Vercel's
// vercel.json redirected / -> /atlas for that deployment only; Cloudflare Pages needs the same
// redirect written into dist/_redirects at deploy time, never into the shared public/_redirects
// that `main` inherits on merge (that file must keep serving the real Relish homepage at /).
//   node scripts/atlas/deploy-atlas.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PROJECT = "relish-nutrient-atlas";

execFileSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit", shell: true });
fs.writeFileSync(path.join(ROOT, "dist", "_redirects"), "/ /story 302\n/* /index.html 200\n");
execFileSync("npx", ["wrangler", "pages", "deploy", "dist", `--project-name=${PROJECT}`, "--commit-dirty=true"], { cwd: ROOT, stdio: "inherit", shell: true });
