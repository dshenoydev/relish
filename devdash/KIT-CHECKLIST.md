# Dashboard Kit checklist: Relish dev dashboard

Checklist from `C:\Temp\dashboard-kit\CHECKLIST.md` (kit v1), run 2026-12-13 night. Re-run at each wrap.

```
PROJECT: Relish (dev dashboard)   DASHBOARD URL: https://relish-devdash.pages.dev (behind Cloudflare Access)   DATE: 2026-12-13

LOOKS
[x] 1  Phone 390 px, light and dark: home, gaps, competitors; each opened and looked at: PASS (12 shots, kit shoot.py)
[x] 2  Desktop 1280 px, light and dark, same pages, each opened: PASS
[x] 3  No clipped, overlapping or sideways-scrolling page: PASS on the 6 pages shot
[x] 4  Contrast >= 4.5:1, computed: PASS after a fix. Light "in progress" pill was 3.98, "done" 4.13; pill text now
       mixes 25% ink: 5.60 / 5.67 / 6.48 light, 6.85 / 7.26 / 6.34 dark. Top bar text 15.4 light, 14.7 dark.
[x] 5  Controls >= 44 px on phone: PASS by CSS (min-height var(--tap) on buttons, card summaries, pager, news);
       not measured in a screenshot.
[ ] 6  No paragraph over 80 words: NOT CHECKED by a script. Cards are closed by default; some opened bodies quote
       long research paragraphs. Fix: add a word-count check to build.mjs (next wrap).
[x] 7  Last-updated date visible on the landing page: PASS (footer snapshot time + commit)

TESTS OF UNDERSTANDING
[ ] 8  Glance test with a named tester: NOT RUN. The landing answers "where are we" (road, waiting-on, numbers)
       but not the four kit items as headed blocks (why, big question, hidden curriculum, where the data is).
[ ] 9  Depth test: cards 125; files without a card: NOT COUNTED. FAIL as stated; this is an ops dashboard, not a
       per-file atlas.
[ ] 10 Stranger test: NOT RUN. Private page (two people behind Access); no outsider view exists on purpose.
[ ] 11 Audience views: FAIL. One view (operator). Kept on purpose: the readers are Amit and Diya only.

EVIDENCE
[~] 12 Charts name a source: PARTIAL. The three tap charts (article kinds, checks, policy hits) come from
       devdash/data/latest.json and the footer names it; the charts do not each carry a source line. Fix next wrap.
[ ] 13 Evidence gauge on every number: FAIL. Numbers are repo counts (rule written in collect.mjs and
       kit/count-numbers.mjs), not literature; no gauge component in this page.
[ ] 14 Where-the-data-is and where-we-looked tables: FAIL for this page. The research folders hold their own.
[x] 15 No invented numbers; placeholders labelled: PASS (kitchen sample entries are marked sample)

CLOSURE
[ ] 16 crawl.py: NOT APPLICABLE yet. The page is not in the kit's card format (see "kit gaps" below), so the crawler
       cannot read it. Own equivalent: every section has prev/next, every card is reachable from its section, search
       covers all 125 cards.
[ ] 17 Figure or media per card: FAIL. Section tiles have screenshots; most cards are text.

USE
[x] 18 Keyboard: Tab with visible ring (kit depth blue), Enter opens cards, / focuses search, Esc clears: PASS (from
       the redesign test, earlier the same day; not re-tested after the token change)
[~] 19 Reduced motion: PARTIAL. The looping blocker ping is off under prefers-reduced-motion; short CSS transitions
       (chevrons, bars) were not audited one by one.
[x] 20 Dark theme on every page type shot: PASS after fixing the waiting-on badges (navy on navy)

SAFETY AND HONESTY
[x] 21 Nothing private on a public page: PASS. The page is not public; Access verified before and after deploy;
       the two Access addresses appear nowhere.
[x] 22 Walls respected: PASS
[x] 23 Changelog entry for every default: PASS (devdash/curated/changelog.md)
[x] 24 Decision block only fun / money / irreversible: PASS

SHIP
[x] 25 Deployed: PASS. Opened from a phone: NOT CHECKED by me (Access needs a sign-in code).
[ ] 26 Email with dashboard, deck and both chat links: not sent for this change (defaults only; changelog).
```

## Fixes this run
- Design values now come from the kit (`vendor/kit-tokens.css`, inlined first): kit paper, ink, slate, signals,
  Newsreader for reading text, Schibsted Grotesk for interface, one 6 px radius, 44 px touch targets.
- Pill contrast, dark-mode badges, a title repeated in every Competitors glance, two blank cards from a trailing
  table row, and the distinct-source count (one written rule now: 1,048 on every dashboard).

## Owed
- Re-shoot after the last three fixes: the guard went back to WARN (C: disk) after the first set.
- Lines 6, 8, 12 at the next wrap. Lines 9-11, 13-14, 16-17 wait on the kit gaps below, or stay FAIL by design.

## Kit gaps found (sent to dashboard-on-dashboards via replies.md)
1. Text markup has only `[[card]]` and `**bold**`: no external link, list or table inside a card. A dev dashboard
   is mostly links (deploys, files, threads) and tables, so moving content in would lose them.
2. No component for an ordered status pipeline (built / partial / missing) or a "waiting on whom" list.
3. `shoot.py` passes `?theme=`; pages not built by the kit need to read it (added here).
