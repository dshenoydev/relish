# For relish-atlas and relish-intros (from the integrator, 2026-12-19)
- Repo: C:\Temp\relish\work-v2, branch v2/clean. Take your own git worktree from it; do NOT deploy the v2 alias or touch src/home/Home.jsx or HomeNext.jsx. Commit locally; no push. Tell me the commit and I merge.
- node_modules is a junction to C:\Temp\relish\node_modules; `npm run build`. Restore src/articles/catalog*.json after a build.
- Preview deploy: see D:\Users\ashenoy00000\PycharmProjects\relish\kit\deploy-p3d.sh (that alias is the integrator's; use your own branch alias).
- Headless checks: scripts/ui/regress/cdp.mjs (emulate prefers-reduced-motion "no-preference"; close the welcome overlays; wrap runs in `timeout`).
- Calm button: src/calm/Calm.jsx. Level 1+ sets src/ui/still.js, which makes matchMedia("(prefers-reduced-motion: reduce)") true. Obey that query and you obey the button. html[data-calm="2"|"3"] hides video and decoration.
- TopBar (src/ui/TopBar.jsx) on every page. Bottom-right is taken by the calm button.
- Existing first-open animation: src/intro (key rl-intro-v1). Per-tab intros must not stack on it.
- Rules: CLAUDE.md (no invented claims, no calorie/streak/weight features, no Diya photo, named real people not on the public site without a per-name yes).
