# Product & UX — what to build on the Relish website
**Queen:** 01-product-ux · **Workers:** 5 (subagent pool was saturated at spawn time; the five worker briefs were executed by the queen directly, one raw file each) · **Raw files:** 5

## Why this domain matters for Relish (3 sentences)
Relish's entire promise — "every claim cited, every contributor vetted, last-reviewed on everything" — is currently a trust bar of four sentences with nothing behind them, on a site whose photos are grey placeholders, whose hero buttons and quiz do nothing, and whose email forms discard the address. Credibility research is blunt: readers reject a health site on look-and-feel within seconds and almost never open the about-us or reviewer bio, so the evidence has to be *visible inside the reading experience* or it does not exist for them. The product work is therefore less "add features" than "make the four promises legible, make the three paths lead somewhere, and refuse the engagement mechanics (streaks, calorie counters, comments, long quizzes) that the wellness industry uses and that the evidence says harm exactly this audience."

## The map (a tree: base → meta → double-meta → triple-meta topics, with file links)
```
BASE — what the site is for people to do
├─ Read long-form evidence pieces ..................... raw/reading-ux-evidence-display.md
├─ Pick a track and follow a 6-step protocol .......... raw/habit-tracking-progress-ui.md
├─ Be personalised without an account ................. raw/onboarding-personalization-quiz.md
├─ Use it on a phone, with any eyes, fast ............. raw/accessibility-mobile-performance-design.md
└─ Ask a question / see other readers ................. raw/community-social-features.md

META — how those experiences are produced and judged
├─ Certainty vs effect size: what a "5/5 pip" encodes (Examine/GRADE) ... reading-ux
├─ Said-vs-did credibility (Eysenbach; Fogg; Sillence staged model) ..... reading-ux
├─ Quiz length as sunk-cost engineering (Noom 100 screens) ............... onboarding
├─ Streaks as loss-aversion retention, not health (Duolingo) ............. habit-tracking
├─ role="tab" vs <nav>; prefers-* media queries; SPA vs prerender ........ accessibility
└─ Testimonials are the advertiser's own claims (FTC 2023/2024) .......... community

DOUBLE-META — incentives and hidden curriculum
├─ CAC-payback pressure → long quizzes, projected goal dates, hard cancels (Noom $56M) ... onboarding
├─ DAU-funded apps ship streaks; coaching businesses need finishers ...................... habit-tracking
├─ "Premium editorial" taste (cream, 11px mono) taxes the older/low-vision readers
│   longevity content is for ............................................................. accessibility
├─ Comment abuse lands on women and writers of colour — i.e. Relish's bylines ............ community
└─ Trust seals die (HONcode) and badges get gamed; only in-page receipts survive ......... reading-ux

TRIPLE-META — foreign fields that reframe the site (queen's synthesis, below)
├─ A court's presentation of evidence: admissibility vs weight; gatekeeper vs jury
├─ Museum interpretive labels & wayfinding: streakers / strollers / studiers; invisible wayfinding
└─ Magazine editorial design: Monocle restraint, Bon Appétit "front of book", NYT Cooking Notes
```

### Triple-meta 1 — what a courtroom teaches evidence UI
Courts separate two questions the site currently collapses into one pip row: **admissibility** (may this evidence be heard at all — the judge's Daubert/Rule 702 gate on method reliability) and **weight** (how much it should count — the jury's job, which the judge is *forbidden* to dictate) [court sources in raw/reading-ux §Adjacent + web: FRE 403, Daubert]. Mapping: Relish's editors are the gatekeeper — the `/how-we-grade` rubric says what kinds of studies are admitted for what kinds of claims; the reader is the jury, and the UI's job is to *show* the exhibits (study type, year, n, effect, certainty) and let them weigh, not to announce a verdict with a fire emoji. Two design consequences: (1) an evidence pip must display *both* certainty and effect, like a Summary-of-Findings row; (2) "Busted" verdict labels are the judge instructing the jury — keep them, but put the exhibit table one tap away, and add "what would change our mind", which is the evidentiary equivalent of stating the standard of proof. A third borrowing: **voir dire of the expert** — Rule 702 qualifies a witness by education, licence, experience *on the record*. Reviewer bios should read like voir dire (credential, licence number/state, years, conflicts), not like a magazine masthead.

### Triple-meta 2 — what a museum wayfinding designer would do to this site
Serrell's visitor typology — streakers, strollers, studiers — maps onto Chartbeat's 45%-gone-in-15-seconds, the scrollers who read the TL;DR and pull quotes, and the ~7-minute finishers. Museums serve all three with a **label hierarchy**: a big-idea title readable from across the room, a 50-word intro label, then object labels for the studiers; "good wayfinding is invisible." Relish's article already has the bones (hed → TL;DR → jump card → body → sources) but the homepage is one long gallery with eight equal tabs, no big idea per room, and a quiz banner that behaves like a docent interrupting. Wayfinding moves: (1) every section gets a 50-word "big idea" label under its eyebrow so a streaker leaves with the claim; (2) replace the 8-tab scroll-spy with a 3-room map (Learn / Choose a path / Who we are) plus a persistent "you are here" chip that is `aria-current`, not a tab; (3) the goal picker is the museum map at the entrance — one screen, three doors, and then the building remembers which door you took (localStorage). (4) Exhibit designers also test *dwell*; the analytics ask in 07 should be section-dwell, not pageviews.

### Triple-meta 3 — what magazine editorial design teaches
Monocle: two typefaces, restraint, a grid that survives the move from paper to screen; Bon Appétit: a fixed **front-of-book** (Starters) before the features, with white space budgeted per spread; NYT Cooking: near-monochrome chrome so food photography and the *Notes* — reader annotations that improve the recipe — carry the colour. Lessons: Relish's palette and type stack (Instrument Serif / Newsreader / Manrope, cream/forest/amber/terracotta) are already magazine-grade; the missing pieces are (a) a front-of-book — a short, fixed "this week / new / corrected" strip that changes, so returning readers see change (retention), (b) photography that is *of Diya's kitchen*, because the imagery is the only thing on the page that can say "South Asian, whole-food, real" without words, and (c) if UGC ever ships, it is Notes-shaped (task-scoped, curated), never comments-shaped.

## Top 10 takeaways (each one line, each linked to a raw file)
1. Split the evidence pip into certainty (GRADE-style, 1–5) and effect (Examine-style arrows); publish `/how-we-grade` — [reading-ux](raw/reading-ux-evidence-display.md)
2. Readers judge by look-and-feel in seconds and never open about-us; placeholders are a trust cost, not a cosmetic one — [reading-ux](raw/reading-ux-evidence-display.md), [accessibility](raw/accessibility-mobile-performance-design.md)
3. "Last reviewed" only works placed directly under the body with next-review-due and a changelog (NHS user testing) — [reading-ux](raw/reading-ux-evidence-display.md)
4. Citations are read by ~0.3% of visitors; make them *visible* (hover cards, sidenotes, study-type chips) rather than expecting clicks — [reading-ux](raw/reading-ux-evidence-display.md)
5. Make the three hero paths and the quiz a 3-question, localStorage-backed goal picker; never a 100-screen funnel or a projected goal date — [onboarding](raw/onboarding-personalization-quiz.md)
6. Ask for email once, at ~50% scroll, for a real printable; no full-screen mobile modals — [onboarding](raw/onboarding-personalization-quiz.md)
7. Ship two-week steps with if-then plans, weekly "most days" check-ins and a bad-week script; do not ship calorie counters, daily streaks or weight graphs — [habit-tracking](raw/habit-tracking-progress-ui.md)
8. Fix the a11y batch (nav roles, reduced motion, 24px targets, ≥12px labels, dark-mode toggle, self-hosted fonts) — cheap and overdue — [accessibility](raw/accessibility-mobile-performance-design.md)
9. Prerender the SPA (Vike / vite-react-ssg) so YMYL pages ship real HTML and structured data — [accessibility](raw/accessibility-mobile-performance-design.md)
10. No comments; a question inbox that feeds a "You asked" column; FTC-clean testimonials (the current ones are fictional); a private Circle space only once coaching has clients — [community](raw/community-social-features.md)

## Feature / content / data proposals (table: proposal · type · effort S/M/L · needs-from-Amit · raw source)
| # | Proposal | Type | Effort | Needs from Amit | Raw source |
|---|---|---|---|---|---|
| 1 | Two-axis evidence glyph (certainty pips + effect arrow) on diet cards, myths, articles; `/how-we-grade` page | feature + policy | M | Decision: adopt rubric drafted with queen 02 | reading-ux |
| 2 | Reviewed-by block under article body: reviewer, date, next-review-due, what was covered, changelog; per-article `meta.json` | feature + process | S | Decision: quarterly review calendar owner | reading-ux |
| 3 | `<Cite>` hover cards + margin sidenotes ≥1100px, study-type chips, per-article `sources.json`; sources section as mini Summary-of-Findings table | feature | M | Nothing | reading-ux |
| 4 | `/standards` trust ledger (methodology, corrections log, funding, reviewer voir-dire bios with licences/conflicts, endorsement policy, "why no comments") | content | S | Contributor licence details & conflict statements | reading-ux, community |
| 5 | Hero paths + 3-question goal picker → `relish.track` in localStorage; nav chip; section reorder; "reset what we remember" | feature | S | Nothing (legal read on MHMDA optional) | onboarding |
| 6 | Email capture wired: single field at ~50% scroll, printable magnet, no mobile interstitial | feature | S/M | ESP account + API key (Buttondown/ConvertKit/Resend) and Cloudflare Pages Function permission | onboarding |
| 7 | Anti-dark-pattern policy in repo (no confirmshaming, no fake progress, no goal dates, no countdowns) | policy | S | Sign-off | onboarding |
| 8 | 6-step tracks as checkable two-week steps with when/where field, weekly "most days" checkbox, "Week n of ~12" | feature | M | Nothing | habit-tracking |
| 9 | Bad-week script per track (printable, if-then approach plans, self-compassion line) + print stylesheet + `.ics` download | content + feature | S | Copy review by Anjali/Marcus personas | habit-tracking |
| 10 | Weekly coaching check-in form (5 PN-style questions, weight hidden by default) | feature | M | Form backend choice (Tally/Formspree/Function→email) | habit-tracking |
| 11 | Do-not-build list: calorie counter, daily streaks, weight graphs, before/after photos, leaderboards | policy | S | Sign-off | habit-tracking |
| 12 | A11y batch: `<nav aria-current>`, skip link, reduced-motion, 24px targets, ≥12px labels, remove 6px eyebrow, axe/Lighthouse in CI | code | S | GitHub Actions permission | accessibility |
| 13 | Reader preferences panel (light/dark/auto, text size, serif/sans) reusing tweaks-panel plumbing | feature | S/M | Nothing | accessibility |
| 14 | Self-host subset fonts with `size-adjust` fallbacks; preload display face; drop googleapis | code | S | Nothing | accessibility |
| 15 | Prerender routes with Vike or vite-react-ssg; per-page meta + JSON-LD `MedicalWebPage`/`reviewedBy`; `_headers`/`_redirects` | code | M | Decision on framework; Cloudflare Pages build settings | accessibility |
| 16 | Image plan: commissioned photos of Diya's kitchen + consistent illustration style; AVIF/WebP pipeline; no AI food imagery on evidence pages (label if used anywhere) | design + budget | M/L | Budget decision; photographer; who is "Diya" in photos | accessibility |
| 17 | Mobile section nav (chip row / bottom sheet), back-to-top, sticky header ≤56px | feature | S | Nothing | accessibility |
| 18 | "Ask Relish" question inbox → monthly "You asked" column; triage template for individual/medical questions | feature + process | S/M | Form backend; Anjali scope statement | community |
| 19 | Replace fictional testimonials with consented real quotes or "illustrative" labels; endorsement policy | content + legal | S | Decision; any real reader quotes | community |
| 20 | Private client space on Circle after ≥10 clients; NEDA-based code of conduct; no gamification | service | M | Circle subscription (~$89/mo); decision | community |
| 21 | Front-of-book strip on homepage ("new / updated / corrected this week") + 50-word big-idea label per section | content + feature | S | Nothing | queen synthesis |

## Serendipity log (unexpected connections found; what the king should send someone to chase)
- **Admissibility vs weight** is the cleanest mental model for the evidence UI found anywhere; it also gives Relish a defensible answer to "who are you to grade diets?" — *we are the gatekeeper, you are the jury, here are the exhibits.* Send 02 (science) or 08 (adjacent fields) to build the rubric explicitly on Daubert factors (testability, peer review, error rate, general acceptance).
- **NHS's finding that footer dates are invisible** generalises: anything separated from the body by a rule is ignored. Worth a pass over every "trust" element on the site (trust bar included) by 04 editorial.
- **Individuated fonts (35% speed gains)** suggests the founder-facing tweaks panel could become a reader-facing feature at almost no cost — a rare case where an internal tool is the product.
- **The Guardian abuse data** turns "should we have comments" into a contributor-safety question; 05 (equity) should own moderation policy, not 06 (growth).
- **MHMDA treats nutrition browsing inferences as health data** — this touches analytics choices in 07 and the goal-picker in 01. One legal read (10) would settle both.
- **Negated implementation intentions backfire** ("I won't eat X") — a content rule for every track and every bad-week script; 03 should audit protocol wording.
- **Time-of-day habit predicts return visits** — a fixed newsletter send time is a product decision, not just an email one (06).
- **Museum dwell-time** as the analytics primitive for a sectioned site (07): measure section dwell and TL;DR-only exits rather than pageviews.

## Gaps (what we did not get to)
- No live performance measurement (Lighthouse/CrUX) of the deployed Cloudflare Pages site; recommendations are from code reading.
- Contrast ratios for tinted chips and `--ink-soft` on amber/terracotta tints were not computed.
- No user testing or interviews with Relish's actual target readers (South Asian diaspora, 30–55) — every finding here is transferred from other populations.
- The Headspace onboarding experiment and Examine's grades page were unreachable (403); figures come from secondary sources.
- State-by-state RD licensure map and a Massachusetts-specific scope read for "Ask the dietitian" were not compiled.
- Search UX (site search, tag taxonomy, "find the article about X") was not researched at all; with 438 articles claimed it is the largest unaddressed product surface.
- Recipe pages, calculators (protein-by-bodyweight, fibre counter) and printable shopping lists were mentioned by workers but not researched as products.
- Internationalisation (Hindi/Tamil/Gujarati content, metric/imperial) was out of scope.
