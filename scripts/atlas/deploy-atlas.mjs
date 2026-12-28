#!/usr/bin/env node
// Builds the site and deploys it to the standalone Cloudflare Pages preview project (relish-nutrient-atlas).
// Versions (docs/v2-plan.md "Versions"): SITE_VERSION picks the Pages branch alias, so each version keeps its own URL
// (https://<version>.relish-nutrient-atlas.pages.dev); the build gets VITE_SITE_VERSION and VITE_VERSION_SWITCH=1 so
// the on-site switcher appears. Production builds from `main` never set VITE_VERSION_SWITCH, so it renders nothing.
//   SITE_VERSION=v2 node scripts/atlas/deploy-atlas.mjs        (default v2)
//   SITE_VERSION=v1 ...                                       (from branch release/v1: v1 keeps its / -> /story redirect)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PROJECT = "relish-nutrient-atlas";
const VERSION = process.env.SITE_VERSION || "v2";
// canonical URLs/sitemap point at this preview alias, not the production domain (https://relish.org.uk)
const ALIAS = `https://${VERSION}.${PROJECT}.pages.dev`;
const env = { ...process.env, VITE_SITE_VERSION: VERSION, VITE_VERSION_SWITCH: "1", SITE_URL: ALIAS };

execFileSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit", shell: true, env });
// No `/* /index.html 200` catch-all: Cloudflare's docs say "Redirects are always followed, regardless of whether or not
// an asset matches the incoming request" (pages/configuration/redirects), so a catch-all would shadow the pre-rendered
// pages from scripts/seo/prerender.mjs. SPA routes still work without it: "If your project does not include a top-level
// 404.html file, Pages assumes that you are deploying a single-page application" (pages/configuration/serving-pages).
// Keep dist/ free of a top-level 404.html. v1's landing page was the scroll story; v2 has its own home at /.
fs.writeFileSync(path.join(ROOT, "dist", "_redirects"), VERSION === "v1" ? "/ /story 302\n" : "");
// versions.json is fetched cross-origin by older versions' switchers
// previews must not compete with relish.org.uk in search: noindex every preview page
// public/_headers already has a /* rule: add to that rule, because a second /* rule would replace it
const headersFile = path.join(ROOT, "dist", "_headers");
const headers = fs.readFileSync(headersFile, "utf8").replace(/^\/\*\r?$/m, "/*\n  X-Robots-Tag: noindex");
fs.writeFileSync(headersFile, headers + "\n/versions.json\n  Access-Control-Allow-Origin: *\n  Cache-Control: no-cache\n");
execFileSync("npx", ["wrangler", "pages", "deploy", "dist", `--project-name=${PROJECT}`, `--branch=${VERSION}`, "--commit-dirty=true"], { cwd: ROOT, stdio: "inherit", shell: true });
