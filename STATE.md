# STATE — where Relish is right now

Short and current; overwrite, don't append. History lives in `prompts.md` (`node scripts/tail-prompts.mjs`).
Updated 2026-12-03. Diya setup-steps email delivered 2026-12-06 (id 1a24cb6bd29fb589, sent by the master as an attachment); source `docs/diya-setup-steps.md`. Push of `v2/clean` HELD: repo `dshenoydev/relish` is public (music held out by default), D: 0.2 GB free, needs Amit's go in this chat. Diya design feedback (`docs/feedback/2026-12-03-diya-design.md`) queued after the push: new branch from `main` (9aaecf5), preview only.

- **Branch:** `v2/clean` (contract `docs/v2-plan.md`). Large uncommitted batch: active mode + agent API + shopping
  export (`docs/active-mode-plan.md`), Suno music (`docs/music.md`), plate builder rounds 2–3, From Scratch game.
- **Preview:** https://v2.relish-nutrient-atlas.pages.dev (deploy: `SITE_VERSION=v2 npm run deploy:atlas`).
  Production `main` → https://relish.org.uk.
- **Checks:** `npm run check:all` (15 checks, one line each; `-- --fast` skips the build). All pass as of 2026-11-10.
- **Waiting on owners:**
  - Accounts off: Diya's Firebase setup (`docs/accounts.md`), then `FIREBASE_PROJECT_ID` in Pages. Agents, crews,
    calendar feeds and live sync need it.
  - Affiliates: Amazon Associates → `VITE_AMAZON_TAG`; Instacart dev key `INSTACART_API_KEY`,
    `VITE_INSTACART_AFFILIATE=1` after Impact approval.
  - Diya review: mission wording, privacy paragraphs, affiliate disclosure.
- **Known issues:** an undone mission can return after a 409 merge (log union); the Diya end block says "lost 20 to
  50 lbs" (clashes with the no-body-numbers rule; `src/content/community.json`); Suno takes chosen by length, not by
  listening.
- **Open handoff items:** `docs/HANDOFF-TO-DIYA.md`.
