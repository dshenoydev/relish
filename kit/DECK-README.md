# Relish presentation kit: README for a talk in ten minutes

Last updated: 13 Dec 2026. Live at https://kit.relish-nutrient-atlas.pages.dev (noindex). Source: `kit/site/`. Deploy: `bash kit/deploy.sh`.

**Primary audience:** a registered dietitian (RD) who might review and co-sign Relish. The kit is built for that
reader: what the site is, how careful it already is, and the one thing it lacks. Weighting: about half on who and
why, half on how and what, since the RD's question is "is this careful enough to put my name on?".
Other audiences: Diya (owner; wants her redesign and what changed) gets the preview plus slides 22-23; an engineer
gets the dashboard's Engineer view; a general reader gets the one-slider.

**Throughline:** Trust is the product. Everything else is a way of earning it.

## The four pieces
| Piece | URL path | Length | Use it when |
|---|---|---|---|
| Dashboard | `/` | browse | Someone wants to go deep; switch Anyone / Scientist / Engineer at the top |
| Story deck | `/deck.html` | 24 slides + 1 backup, about 10 min | A proper talk; anchors `#s1`..`#s24`, `#b1` |
| One-slider | `/present.html` | one scroll, 2 min | A lightning talk or a hallway demo |
| Instant pitch | `/pitch.html` | 6 slides, 60 s | From a phone, to someone who could help |

## Deck sections and minutes
1. Opening, throughline: s1-s2 (1 min)
2. Who: s3-s6 (2 min)
3. Why: s7-s11 (2.5 min)
4. How: s12-s17 (2.5 min)
5. What, missing, ask: s18-s24 (2 min)

**5-minute cut:** s1, s2, s6, s9, s10, s15, s19, s21, s23, s24.
**15-minute version:** all slides, plus a live demo of the preview's plate builder after s21.

## Three numbers to remember
- **302** articles, resting on **1,054** distinct sources (1,794 reference entries).
- **151** foods in the plate builder, every number from USDA lab data.
- **0** calorie counters, streaks or weight graphs, on purpose.

## Likely questions
- "Who checks the facts?" Sources are fetched and read, never written from memory; scripts refuse missing sources and retracted papers (s13, b1). Claim-by-claim review by a professional is exactly the ask.
- "Is there a dietitian?" Not yet; the coaching is hidden until a real one is named (s23-s24).
- "Why South Asian?" It is the owner's food culture and the readers'; the Indian food tables fill what USDA never measured (s14).
- "Where do the numbers come from?" b1.

## Gaps in this kit (honest)
- Mentors and thanks: not stated in the project record (s4 says so). Add before presenting.
- No sourced problem statistic on the pitch's problem slide: it is framed as a question instead. A primary-source
  number (read, not recalled) would strengthen it.
- No Blender 3D assets yet: the machine's resource guard read WARN on 13 Dec, and Blender waits for OK. The
  illustrated characters stand in.
- The story deck is 24 slides, not the ~40 the house spec suggests; it covers every section once.
- Screenshots are from the og preview at 390 px on 13 Dec 2026.
