#!/usr/bin/env bash
# Same steps as scripts/atlas/deploy-atlas.mjs, with explicit node paths (npm/npx not on PATH this session).
set -euo pipefail
NODE=/d/Users/ashenoy00000/node.exe
WR=/d/Users/ashenoy00000/node_modules/wrangler/bin/wrangler.js
cd /d/Users/ashenoy00000/PycharmProjects/relish-og
export VITE_SITE_VERSION=og VITE_VERSION_SWITCH=1 SITE_URL=https://og.relish-nutrient-atlas.pages.dev
export PATH="/d/Users/ashenoy00000:$PATH"
$NODE scripts/articles/build-catalog.mjs
$NODE scripts/nutrients/build-nutrients.mjs
$NODE scripts/nutrients/build-atlas-lite.mjs
$NODE node_modules/vite/bin/vite.js build
$NODE scripts/seo/prerender.mjs
: > dist/_redirects
printf '\n/*\n  X-Robots-Tag: noindex\n/versions.json\n  Access-Control-Allow-Origin: *\n  Cache-Control: no-cache\n' >> dist/_headers
test ! -f dist/404.html || { echo "top-level 404.html present: refusing"; exit 1; }
$NODE "$WR" pages deploy dist --project-name=relish-nutrient-atlas --branch=og --commit-dirty=true
