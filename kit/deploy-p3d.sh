#!/usr/bin/env bash
# Preview deploy to https://p3d.relish-nutrient-atlas.pages.dev (a throwaway branch alias, noindex) to test in a real browser.
set -euo pipefail
export PATH="/d/Users/ashenoy00000:$PATH" VITE_SITE_VERSION=${VITE_SITE_VERSION:-v2} VITE_VERSION_SWITCH=1 SITE_URL=https://v2.relish-nutrient-atlas.pages.dev
N=/d/Users/ashenoy00000/node.exe
cd "${1:-/d/Users/ashenoy00000/PycharmProjects/relish}"
$N node_modules/vite/bin/vite.js build 2>&1 | grep -i "error\|built in"
$N scripts/seo/prerender.mjs | tail -1
: > dist/_redirects; printf '\n/*\n  X-Robots-Tag: noindex\n' >> dist/_headers
$N /d/Users/ashenoy00000/node_modules/wrangler/bin/wrangler.js pages deploy dist --project-name=relish-nutrient-atlas --branch=p3d --commit-dirty=true 2>&1 | tail -2
