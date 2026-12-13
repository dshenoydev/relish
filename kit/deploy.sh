#!/usr/bin/env bash
# Deploy the Relish presentation kit (static) as branch alias "kit" of the existing preview project: https://kit.relish-nutrient-atlas.pages.dev
set -euo pipefail
cd "$(dirname "$0")"
NODE=/d/Users/ashenoy00000/node.exe
WR=/d/Users/ashenoy00000/node_modules/wrangler/bin/wrangler.js
$NODE "$WR" pages deploy site --project-name=relish-nutrient-atlas --branch=kit --commit-dirty=true
