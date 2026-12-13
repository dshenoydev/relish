#!/usr/bin/env bash
# Publishes the dev dashboard to the Cloudflare Pages project "relish-devdash", but ONLY when the site is already
# behind Cloudflare Access (sign-in required). The check: an anonymous request must be redirected to a
# cloudflareaccess.com sign-in page. If it is served instead, nothing is deployed.
# Usage: bash devdash/deploy-protected.sh            (rebuild first: node devdash/collect.mjs ... && node devdash/build.mjs)
#        bash devdash/deploy-protected.sh --placeholder   (the empty placeholder page; safe without Access)
set -euo pipefail
NODE=/d/Users/ashenoy00000/node.exe
WR=/d/Users/ashenoy00000/node_modules/wrangler/bin/wrangler.js
cd "$(dirname "$0")"
URL=https://relish-devdash.pages.dev/
if [ "${1:-}" = "--placeholder" ]; then
  $NODE "$WR" pages deploy protected-placeholder --project-name=relish-devdash --branch=main --commit-dirty=true
  exit 0
fi
loc=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$URL")
case "$loc" in
  30[0-9]*cloudflareaccess.com*) echo "Access is on ($loc). Deploying.";;
  *) echo "REFUSING: $URL is not behind Cloudflare Access (got: $loc). Turn Access on first."; exit 1;;
esac
# every deployment also gets its own address (<hash>.relish-devdash.pages.dev); Access must cover those too
probe=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "https://probe-$(date +%s).relish-devdash.pages.dev/")
case "$probe" in 30[0-9]*cloudflareaccess.com*|404*|000*) ;; *) echo "REFUSING: preview addresses are not covered by Access (got: $probe). Add *.relish-devdash.pages.dev to the Access app."; exit 1;; esac
printf '/*\n  X-Robots-Tag: noindex\n  Cache-Control: no-store\n' > site/_headers
out=$($NODE "$WR" pages deploy site --project-name=relish-devdash --branch=main --commit-dirty=true 2>&1); echo "$out" | tail -2
dep=$(echo "$out" | grep -o 'https://[a-z0-9]*\.relish-devdash\.pages\.dev' | head -1 || true)
if [ -n "$dep" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$dep/")
  case "$c" in 30[0-9]*cloudflareaccess.com*) echo "Deployment address $dep is behind Access.";; *) echo "WARNING: $dep answered $c (not behind Access): delete that deployment now."; exit 1;; esac
fi
loc2=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$URL")
case "$loc2" in 30[0-9]*cloudflareaccess.com*) echo "Verified after deploy: still behind Access.";; *) echo "WARNING: after deploy, $URL answered $loc2"; exit 1;; esac
