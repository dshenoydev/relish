# Where the private pages live

All three pages are private claude.ai artifacts owned by Amit's account. Sharing any of them is Amit's act.

| Page | Slug | URL | Rebuild, then republish |
|---|---|---|---|
| Dev dashboard | 62855786-012d-4c92-aa60-321cf644c27c | https://claude.ai/artifact/DAcg1ixZGtKijaNh4aRWAo | `node devdash/collect.mjs --repo ../relish-og --checks && node devdash/build.mjs`, then republish `devdash/site/index.html` to that slug with publish_files (get_artifact gives base_version) |
| Prep-pack sample (FAKE client) | 93e285ed-ef8b-45f3-9a28-c31a3e6166b5 | https://claude.ai/artifact/KGAXX9o5yeds27moM72biU | `node tools/consult/make-prep-pack.mjs tools/consult/fixtures/test-client.json --catalog ../relish-og/src/articles/catalog.json` |
| Diya briefing one-slider | 25d65afd-2999-49a2-a1e3-3f483bc2774c | https://claude.ai/artifact/5fzfbBtPxKLJSzr32NL9Z5 | hand-written `devdash/briefing/index.html`; republish with publish_files |

Never publish a prep pack for a real client to an artifact. Real packs stay on disk in `tools/consult/out/`, which is gitignored.
