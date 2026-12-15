# STATE — where Relish is right now

## 2026-12-15: tour build + design that teaches (both live on og preview; og head 30bc318)
- **Alive build:** `src/tour/`, `src/alive/`, `src/chat/` (/demo/chat), `src/home/LiveThumb.jsx`; flags `?tour= ?intros= ?boot= ?start=`.
  Checks: `scripts/alive/check-alive.mjs`, `audit-all.mjs`, `record.mjs` (needs `vite preview --port 4173`).
- **Design research:** `research/23-design/raw/` (w1-w3, n1-n3). Dashboard section "Design that teaches" (devdash/curated/design.md).
- **Applied:** article ending (`.ar2-fin`), cooking verbs (`src/verbs/`, facts `src/content/kitchen-verbs.json`), book trial
  (`src/articles/BookView.jsx`, one slug), "Keep things still" (`src/ui/still.js` + index.html), remembered "no" on offers.
  Checks: `scripts/verbs-check.mjs`, `book-check.mjs`, `still-check.mjs` (arg: base url).
- **Emails:** 1a27a83966c8bb04, 1a27aadb4cdcb8cc on thread 1a2628a0e431f996 (awaiting-amit: intros on every tab? Diya name/photo?).
- **Open:** Diya's OK for name/photo in the sample chat; whether to measure anything (privacy choice); deck not updated for this
  milestone; not ported to v2/clean; push HELD. Not tested on a real iPhone.

## 2026-12-13 (evening): dashboard redesigned
- `node devdash/build.mjs` -> site/ (app.js + app.css inlined; screenshots in devdash/img/). Old page: build-legacy.mjs.
- Publish: `bash devdash/deploy-protected.sh` (Access) + publish_files to the artifact. Before/after: site/compare.html.

## 2026-12-13 (later): coaching prep + food calendar
- `node tools/consult/make-session-brief.mjs <client.json>` (synthetic-only gate; fixtures in tools/consult/fixtures/sessions).
  Data: research/22-mentee-culture/raw/blocks.json + tools/consult/culture.json. Dashboard section "Coaching prep".
- og 4e5be01: `/kitchen` (src/kitchen/, entries in src/content/kitchen.json; placeholder:true = sample). Phase 2 upload/admin gated.

## 2026-12-13 (late): sign-ups priority; dashboard Access prepared, not on
- Access: Pages project `relish-devdash` (placeholder only). Publish ONLY via `bash devdash/deploy-protected.sh`
  (refuses unless Access redirect). Access ON (verified 2026-12-13 ~20:20 UTC: 302 to cloudflareaccess, OTP login); dashboard deployed at https://relish-devdash.pages.dev. Unverified: both addresses in policy. Booking link: Amit asks Diya.
  Never print the two allowed addresses anywhere.
- Sign-ups: blocker = Diya's booking link -> `community.json` diya.cta.href (devdash section "Client sign-ups").
- food-worlds swarm delivers to `inbox/food-worlds/` (gitignored); build.mjs renders it. `devdash/site/` untracked now.

## 2026-12-13 (night): installable app (PWA) + daily marks on og preview
- og 2437f20: `public/manifest.webmanifest`, `public/sw.js`, icons via `node scripts/icons/build-icons.mjs [--daily]`,
  `src/icons/` (catalogue.js = 365 foods, daily.js = mark + tab favicon, IconsPage.jsx = /icons). Logo ring arc fixed.
- Platform facts: devdash/curated/pwa.md (no web app can change its installed icon daily; native + widgets later,
  store accounts = Amit's yes). Email 1a270e7e3398d33e (fyi).

## 2026-12-13 (evening): first-visit guided flow live on og preview
- **Flow:** `relish-og/src/start/` (StartFlow.jsx, Voxel.jsx, flow.json, want.js); `/start` page + first-visit overlay
  on `/` (switch `FIRST_VISIT` in OgHome.jsx). Check: `node scripts/start/check-flow.mjs`. og commits 5da92d3, 88eee9e,
  deployed to https://og.relish-nutrient-atlas.pages.dev (?start=1 &len=1|2 &skin=calm|play &story=1).
- **Research:** `research/21-landing/` (psychology, aha facts, paths, novelty, alt framing). Dashboard sections
  "First-visit flow" + "Why each feature" (devdash/curated/landing.md, features.md); republished. Main commit 718d3db.
- **Gates:** real weight-loss story (consent; details only in gitignored PRIVATE-PROMPTS.md); measurement endpoint
  waits for the privacy notice. Fun Q to Amit: food-first arm C (email 1a270de3f51a6cc0, awaiting-amit).
- **Nutrition-cert tab:** contract `docs/cert-atlas-plan.md`; content arrives in `inbox/nutrition-cert/` (gitignored)
  from the nutrition-cert-atlas swarm; build the tab when it lands.
- **Next ideas:** "just show me the one thing" skip, teach-back card at end, if-then plan line, guess per excerpt.

## 2026-12-13 (later): first-customer audit done (prompts.md, Amit 13 Dec)
- **Private pages** (claude.ai artifacts; slugs and rebuild steps in `devdash/PUBLISH.md`):
  - dev dashboard: https://claude.ai/artifact/DAcg1ixZGtKijaNh4aRWAo
  - Diya's briefing: https://claude.ai/artifact/5fzfbBtPxKLJSzr32NL9Z5
  - fake-client prep pack: https://claude.ai/artifact/KGAXX9o5yeds27moM72biU
- **Code:**
  - `devdash/`: collect.mjs (snapshot), build.mjs (dashboard), `curated*` (hand-written audit), `redteam/PROCEDURE.md`
    (daily run; proposed to master 2026-12-13 in harness-proposals.md, not yet scheduled);
  - `tools/consult/`: make-prep-pack.mjs + knowledge.json (24 sources) + intake-schema.json (no live form);
  - `research/20-first-customer/raw/`: 17 files.
  - Commits: 225b9eb on `v2/clean`; og fixes 1ecdf5a on `feat/og-cutesy` (finder: pounds and "normal around food";
    medical card for low sugar and GLP-1 nausea; lean tile goes to `lose-fat-keep-your-mind`). The og preview is
    NOT redeployed with these fixes: the guard was WARN, so no builds.
- **Launch blockers:**
  - no consult form and no privacy/consent notice for health data (GATE: Amit decides where the data lives);
  - relish.org.uk down.
  - Done on og a6b058a (dashboard changelog): /home, /article, /creator and /lean redirect; the results line is held as
    `_heldResults`. Q5 and Q6 were done as defaults per the master's 13 Dec rule (internals go to the changelog, not
    to Amit).
- **Mail:** 1a26edeb463f1bb9 to ashenoy000 (awaiting-amit, Q1-Q7). Gates: auto-send to Diya, real client data,
  forwarding to Diya, legal review, push.
- **Glossary link check:** reran in the background 2026-12-13; result in the scratchpad (`glossary-og.txt`).
  The first run failed after 817 s (bot walls).

## PARKED 2026-12-13 (og preview live and checked; presentation kit live)
- **og preview:** https://og.relish-nutrient-atlas.pages.dev (worktree `..\relish-og`, branch `feat/og-cutesy`, head `607bbb4`).
  Checked at 390 px 2026-12-13: home, `?intro=1`, `?font=b`, /nutrients, /lean, /plate/build all OK, overflow 0. Not
  verifiable from stills: the Why popup timing and the plate motion. Deploy: `bash kit/deploy-og.sh` (run from the
  worktree; npm/npx are not on PATH, node is `D:\Users\ashenoy00000\node.exe`). `atlas-lite.json` lives in
  `src/nutrients/` (build-nutrients empties `data/`) and is rebuilt in prebuild.
- **Presentation kit:** `kit/` (README `kit/DECK-README.md`; deploy `bash kit/deploy.sh`, branch alias `kit` of
  relish-nutrient-atlas, noindex) -> https://kit.relish-nutrient-atlas.pages.dev (/, /deck, /present, /pitch).
  Primary audience: a registered dietitian. Blender 3D hero NOT made yet: guard WARN (C: disk) on 2026-12-13.
  Click-through retrofit (13 Dec night): numbers from `node kit/count-numbers.mjs` -> `site/numbers.js`; terms +
  provenance in `site/terms.js`; ? drawers in `site/questions.js`; run `node kit/check-kit.mjs` before deploy.
  Browser look at 390/1280 still owed (guard WARN).
- **Dev dashboard on the Dashboard Kit (13 Dec late):** tokens vendored at `devdash/vendor/kit-tokens.css`; checklist
  `devdash/KIT-CHECKLIST.md` (re-run each wrap; re-shoot owed after last fixes). Collector source rule = kit rule.
  OWED next wrap: move `kit/site` (dashboard + deck/present/pitch) onto the kit's tokens.css + slides.css, then
  run the same checklist; re-shoot devdash at guard OK.
- **Mail:** thread 1a2628a0e431f996: preview 1a26eb082ec87a0b (no bounce), kit 1a26eb6777e0d02f. Decisions pending
  Amit: forward to Diya, push once private, goal-page restyle, Blender at OK.
- **Repo private:** still PUBLIC 2026-12-13; our gh has WRITE not ADMIN; owner of dshenoydev must click
  (clicks sent 2026-12-11, 1a2630cbccad3b97). Push `v2/clean` only after PRIVATE + Amit's yes. Nothing running.

- **Branches (all local; nothing pushed):**
  - `v2/clean`: the v2 batch is now committed in 7 pieces (`23f0e8e`..`7e8b68f`): active mode + agent API, shop,
    plate builder 2–3, From Scratch, music code, articles, shell. The Suno mp3s, `BRAIN.md`, `TO-OWNER.md`, the email
    copies and `docs/feedback/` are gitignored (the GitHub repo is public).
  - `feat/og-cutesy` (worktree `D:\Users\ashenoy00000\PycharmProjects\relish-og`, `node_modules` is a junction to this
    repo's): Diya's 2026-12-03 redesign, commit `20269c5`. Her original homepage order in the cutesy look
    (`src/home/OgHome.jsx`), the "Why are you coming to Relish today?" popup (`WhyPopup.jsx`), a simple Nutrient
    Atlas sheet on /nutrients (`src/nutrients/AtlasLite.jsx`), middle-ground font (Fraunces soft + Nunito Sans;
    `?font=b` = Bricolage Grotesque), redrawn logo mark (`src/assets/relish-mark.svg`), calmer plate motion.
    Not built or deployed yet: guard WARN >1 day (2h wait failed 2026-12-10 03:13 UTC); status mail queued
    (outbox/2026-12-09-relish-og-redesign-built-preview-held.md). Preview will be
    `SITE_VERSION=og npm run deploy:atlas` → https://og.relish-nutrient-atlas.pages.dev.
- **Push of `v2/clean` to GitHub: HELD** for Amit's explicit yes (making code public). Music stays out regardless.
- **Logo:** `src/assets/relish-logo-tight.png` is truncated at 192 KB on every branch including `main` (production);
  only its top half exists anywhere on this machine. Need Diya's original file.
- **Preview:** https://v2.relish-nutrient-atlas.pages.dev (deploy: `SITE_VERSION=v2 npm run deploy:atlas`).
  Production `main` → https://relish.org.uk (does not resolve as of 2026-12-03).
- **Checks:** `npm run check:all` (15 checks; `-- --fast` skips the build). Last full pass 2026-11-10; not re-run since.
- **Waiting on owners:** Diya's Firebase, Amazon Associates, Instacart (steps emailed 2026-12-06, ids
  1a24cb6bd29fb589 to Amit, 1a24cb841546086d to Diya); her review of missions, privacy, disclosure.
- **Known issues:** (on `v2/clean` and `main` only: /lean lacks the lapse script; the plan pages show fictional
  credentialed coaches; both fixed on og); diet and myth cards on her original homepage carry no sources; an undone mission can return after a
  409 merge; the Diya end block says "lost 20 to 50 lbs"; Suno takes chosen by length, not by listening.
- **Open handoff items:** `docs/HANDOFF-TO-DIYA.md`.
- **Full-paper re-read (2026-12-14, Amit's rule via master).** Ledger `research/sources-read.json` (one row per distinct
  cited URL: read method FULL/ABSTRACT/PART/NOT READ/NOT RECORDED, open copy, claim verdicts). Scripts `scripts/sources/`:
  read-ledger.py -> oa-check.py (OpenAlex, cache C:\Temp\relish\oa-cache) -> make-waves.py -> agents per
  research/sources-reread-brief.md -> merge-reread.py. Before: 0/1048 recorded. After: scholarly 488 = 311 FULL, 174
  ABSTRACT (wall/closed, reason recorded), 1 PART, 2 NOT READ; 560 web pages still NOT RECORDED. 1,254 claims: 1004
  supports, 110 partly, 129 contradicts (126 are myth lines), 11 not in paper. Problems list:
  research/sources-reread-problems-2026-12-14.md. DONE 2026-12-15 (9f6b4ed): 3 real errors (amylase, orthorexia x2). OWED:
  chatbot-accuracy line, B12 "or supplements", Morton 1.6 g/kg softness, the PARTLY list), then article checks.
  Two journals.lww.com copies held unmerged (u27, u30 held-lww/) - delete is Amit's call.
  Downloaded paper texts offloaded 2026-12-15 to O:\rclone-offload\relish\reread-2026-12-14\ (1154 files, 117.6 MB);
  reload: `robocopy O:\rclone-offload\relish\reread-2026-12-14 C:\Temp\relish\reread /E`.
