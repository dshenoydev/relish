# Mobile-first clarity pass (2026-10-28)

User feedback from phone readers: *"I feel like it needs some more clear organization tho and maybe like a clear headline
here or there saying what ur acc looking at."* Amit: strip the text on the main pages, use clear icons, make things
dropdownable (preview first, expand if curious, still minimal when expanded), and fix the overlapping UI.

## Rules for every page
1. **Say what this is.** Every page opens with a plain head: kicker (icon + where you are), title, a one-line lede
   that says what the page does ("234 three-minute reads, sorted by season"). Use `PageHead` from `src/ui/Fold.jsx`.
   Every major section has a visible plain-language heading (no heading that only makes sense after scrolling).
2. **Preview, then expand.** Long sections become `Fold`s (native `<details>`): icon + title + one-line preview
   closed; body open. Long lists show the first ~6 with `MoreList`. The first screen on a phone (390 × 844) must show
   the head and at least the start of the useful content, never a blank decorative gap.
3. **Cut words, keep facts.** Trim UI copy (ledes, helper text, intros, button labels) by about half. Never remove or
   change a sourced claim, number, source link, safety line, helpline card, the lapse ≠ relapse script or a referral
   line; fold them instead. Never invent new claims.
4. **Icons**: `src/ui/Icon.jsx` (add paths there if needed; stroke style, 24-unit grid). Decorative icons are
   `aria-hidden`; icon-only buttons need `aria-label`.
5. **No overlap, no sideways scroll.** At 390 px: `document.documentElement.scrollWidth <= 390`; no text box overlaps
   another; tap targets ≥ 44 px; nav fits on one line (scrolls horizontally inside itself or collapses to a menu,
   never wraps into tall pills). Floating art/mascots never sit over body text on phones (hide, shrink, or put in flow).
   Scroll-driven scenes must not leave empty screens: on phones (`max-width: 640px`) reduce step spacing so the next
   piece of content is always visible, and respect `prefers-reduced-motion`.
6. **Hard rules still apply** (CLAUDE.md): no calorie counts, streaks, weight graphs, before/after; no clean/cheat/
   detox/guilt-free; no supplements; no fabricated anything.

## Look (Amit, 2026-10-28): scrapbook × pixel
- **Top bar** `src/ui/TopBar.jsx` on every page: kraft-paper strip with washi tape, pixel-bordered keys with stepped
  3D depth, pixel icons, current page = accent key tilted with a tape tab. Page controls go in `extra`.
- **Page head** `PageHead`: washi-tape kicker, pixel stickers (food / movement / sleep: carrot, dumbbell, moon by
  default; `stickers` prop) that tumble in, pixel-extruded title that tilts toward the pointer.
- **Font**: Pixelify Sans (`--rl-px`) for nav, kickers, fold titles, buttons and default head titles. Articles keep
  their hand-lettered titles; the atlas keeps its display serif.
- **Pixel art** `src/ui/PixelIcon.jsx`: 10 × 10 bitmaps (sprout, book, map, people, joystick, runner, bubble, carrot,
  dumbbell, moon, bowl, egg, heart, star). Add new ones there.
- **Motion**: route transition `src/ui/RouteTransition.jsx` (diagonal wave of flipping pixel food tiles), coin-flip
  icons on key hover, folds unfold in 3D. All off under `prefers-reduced-motion` unless `?motion=1` (this Windows
  Server box reports reduced motion, so review animations with `?motion=1`).

## Checking
`node scripts/ui/phone-shots.mjs --base <url> --out <dir> /route ...` (run from PowerShell, not Git Bash, which mangles
`/route` args) screenshots each route at 390 px and prints an audit: `scrollW`, `docH`, `overflow[]`, `overlaps[]`.
Against a local build: `npx vite build` then `npx vite preview --port 4173` and `--base http://localhost:4173`.
Decorative overlaps inside `aria-hidden` are ignored by the audit; everything else should be 0.
