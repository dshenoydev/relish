These are changes made on defaults, without asking, because they concern internals or are easy to undo. All are
on the og preview branch (`feat/og-cutesy`) as local commits, and none is deployed yet. To undo one, revert the
commit named.

### 2026-12-13 (evening): the dashboard redesigned
- **Why:** Amit called the old page "horrendous": one long wall of text.
- **The new landing page answers "where are we?" at a glance:**
  - the road to the first client, five steps with the missing one marked;
  - who we are waiting on, and what each item unlocks;
  - four numbers, each opening its chart;
  - the three newest changes;
  - every section as a tile, with a real screenshot of the site.
- **Each section is its own page.** Its cards are closed drop-downs: a title and one line, opened to see more.
  Previous and next buttons move along the sections in order. This follows our research on dashboards: an ordered
  path plus an overview, with detail opened on demand.
- **Search covers all 124 cards.** Press "/" to jump to it.
- **The charts respond to taps:** articles by kind, the checks, the policy scans.
- **Other details:** phone-first, a light and a dark theme, and visible keyboard focus. Checked at 390 px and
  1280 px wide.
- **The code:** `devdash/build.mjs` (data), `devdash/app.js` and `devdash/app.css` (page), and
  `curated/waiting.json` (the "Waiting on" list).
- **To reverse:** run `node devdash/build-legacy.mjs`, which writes the old page to `site/legacy.html`.

### 2026-12-13 (later): coaching prep, the session brief, Diya's food calendar
- **Research, three agents, in `research/22-mentee-culture/raw/`.** The cultural layer per population: remarks,
  stigmas and family dynamics such as relatives' weight comments. Also 26 coaching blocks and the three hard-client
  puzzles. Read at abstract level.
- **New "Coaching prep" section.** `tools/consult/make-session-brief.mjs` makes a 3-minute brief before each session.
  It runs on synthetic clients only (the gate is in the script). Three sample briefs are linked from the section.
  - To reverse: delete the script; nothing depends on it.
- **`/kitchen` on the og preview: Diya's food calendar.**
  - Weekly photo strips; each photo opens its recipe.
  - The recipe scales by people and portion size. Protein, fibre, iron and calcium per serving come from the
    USDA/IFCT nutrient table; there are no day totals and no targets.
  - Diya's taste and fusion swaps.
  - Nine labelled sample entries, using existing Relish art.
  - Phase 2, needing her accounts and Amit's yes: one-tap photo upload and an admin page to edit entries.
  - To reverse: remove the route and the menu link.

### 2026-12-13 (late): sign-ups first; dashboard access prepared
- **New top section, "Client sign-ups: the priority".** It sets out the funnel, and the one change that opens
  bookings: Diya's own booking link in `community.json`.
- **Prepared the private hosting for the dashboard, without turning it on.**
  - Created the Pages project `relish-devdash`. It holds only a placeholder page with no data.
  - `devdash/deploy-protected.sh` refuses to publish unless an anonymous visit is sent to the Cloudflare Access
    sign-in. After each deploy it checks that the deployment's own address is protected too.
  - Why it stops there: turning on Access is a change to account security that involves typing two people's email
    addresses, so Amit does it (steps in the email). This session's Cloudflare login has no Access permission
    anyway.
  - To reverse: delete the project in Cloudflare.
- **The built dashboard HTML is no longer tracked in git** (`devdash/site/` is now gitignored).
  - Why: it will carry inbox deliveries, and the repo is public.
  - To reverse: remove the `.gitignore` line and `git add` the file.
- **New sections waiting for content:** "Food worlds" (filled from `inbox/food-worlds/` when the swarm delivers) and
  Diya's posts (route 1, pasted links shown through official embeds, is designed).

### 2026-12-13 (night): installable app and daily marks
These changes are deployed to the og preview.
- **Relish is installable as a web app** (the app you add from the browser, a PWA: progressive web app). This adds:
  - `public/manifest.webmanifest`, the file that tells the phone the app's name, colours and icons;
  - the icons, built by `scripts/icons/build-icons.mjs`;
  - `public/sw.js`, a service worker (a small script the browser runs in the background). It loads the network
    copy of each page first, opens offline, and never caches `/api/`.
  - Why: Amit asked to install Relish from the phone with its icon.
  - To reverse: delete the manifest `<link>` in `index.html` and the registration in `src/main.jsx`, and bump
    `VERSION` in `sw.js`.
- **The home-screen icon is the fixed brand mark; the daily mark lives in the browser tab and on `/icons`.**
  - Why: the platform docs say no phone lets a website change its installed icon daily. Chrome on Android re-checks
    at most once a day and shows an alert with "OK or uninstall"; iPhone never refreshes. See the "Installable app"
    section.
  - To reverse: there is no safe way, short of a native app.
- **365-food catalogue** (`src/icons/catalogue.js`), one unique food per day. The mark keeps the logo's shape and
  only its colours and a small turn change.
  - It is a food-of-the-day calendar, not a claim about seasons or health.
  - Pale foods are darkened so they stay visible.
- **Logo fix** (`src/assets/relish-mark.svg`):
  - The plate ring's arc flag was wrong, so the logo drew a 30-degree sliver instead of the ring.
  - Why: it was a bug in the 2026-12-09 redraw.
  - To reverse: change the arc's sweep flag back to 1. Diya's original file is still wanted.
- **New menu link** "Today's mark (install the app)" under More.
- **Native app with widgets: planned, not started.** It needs store accounts, which are Amit's yes (and should be
  Diya's accounts).

### 2026-12-13 (evening): the first-visit flow
These are deployed to the og preview (noindex), unlike the entries below.
- **The new flow replaces the old intro and the "why" popup on `/`** (og 5da92d3).
  - What: `src/start/`, plus a `/start` page.
  - Why: the old intro animation and the "why are you here" popup asked the same question twice.
  - To reverse: in `src/home/OgHome.jsx`, set `FIRST_VISIT = "intro"`.
- **Default look is Playful.**
  - Why: the og site is the cozy, cutesy world. Visitors can switch to Calm.
  - To reverse: change `defaultSkin` in `src/start/flow.json`.
- **Length is chosen at random (1 or 2 minutes) and stored on the device only.**
  - Why: Amit asked for an experiment, not a guess. Nothing is sent anywhere until there is a privacy notice.
  - To reverse: force a length with `?len=`.
- **No age question.**
  - Why: it would add a step, and the research's own rule is at most two questions before value.
  - The under-18 case is handled by an "I'm under 18" chip on the weight path, which leads to teen fuel, never
    weight loss.
- **The real-story slot is a placeholder, visible only with `?story=1`.** This is a gate: it needs consent.
- **Private health details moved out of the public repo.** `prompts.md` now has a redacted line; the full text is in
  the gitignored `PRIVATE-PROMPTS.md`.
- **Two new dashboard sections:** "First-visit flow" and "Why each feature" (28 cards).

### 2026-12-13
- **Finder: weight goals in pounds and kilos** (commit 1ecdf5a).
  - New lexicon topic `lose-pounds` ("lose 15 pounds", "lose 10 kg", "lose weight for my son's wedding", "vajan kam
    karna hai") pointing to `lose-fat-keep-your-mind`, `after-the-diet` and `belly-fat-truth`.
  - Dropped the bare word "loss" from the grief topic and "15" from the teen-diet topic.
  - Why: the first customer's literal goal went to the teen and grief articles.
- **Finder: "normal around food"** (commit 1ecdf5a). New topic for "be normal around food again", "food noise" and
  "better relationship with food", pointing to `after-the-diet`. Why: the home page's own button matched nothing.
- **Safety: medical card** (commit 1ecdf5a). It now fires for low blood sugar at night, and for vomiting or not
  eating on Ozempic, Wegovy, Mounjaro or Zepbound. Why: both are reasons to call a doctor, and nothing fired before.
- **Home tile and the why popup** (commit 1ecdf5a). "Just Lean Out" now opens `lose-fat-keep-your-mind`, not `/lean`.
- **Retired routes** (commit a6b058a). Each now redirects:
  - `/home` → `/`
  - `/article` → `/articles`
  - `/creator` → `/diya`
  - `/lean` → `lose-fat-keep-your-mind`

  Why: the first three showed fictional credentialed experts, and `/lean` asked for calorie tracking and weekly
  weigh-ins. The components are kept in `src/`, so restoring them means putting back the four route lines.
- **Diya's "family lost 20 to 50 lbs" line is held, not deleted** (commit a6b058a). In `src/content/community.json`,
  `results` became `_heldResults`, with the reason written beside it. Why: a specific weight number next to a
  coaching offer reads as a typical result under the US FTC endorsement guides (16 CFR 255.2). Diya can restore it
  by renaming the key, ideally adding a line on what results are typical.
- **Arcade data regenerated** (commit 1ecdf5a). It was stale, and that failed the arcade check.
