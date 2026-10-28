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
// Only the root redirect. No `/* /index.html 200` catch-all: Cloudflare's docs say "Redirects are always followed,
// regardless of whether or not an asset matches the incoming request" (pages/configuration/redirects), so a catch-all
// would shadow the pre-rendered pages from scripts/seo/prerender.mjs (articles/<slug>.html, story.html, ...).
// SPA routes still work without it: "If your project does not include a top-level 404.html file, Pages assumes that
// you are deploying a single-page application ... serves the root (/) for any incoming path that does not correspond
// to a static asset" (pages/configuration/serving-pages). Keep dist/ free of a top-level 404.html.
fs.writeFileSync(path.join(ROOT, "dist", "_redirects"), "/ /story 302\n");
execFileSync("npx", ["wrangler", "pages", "deploy", "dist", `--project-name=${PROJECT}`, "--commit-dirty=true"], { cwd: ROOT, stdio: "inherit", shell: true });
