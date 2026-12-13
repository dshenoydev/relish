These are changes made on defaults, without asking, because they concern internals or are easy to undo. All are
on the og preview branch (`feat/og-cutesy`) as local commits, and none is deployed yet. To undo one, revert the
commit named.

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
