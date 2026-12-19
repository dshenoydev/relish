# Home parity: feature-branch home vs our previews (checked 2026-12-19)

- Feature branch (the reference): https://feat-nutrient-atlas.relish-nutrient-atlas.pages.dev/ (opens `/story`)
- Version A, one-to-one upgrade: https://v2.relish-nutrient-atlas.pages.dev/home-diya
- Version B, the next home: https://v2.relish-nutrient-atlas.pages.dev/home-next
- The live home `/` is unchanged.

How it was checked: both pages loaded in a headless Chrome at 390 and 1280 px wide, scrolled to the end, then every
heading, button and link listed and compared, and the same controls pressed on each. Judged by feature, not by pixel.
Screenshot pairs (top row feature branch, bottom row ours): `home-parity/a-phone.jpg`, `a-desktop.jpg` (version A);
`b-phone-before.jpg`, `b-desktop-before.jpg` (`/home-next` before today's fixes).

| Core feature of the feature-branch home | A `/home-diya` | B `/home-next` before | B `/home-next` now |
|---|---|---|---|
| Top bar: kraft strip, pixel keys (Start here, Library, Atlas, Your corner, Arcade, Future you, Words) | present | partial: different bar; most places behind "More" | present as a visible row of the places with their pixel icons; top bar stays the current one |
| "Eat like you mean it" in fruit and vegetables, two voxel mascots | present | present | present |
| Lede, garden-bed picture, "Scroll, I'll keep it short" | present | present | present |
| "What's inside" drop-down, 10 entries | present | present | present |
| "N of 10" chapter bar with progress line and chapter list | present | present | present |
| Skip-to-story link | present | present | present |
| Opening steps and pictures before chapter 1 | present | present | present |
| Ch 1 Full is not fed | present | present | present |
| Ch 2 What you're probably short on | present | present | present |
| Ch 3 Foods have chemistry | present | present | present |
| Ch 4 Three meals, everything covered | present | present | present |
| Ch 5 Your body owns a clock | present | present | present |
| Ch 6 Myths, roasted | present | present | present |
| Ch 7 Dessert isn't a moral event | present | present | present |
| Ch 8 Shop like a main character | present | present | present |
| Ch 9 Hire a coach for $0 | present | present | present |
| Ch 10 Your garden, grown | present | present | present |
| Each chapter: sticky picture, step cards, Hindi word, something to try, "Nerd out" | present | present | present |
| Source chips on facts (62 outside links in the chapters on every version) | present | present | present |
| "Your basket" and "Every atlas page this story points to" | present | present | present |
| Footer: care note, credits, links | present | present | present |
| Garden-bed button (opens on all three) | present | present | present |
| "Ask Relish" helper | present | **broken: covered by our "I'm overstimulated" button** | fixed |

## Added on top (nothing removed or reordered in A)
- Underlined words that open a plain-words card.
- "I'm overstimulated" levels, keep-things-still, high contrast.
- The first-visit fruit animation (once per visitor).
- The terracotta colour is one shade darker than the feature branch (`#c25a38` to `#ab4a2b`), which reads better as text.
- B only: search box, four section cards, the current top bar and menu.

## Not checked
Each chapter's inner game controls one by one (same code and same button list on all three), video playback, a real
phone, a screen reader. On phones the bottom of the screen now holds up to four floating controls (garden, Ask
Relish, calm, and the preview-only version switch).
