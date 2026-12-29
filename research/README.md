# Relish research corpus

**Produced:** 2026-09-23 · **Method:** king → 11 queens → workers (see [PROTOCOL.md](PROTOCOL.md)) ·
**Compact version:** [ONE-PAGER.md](ONE-PAGER.md) (takeaways + implementation specs + what each needs from Amit)

This folder is the "lay of the land" for Relish as an evidence-first, South Asian-first nutrition
library and coaching-as-a-service platform. It is written to be read by agents (uniform
frontmatter, one raw file per subtopic, every claim sourced) and by humans (each domain has a
README with a map, ten takeaways, a proposals table, a serendipity log and honest gaps).

## How to read it
- Start with **[ONE-PAGER.md](ONE-PAGER.md)**. It is the only file you need to decide what to do next.
- Then the domain README that matches your question. Each README links to its raw files.
- Raw files (`<domain>/raw/*.md`) are the evidence. Frontmatter fields: `meta_level`
  (base / meta / double-meta / triple-meta), `relish_relevance`, `confidence`, `sources_count`.
  `grep -l "meta_level: triple-meta" */raw/*.md` finds every foreign-field transfer.
- `00-king/` holds the king's own artifacts: the retraction sweep, the do-not-cite list, and the
  cross-queen synthesis (contradictions, convergences, master needs-from-Amit list).

## The domains
| # | Domain | One-line thesis | README |
|---|--------|-----------------|--------|
| 01 | Product & UX | Make the four trust promises visible inside the reading experience; refuse streaks, calorie counters, comments and long quizzes. | [01-product-ux](01-product-ux/README.md) |
| 02 | Nutrition science & data | Half the site's numeric claims overstate; the product is calibration, not conclusions. Split the pip into certainty + effect; wire PubMed/Crossref/USDA/INDB. | [02-nutrition-science-data](02-nutrition-science-data/README.md) |
| 03 | Coaching & behavior change | The active ingredients are dose, structure, a real person, if-then plans and a lapse script; sell those and say so. | [03-coaching-behavior-change](03-coaching-behavior-change/README.md) |
| 04 | Content & editorial | Nobody occupies rigorous + warm + culturally specific + no-supplements; ten fixed formats, a 12-week calendar, a 50-title backlog. | [04-content-editorial](04-content-editorial/README.md) |
| 05 | Equity, culture & identity | Lead with waist-to-height not BMI; South Asian cardiometabolic realism, budget-first, weight-inclusive; "name the overlay, defend the grammar". | [05-equity-culture-identity](05-equity-culture-identity/README.md) |
| 06 | Growth, email & community | Form → Pages Function → Notion → Resend with double opt-in; "LLM proposes, code disposes"; no community platform before ~1,000 subscribers. | [06-growth-email-community](06-growth-email-community/README.md) |
| 07 | Platform, analytics & tech | The SPA is a soft-404 for YMLY search; prerender or move to Astro; typed content schema; cookieless analytics; a cited "Ask Relish" costs ~$0.03/query. | [07-platform-analytics-tech](07-platform-analytics-tech/README.md) |
| 08 | Adjacent fields (triple-meta) | Law, art, games, aviation, economics, ritual, libraries, hospitality, architecture, linguistics, cooking chemistry, performance, cartography: 13 fields, 83 proposals. | [08-adjacent-fields](08-adjacent-fields/README.md) |
| 09 | Innovation frontier | GLP-1 companion, chrononutrition, microbiome honesty, air quality (the honest air ↔ hibiscus bridge), commensality, water; 20 frontier bets, 20+ serendipity bridges. | [09-innovation-frontier](09-innovation-frontier/README.md) |
| 10 | Business, strategy & legal | "Examine for whole foods, written for the South Asian kitchen"; member-funded; 14 legal must-fixes, three of which are FTC exposure today. | [10-business-strategy-legal](10-business-strategy-legal/README.md) |
| 11 | The Claude meta-system | CLAUDE.md is advisory, hooks are interlocks, `/evidence-check` is the keystone skill; the sitting-down ritual; how this research system should improve. | [11-claude-meta-system](11-claude-meta-system/README.md) |
| 12 | Personas, use cases and partners (2026-10-23) | 79 internal persona composites (workplace, life stages, goals and conditions, households and culture, first contact, partners) with cited evidence, a coverage-by-surface table, onboarding paths, a citable asset backlog and a manager interview guide; one named RD unlocks most partners. | [12-personas](12-personas/README.md) |
| 13 | Gap sweep, round 2 (2026-10-24) | King → 4 queens (aesthetics & fitness, everyday practical, situations & minds, query language) → 12 workers: 61 more personas, 43 more articles, a ~3,800-phrase search lexicon with Hinglish variants, and crisis / eating-disorder / medical safety routing for the finder. Looking good is a side effect of eating well, sleeping, lifting and feeling good. | [13-gap-sweep](13-gap-sweep/KING-BRIEF.md) |
| 14 | Off the rails, round 3 (2026-10-27) | King → 4 queens (kitchen fails, eating out & on the go, derailed days, coping & getting back) → 12 workers: ~220 failure modes mapped ("What goes wrong" tables), 47 personas, 47 rescue articles (incl. the hub back-on-track and find-the-protein). The goal after any derail is the next decent meal, never making up for the last one; compensation is the ED risk. | [14-off-the-rails](14-off-the-rails/KING-BRIEF.md) |
| 15 | Attention and voice (2026-10-28) | 4 queens: how newsrooms hold attention (type, scrollytelling evidence and its limits), readability and media (type size, skimming, segmenting, video/GIF/a11y), attention elsewhere (hooks, retrieval practice, stories; what's off-limits), audience-tailored voices (tailoring effects are small; 5 voices + safety locks; ask and toggle). Basis for `docs/articles-reading.md`. | [15-attention-and-voice](15-attention-and-voice/) |
| 16 | Go-live (2026-10-28) | Prior platforms (Noom, WW, MFP, Zoe, Lumen, Healthify, PN, Examine, Headspace): what they got right and wrong; ranked blockers to starting; big-picture lifestyle levers. Summary in `docs/go-live-analysis.md`. | [16-go-live](16-go-live/b-landscape-and-levers/README.md) |
| 17 | Your world, round 4 (2026-10-28) | 9 queens: food journeys (molecular), genes × geography, drugs vs diet, sleep/unknowns/funding, fitness, side quests & sleep, cooking life & kitchen safety, meta & mindset, ordering out (priced dataset). 24 personas (P-X fitness, P-Y cooking, P-Z quests/sleep); 88 articles. Corrections: dal isn't leucine-poor; habits ~2 months; diet + exercise don't guarantee sleep; all-or-nothing backfires; Type A/B weak. | [17-audiences](17-audiences/) |
| 18 | Evolution (2026-10-28) | What bodies evolved for, how food and eating changed, and how lifespan changed. | [18-evolution](18-evolution/README.md) |
| 19 | Everyone, round 5 (2026-11-15) | Readers and needs not yet covered. | [19-everyone](19-everyone/README.md) |
| 20 | First customer | What a first coaching client may need. | [20-first-customer](20-first-customer/README.md) |
| 21 | First visit (2026-12-13) | What a new visitor should see. | [21-landing](21-landing/README.md) |
| 22 | Coaching and culture (2026-12-13) | Evidence behind a coach's pre-meeting brief. | [22-mentee-culture](22-mentee-culture/README.md) |
| 23 | Design (2026-12-15) | Teaching without overwhelming. | [23-design](23-design/README.md) |
| 25 | Article arcs | The point, proof and plan at the top of each article. | [25-arc](25-arc/README.md) |

## Other folders
- [00-king](00-king/README.md): cross-checks and the do-not-cite list.
- [14-active](14-active/README.md): shopping-list affiliate research.
- [atlas](atlas/README.md): research behind the Nutrient Atlas.
- [foods](foods/README.md): USDA rows behind the food pages.
- [sources](sources/README.md): records for cited links.
- `sex-split.json`, `sources-read.json`, `sources-reread-brief.md`, `sources-reread-problems-2026-12-14.md`: who was studied, how each source was read, and the re-read pass.

## Where the queens agreed (highest-confidence findings)
These were reached independently by three or more domains; the full table is in
[00-king/cross-queen-synthesis.md](00-king/cross-queen-synthesis.md).
1. The fabricated testimonials, the "438 articles" stat and the fictional credentialed personas are a legal problem (FTC 16 CFR 465, §255.3) and a trust problem, not a placeholder problem. (01, 04, 08, 10, 11)
2. Every URL currently serves an empty shell; prerendering with structured data is a prerequisite for a YMYL health site, not an optimization. (01, 04, 07)
3. The single 1–5 evidence pip must become certainty + effect (+ "our call"), with a public "how we rate" page and an explicit "we don't know" state. (01, 02, 08)
4. Do not build streaks, calorie counters, weight graphs or deposit contracts; build two-week steps, if-then plans, weekly check-ins and a lapse ≠ relapse script. (01, 03, 08)
5. Email: double opt-in, one-click unsubscribe, Resend not Outlook, no send-capable key in any agent, a human approval gate. (04, 06, 07, 11)
6. The South Asian, budget-first positioning is the whitespace; lead with waist-to-height, IFCT/INDB food data, and MASALA-grounded guidance. (02, 04, 05, 09, 10)
7. Retraction hygiene is a live risk: Tian 2018, Storhaug 2017 and Wansink were each cited somewhere before the sweep caught them. (03, 05, 08, 09) → [00-king/do-not-cite.json](00-king/do-not-cite.json)

## Where they disagreed (resolved in the one-pager)
- **Rendering:** 07 recommends Astro; 01/04 mention Vike / vite-react-ssg prerender. Resolution: React Router v7 prerender as the small step now, Astro when the content schema lands (F-05).
- **Email vendor:** 04 suggested Buttondown/Beehiiv; 06 designed for Resend on Amit's stated stack. Resolution: Resend (owner decision, already logged in `prompts.md`).
- **Coaching price:** 03 and 10 both find $320/mo top-of-market; they differ on the ladder. Resolution: keep $320 only as a real-RD 1:1 tier, add a cohort tier; both need a real RD first.
- **"30 plants a week":** 02, 05 and 09 all soften it; 08 proposes FAO's validated MDD-W instead. Resolution: keep the advice, disclose the evidence, adopt MDD-W as the measured metric.
- **Send day:** 06 defaulted to Sunday; 03 and the site's own copy say Tuesday. Resolution: Tuesday.
- **Persona sign-offs:** 01/02/05/09 route copy review to the personas; 04/08/10/11 show the personas are a legal problem. Resolution: every "persona sign-off" means "a real named reviewer, or none".
- **"Ask Relish":** 01 uses it for the human question inbox, 07 for the chatbot. Resolution: inbox first; the chatbot gets another name.
All 22 contradictions and 30 convergences: [00-king/cross-queen-synthesis.md](00-king/cross-queen-synthesis.md).

## How this research was produced (so it can be re-run)
1. The king read the repo, wrote `PROTOCOL.md` (file formats, meta levels, rules), and scaffolded 11 domain folders.
2. Eleven queens were launched in parallel with domain briefs (recorded in `prompts.md` R-001/R-002). Each was told to spawn 5–7 workers. The session's 20-agent concurrency cap meant most queens ran their worker briefs themselves; the files are still one-subtopic-one-file.
3. Round 2 (king steering): queens 08 and 09 were sent into fields nobody had covered (hospitality, architecture, linguistics, cooking chemistry, performance, cartography; crop burning, GLP-1 demand shock, South Asian food pharmacogenomics, commensality, the senses at the table, water). Two integrity agents ran a retraction sweep and a cross-queen contradiction check.
4. The king wrote this README and the one-pager.
Lessons for next time are in `CLAUDE.md` and `11-claude-meta-system/raw/multi-agent-research-system-itself.md` (wave-sequenced queens, wildcard workers, frontmatter v2 with `last_verified`, an index generator, a monthly `/research-sweep`).

## Gaps the corpus still has
Union of every queen's gaps, clustered (details in the cross-queen synthesis):
- No primary user research with the target readers (South Asian diaspora, 30–55); everything is transferred from other populations.
- No live measurement of the deployed site (Lighthouse, CrUX, contrast math).
- Several classic references cited from field knowledge and marked "not fetched"; the retraction sweep covers DOIs, not those.
- Not researched: site search UX, calculators as products, i18n, children/pregnancy/older-adult nutrition, probiotics strain-by-strain, sports-nutrition timing, LLM-coaching evidence, Hindu festival fasting evidence, trademark search for "Relish".
- The Claude tooling (skills, hooks) is specified, not exercised end-to-end.
