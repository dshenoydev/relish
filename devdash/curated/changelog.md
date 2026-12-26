These are changes made on defaults, without asking, because they concern internals or are easy to undo. All are
local commits on `v2/clean` and `feat/og-cutesy`, deployed to the two previews, and none is pushed. To undo one, revert the
commit named.

### 2026-12-19: a second reader for all 302 article tops
- **What:** 21 agents re-read every source behind the new tops (point, proof, why, plan, women). 1,047 checks: 952
  supported, 0 contradicted, 64 partly supported, 17 unreadable (walls). 69 fixes went into 62 tops, in both trees.
- **Safety fixes:** alendronate goes down with plain water, not beside dahi (`bones-drug-or-dairy`); chicken seekh
  165°F (`cookout-season`); move food to an iced cooler at the 4-hour mark, not after (`power-cut-fridge`).
- **Default taken:** where a fix needed a source nobody had read, the sentence was softened or the citation dropped,
  not a new source added. MedlinePlus encyclopedia pages bar AI use, so `period-week-plate` no longer cites one.
- **Still open:** 225 corrections to who-was-studied records (`research/arc-second-reading-2026-12-19.md`);
  4 other articles cite MedlinePlus encyclopedia pages; mechanism lines in `bones-drug-or-dairy`,
  `chemo-week-kitchen`, `after-treatment-plate` and `too-hot-to-cook` still lack their own source.
- **Reverse:** revert the commit in each tree.

### 2026-12-17: "Get certified" is a tab in the main menu
- **What:** `/certified` opens on a tickable checklist. Eight routes: four for the United States, three for the United Kingdom, one for India; 72 steps. The next step is open and marked "Start here". Notes and ticks stay in the reader's browser and can be saved to a file. Code: `src/certified/`.
- **What is published:** only claims read on the official page on 17 December. 262 quotes are compared word for word with the saved pages, and every number in a step must appear in one of its quotes or be marked as ours (`scripts/certified/check-certified.mjs`).
- **Held back, and said so on the page:** tuition, pay, coaching prices, US supervised-practice hours (the accreditor blocks automated reading), health coach board certification (bot check), India's national register (its pages refused us), the NHS careers site (it bars AI reading). The 38 older draft checklists from 14 December gave the structure only, because most of their claims came from summaries.
- **Where official pages disagree, the step shows both:** the Association for Nutrition's first payment, and the Indian Dietetic Association on distance learning and on the number of nutrition subjects.
- **A judgement to know about:** the US Commission on Dietetic Registration's robots file bars one named AI crawler (GPTBot), not us, and we found no AI clause on the pages read. An earlier note in our source list called the site barred. To take it out, remove the `cdr-` sources and the two US dietitian routes.
- **Menu:** five tabs need more room, so the menu now folds into "Menu" below 980 pixels (1,200 on pages with their own control) instead of 760.
- **No copy names or invites people to Diya**, until Diya agrees.
- **Reverse:** remove the `/certified` line in `src/ui/TopBar.jsx` to hide the tab.

### 2026-12-17: a first visit of two or three questions
- **What:** a new visitor sees one question per screen, three answers, and one answer already chosen for people who are not sure. Two taps on Continue reach a useful answer. The same version runs on both previews. Code: `src/first/`.
- **Measured on a phone, shortest way to an answer:** before, 12 screens, 11 taps and about 610 words, with up to 13 buttons and links on one screen. After, 3 screens, 2 taps and about 130 words, with 7 at first.
- **Why each choice:** one question per page follows the UK government's design manual (our teardown `research/23-design/w3-teardowns.md`, section 16). Three answers first, the rest behind a named "More" link: long lists tire people most when they do not yet know what they want (Chernev 2015, read as an abstract), though the average effect across studies is close to zero (Scheibehenne 2010), so nothing is removed. "Skip" is always in the corner, because hiding the "no" makes people say yes without meaning it (Nouwens 2020).
- **Never chosen for the visitor:** anything about health, weight, pregnancy or an eating disorder. Those screens have no suggestion, and the safety question shows all its answers at once.
- **Objects:** one or two of our own 3D renders fly in, take about a second and never cover a button. They stay still for "reduced motion" and "Keep things still" (now on v2 too).
- **The old tour** still exists, at "Show me around" in the og menu. The separate pop-up asking which look you prefer now waits for the second visit.
- **Reverse:** og, set `FIRST_VISIT = "tour"` in `src/home/OgHome.jsx`. v2, remove the `First` line in `src/home/Home.jsx`.

### 2026-12-17 (later): the full-paper fix list, audited after the article rewrite
- **What:** all 126 non-myth rows in `research/sources-reread-problems-2026-12-14.md` compared with the current text.
  98 were reworded, and each new wording was read against the recorded finding. 28 kept their wording: myths the
  article debunks, hedged takeaways, or details the abstract cannot confirm.
- **Fixed:** `magnesium-honestly` implied 151 people stood behind the 17-minute result (it was 55); two sentences with
  broken punctuation (`who-paid-for-that-study`, `youre-not-the-average`).
- **Still open:** Wilder 1956 (three articles) could not be opened; the claim says so, but the reader's sentence does not.
- **Reverse:** revert the commit in each tree.

### 2026-12-16 and 17: Amit's list of fixes for the preview
- **Broken things:** the plate page loads again; "Meet Diya" and the consultation buttons open the right page; article cards no longer stretch; the white-on-white text on the home page is readable; headings and logo are back to the thin, tall originals. The old v2 home and track pages are retired. Reverse: revert 2589996.
- **Plate builder:** delete and portion controls on every food, and 11,751 foods with cuisine and diet filters. See "Foods in the plate builder". Reverse: revert 9863a89.
- **Pictures:** one 3D still life per article, objects only. 62 older photos are retired, not deleted. Reverse one: remove its line from `src/articles/art-retired.json`. Reverse all: revert 45c8e13.
- **Vocabulary:** 105 more defined words (282 now), and definitions on nutrient pages. Underlines appear up to once per 16 words, up from 25. Reverse: the cap in `src/glossary/glossify.jsx`.
- **All 302 articles open with the point, the proof, why, and a plan.** The older text sits below, unchanged. Reverse: delete `arc` from an article and the old three-line summary returns.
- **For women:** an article that uses a men-only study says so and gives a takeaway for women. See "Who was studied".
- **Overstated claims corrected:** the full-paper re-read (14 Dec) flagged 121 claims as only partly supported. Where the article itself went too far, the sentence changed in every reading voice; elsewhere the source note was made exact. The 1.6 g per kg protein "ceiling" now says it is a loose estimate. A mistake of ours, found and undone the same night: while doing this we copied eight article files the wrong way between the two previews, so four articles on v2 briefly showed old sentences that say the opposite of their source (pure-eating, starch-enzyme, exercise-addiction). Both previews now carry the corrected text; og never had it before. Reverse: revert the commit "correct claims the full-paper re-read found overstated".
- **Women left out of a warning:** the article on flushing said two copies of the gene meant far lower cancer odds. That was true of the men in the Korean study. The women with two copies had about six times the odds (a rough estimate, 1.4 to 19.6). It now says both. Reverse: revert the commit "point, proof, why and plan on all 302".
- **More lines held to their source:** writing the openings turned up more than 40 further sentences that went past their study, such as a low-salt diet working "as much as a pill" when no drug was tested. Reverse: revert the "fix(articles)" commits of 17 Dec.
- **Twice a week, withdrawn:** five articles and the Future You page said training each muscle twice a week grows it more than once. That came from a 2016 review of 10 studies; the same group's 2019 review of 25 studies found days per week barely matter when total work is equal. All now say that and cite the newer review.
- **Housekeeping:** the code libraries (`node_modules`) moved from D: to `C:\Temp\relish\node_modules` because D: was almost full. Reverse: delete the link and run `npm ci`.

### 2026-12-15: design that teaches (og commits f7fe985 to 30bc318, deployed to the preview)
- **Why:** Amit asked for the best-funded sites' methods, used kindly. Evidence: "Design that teaches".
- **Articles end out loud,** before any offer. Reverse: remove `.ar2-fin` in `src/articles/ArticlePage.jsx`.
- **Games, the mission card and the coaching offer** now take "no" for an answer and remember it. Reverse: revert f7fe985.
- **The atlas tour waits for a tap.** Reverse: `AUTO = true` in `src/atlas/Tour.jsx`.
- **Salt, season, mix and batch** on every article; notes stay on the reader's device. Reverse: remove `KitchenBar` from `ArticlePage.jsx`.
- **"Keep things still"** in the menu and under each intro. Reverse: remove the button in `src/ui/TopBar.jsx` and `src/alive/TabIntro.jsx`.
- **Book trial on one article only.** Reverse: empty `BOOK_SLUGS` in `src/articles/BookView.jsx`.
- **Kept, although the evidence is mixed:** the intro on every tab, because Amit asked for it and nobody has tested page intros.

### 2026-12-15: tour, intros and moving cards (og commit b8fc6c0, deployed to the preview)
- **Why:** Amit asked for a first-visit tour with 3D objects, a typing search box, a better look switch, a loading mark, moving cards, tab intros and a sample chat. Details: "The site comes alive".
- **The tour replaces the question flow as the first thing a visitor sees;** its last card offers the questions. Reverse: `FIRST_VISIT = "start"` in `src/home/OgHome.jsx`.
- **The Nutrient Atlas pop-up no longer opens by itself,** because it covered the new intro. Its button is unchanged. Reverse: restore the effect in `src/nutrients/AtlasLite.jsx`.
- **The sample chat says "Your Relish coach",** not Diya, until they agree to their name and photo being used.
- **Reverse everything:** revert the commit.

### 2026-12-15: three sentences that said the opposite of their paper, corrected
- **Why:** the full-paper re-read (14 Dec) found three sentences whose own paper says the reverse.
- **What:** `the-amylase-mirage`: the Philippine pilot was said to tie more rice to more amylase-gene copies. It is
  now "unsettled": only 30 people, published Nov 2025 (not 2026), and its abstract and its own Table 1 point opposite
  ways. `gym-beginner-plate` and `rest-day-is-training`: on the orthorexia questionnaire (ORTO-R) a LOWER score means
  more of the problem. We had read it upside down: first-year gym users showed the least, and people in their
  second or third year the most. All voices changed with them.
- **On the way:** two checker errors that were already there are fixed (a 24-word summary in
  `grow-what-grandma-grew`, an 8-word highlight in `pinggang-pinoy-party`). The checker now reports 0 errors.
- **Reverse:** revert the commit.

### 2026-12-13 (late night): the dashboard moves onto the shared Dashboard Kit
- **Why:** Amit wants one UI standard across every dashboard; the shared kit v1 now exists.
- **What:** the page now takes its colours, typefaces, radius and touch size from the kit's tokens (copied into
  `devdash/vendor/kit-tokens.css`). The layout and the road / waiting-on / search components stay, because the kit
  cannot yet hold links, lists or tables inside a card; that gap went to the kit's owner.
- **Checklist:** run in full, with 12 screenshots (phone and desktop, light and dark). Line by line, with every FAIL
  and its reason: `devdash/KIT-CHECKLIST.md`.
- **Fixed on the way:** status pills too faint in light mode (3.98:1, now 5.6:1); dark-mode badges invisible; every
  Competitors summary repeated its title; two blank cards. Distinct sources now use one written rule on every
  dashboard: 1,048 (was 1,054 here).
- **Reverse:** revert the commit; `build.mjs` then inlines `app.css` alone, with its old palette.

### 2026-12-13 (night): decks answer questions on the slide
- **Why:** new house rule (13 Dec): on /deck, /present and /pitch every term and every number opens in place, with
  how it was measured and where it came from; a number with no click-through is a draft.
- **What:** every number on the kit's four pages is now filled from `kit/site/numbers.js`, generated by
  `node kit/count-numbers.mjs` (count rule, date, files). Terms now show how each rule is enforced, the repo files,
  and literature checked on PubMed (Walters & Wilder 2023 on invented citations; Hendershot et al. 2011 on lapse vs
  relapse). Slides with common questions have a small ? drawer.
- **Numbers that moved when counted by a written rule:** distinct sources 1,054 -> 1,048 (de-duplicated by URL);
  pre-rendered pages 349 -> 350; research domains 20 -> 24. One honest gap surfaced: the "no 'dietitian' without
  a named RD" rule is written down but no script enforces it; the term card now says so.
- **Check:** `node kit/check-kit.mjs` fails on an unknown term, a missing number, a drawer with no slide, or a bare
  number in slide text (tested by planting one). Deployed to https://kit.relish-nutrient-atlas.pages.dev.
- **Not done yet:** the real-browser look at phone and desktop width; the machine's guard read WARN (low C: disk),
  and browser runs wait for OK.
- **Reverse:** revert the kit commit; the old pages had the numbers typed in.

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

## 2026-12-20: "Give me a tour" (default, master-session request)
- Added a visible "Give me a tour" button in the header. It walks the real landing page in 8 steps: the mental model, the verdict, the road, waiting on, the four numbers, what changed, sections, and search and theme. Each step says what the component is, why it is there, and how to read it.
- Escape or Close ends it. Works at 390 px; keyboard focus moves with the steps.
- Default taken without asking; reverse by removing the #tour button and the TOUR block in app.js.
- Not yet done: the tour covers the landing page only; section pages and the shared kit (dashboard-kit) still lack it.
- Checked headless at 390 px: 8 steps, no console errors, Escape closes.
