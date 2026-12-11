# STATE — where Relish is right now

## PARKED 2026-12-11 (woke after the focus night; machine still WARN, so no build)
Pick up here, in order:
1. Run the resource guard. At OK: in `D:\Users\ashenoy00000\PycharmProjects\relish-og` (branch `feat/og-cutesy`,
   commit `85a7329`) run `SITE_VERSION=og npm run deploy:atlas` -> https://og.relish-nutrient-atlas.pages.dev.
2. Check it at 390 px: the redrawn logo SVG (never looked at yet), home scroll, the Why popup, the atlas sheet on
   /nutrients, the calmer plate motion, `?font=b`, /lean (coaching hidden, lapse line in step 06), and the first-visit
   intro (`?intro=1`; `src/home/IntroWorld.jsx`).
3. Reply ON Gmail thread 1a2628a0e431f996 (sent 2026-12-11 to ashenoycompany) with the link; items "partly" -> "done".
4. Repo private: our gh (xX-its-amit-Xx, `%LOCALAPPDATA%\gh\bin\gh.exe`; the `~/.local/bin/gh` is a Linux binary) has
   WRITE not ADMIN, so the owner of dshenoydev must click it; clicks sent 2026-12-11 (1a2630cbccad3b97). Check
   `gh repo view dshenoydev/relish --json visibility`. Push `v2/clean` only after it reads PRIVATE and Amit says yes to Q2.
Done 2026-12-11 on og: coaching by the three fictional experts (src/config/*.js) hidden via `coaching.verified`;
/lean step 06 carries the lapse-not-relapse + doctor line. Nothing running.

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
