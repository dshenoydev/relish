# Story copy review: src/story/copy.js (2026-10-23)

Independent fact-check of every sentence in `src/story/copy.js` against the entry in the named
`src/atlas/data/*.json` file whose refs include the `src.url`. Also checked the voice and safety
rules: no celebrities, no body jokes, no clean/cheat/detox/guilt-free wording, no supplements, no
calorie counting, lapse ≠ relapse wherever fat loss comes up, and no condescension about South
Asian food.

**Checked:** 263 sentences in CHAPTERS (step texts, fact claims, quiz q/why, plan3 intro, result and
nutrient lines, pairs, swipe truths, reframes and tryThis lines, shop rules, coach promptIntro
lines), plus the 12 plan3 food lists against the nutrient `foods` arrays. UI microcopy was read for
voice and safety only.
**Fixed:** 12. `node scripts/story/check-copy.mjs` passes.

## Problems and changes
1. `hunger` step `hidden-hunger`: the source population is *non-pregnant* women 15 to 49 (geo-g
   hiddenHunger). Added "non-pregnant" and capitalised "South Asian".
2. `gaps` step `b12`: said "teens", but CNNS covers adolescents aged 10 to 19. Changed it to "kids aged 10 to 19".
3. `gaps` step `vitamin-d`: the claim that skin makes vitamin D in sunlight was filed under minimum.json,
   whose entry does not say that. Re-pointed it to the same ODS ref in nutrients-vitamins.json,
   which does. Removed the now-unused `S.odsVitDMin`.
4. `gaps` plan3 `calcium.foods`: listed sesame first, but the calcium entry says sesame's calcium is
   mostly calcium oxalate and poorly absorbed. Swapped to Ragi, Curry leaves, Amaranth leaves,
   which are all in the IFCT list.
5. `gaps` plan3 `magnesium.why`: "holds ATP steady" went beyond the data ("ATP mostly exists bound to
   it"). Reworded to "ATP mostly travels bound to it".
6. `meals` step `protein-breakfast`: "beat a dinner-heavy day for muscle building" overstated a
   small trial (8 adults) that measured 24-hour muscle protein synthesis. Changed it to "In a small trial
   ... built more muscle protein".
7. `timing` step `frequency`: dropped the "matched food" condition. Changed it to "Same food as three
   meals or six".
8. `timing` quiz 2 `why`: the food-order result comes from 11 adults with type 2 diabetes, and the copy
   stated it as universal. Added "In a small trial in type 2 diabetes".
9. `myths` swipe "Haldi doodh cures a cold": the data verdict is *unsettled* but the card used the
   "kind of" swipe, which could read as partly true. Kept the swipe (the UI has only three) and
   opened the truth with "Unproven."
10. `shop` step `online`: the 13% figure is Instacart baskets compared with in-store baskets in one study
    of two million trips. Added "In one big study, delivery baskets".
11. `shop` rule 1 `why`: "Informed shoppers buy store brands for staples" overstated the finding
    (chefs spent 12 points less on national brands). Changed it to "Chefs ... buy more store brand
    for staples than other people do".
12. `coach` promptIntro: "strength training two to four times a week" had no source in any data
    file. Changed it to "some strength training".

## Checked and left as is
- The verdicts map correctly on the other five myths: walk after meals (mostly-true → true),
  vegetarian protein, spicy food and ulcers, sugar lift (busted → false), and spinach (partly-true → kind of).
- No fact lines: the cover, landing and joke lines, "A good coach asks before telling...", and the
  finale and UI microcopy. These are jokes, advice that sums up a sourced chapter, or product
  behaviour, and none adds a new health claim.
- Safety: no banned words, celebrities, body jokes or supplement advice. The coach prompt carries
  lapse ≠ relapse, and so do the treats chapter and its reframes. No copy line mentions fat loss.
  The South Asian references are warm, not condescending.
