#!/bin/bash
# bundle a meals test with esbuild (handles the .json imports) and run it: scripts/meals/run.sh test-engine.mjs [args]
set -e
f=$1; shift
out="${TMPDIR:-/tmp}/meals-$f.mjs"
npx esbuild "scripts/meals/$f" --bundle --platform=node --format=esm --outfile="$out" --log-level=error
node "$out" "$@"
