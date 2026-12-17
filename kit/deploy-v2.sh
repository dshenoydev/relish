#!/usr/bin/env bash
# Same steps as scripts/atlas/deploy-atlas.mjs, with explicit node paths (npm/npx not on PATH this session).
set -euo pipefail
NODE=/d/Users/ashenoy00000/node.exe
WR=/d/Users/ashenoy00000/node_modules/wrangler/bin/wrangler.js
cd /d/Users/ashenoy00000/PycharmProjects/relish
export VITE_SITE_VERSION=v2 VITE_VERSION_SWITCH=1 SITE_URL=https://v2.relish-nutrient-atlas.pages.dev
export PATH="/d/Users/ashenoy00000:$PATH"
$NODE scripts/articles/build-catalog.mjs
$NODE scripts/nutrients/build-nutrients.mjs
$NODE node_modules/vite/bin/vite.js build
$NODE scripts/seo/prerender.mjs
: > dist/_redirects
printf '\n/*\n  X-Robots-Tag: noindex\n/versions.json\n  Access-Control-Allow-Origin: *\n  Cache-Control: no-cache\n' >> dist/_headers
test ! -f dist/404.html || { echo "top-level 404.html present: refusing"; exit 1; }
$NODE "$WR" pages deploy dist --project-name=relish-nutrient-atlas --branch=v2 --commit-dirty=true
