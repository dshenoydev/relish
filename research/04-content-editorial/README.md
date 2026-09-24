# Content strategy & editorial
**Queen:** 04-content-editorial · **Workers:** 0 spawned (concurrent-subagent limit hit; queen researched all briefs directly) · **Raw files:** 7

## Why this domain matters for Relish (3 sentences)
Relish has one article, a homepage of un-indexed myth cards, and an email box that does nothing; what it publishes next, in what shape, and in what order will decide whether it reads as a library or a blog. Every serious competitor is either rigorous-and-cold (Examine, MASS, Carvalho), warm-and-compromised (Healthline, ZOE, Huberman) or authoritative-and-impersonal (Harvard, Nestle), which leaves "graded evidence in an older sister's voice, with dal on the table" genuinely unoccupied. And because the site is a client-rendered SPA, none of that content is visible to AI crawlers or reliably to Google until it is prerendered — so editorial and platform must ship together.

## The map (base → meta → double-meta → triple-meta)
```
BASE — what to publish
├── raw/recipes-and-food-content.md ............ recipe-with-reasons; South Asian staples (IFCT, millets, hibiscus 3/5, turmeric 1/5); schema; testing; rights
└── raw/newsletter-content-design.md ........... article-triggered email; letter from Diya; welcome x3; deliverability; tooling
META — how evidence content is structured and found
├── raw/competitive-content-audit.md ........... 12 players: format, cadence, money, gap; positioning matrix; 5 whitespaces
├── raw/article-formats-and-series.md .......... 10 formats w/ skeletons; Foundations→Tracks→Deep dives; 12-wk calendar; 50-title backlog
└── raw/seo-topic-clusters-and-discoverability.md  E-E-A-T/YMYL; clusters; AI Overviews; prerender; URL tree; JSON-LD template
DOUBLE-META — the hidden curriculum and why myths survive
├── raw/hidden-curriculum-of-nutrition.md ...... labels, cost, food skills, time poverty, study literacy, DSHEA, influencers, DGAC, farm bill → 9-lesson curriculum
└── raw/meta-layers-why-myths-persist-and-foreign-fields.md (part 1) .. incentives shape format; moralization (Rozin); continued-influence; illusory truth
TRIPLE-META — foreign crafts that reframe the editor's job
└── raw/meta-layers-why-myths-persist-and-foreign-fields.md (part 2) .. fact-checking desks (New Yorker, IFCN); learning science (Dunlosky, Mayer); joke structure (Dean); homiletics (Lowry, Craddock); museum labels (Serrell)
```

## Top 10 takeaways (each one line, each linked to a raw file)
1. Nobody occupies high-rigor + high-warmth + culturally specific + no-supplements; that quadrant is Relish's whole positioning — [competitive-content-audit](raw/competitive-content-audit.md).
2. Independence is the brand signal of the most-trusted sources; publish a "how we make money" page and contractual no-industry-ties *before* the first sponsored post — [competitive-content-audit](raw/competitive-content-audit.md).
3. Rigid skeletons (Cochrane PLS, Examine's Our Take / Study Type / Results / Big Picture) are what make a library skimmable; adopt ten fixed formats and never improvise section order — [article-formats-and-series](raw/article-formats-and-series.md).
4. Sequence the first 12 weeks as a Foundations spine (2 articles + 1 recipe/week) so every newsletter has a read → cook arc; 50 titled articles are ready in the backlog — [article-formats-and-series](raw/article-formats-and-series.md).
5. Nutrition literacy is mostly institutional literacy: labels, cost, time, study methods, DSHEA, FTC, DGAC and the farm bill; teach it as a numbered 9-lesson curriculum, each ending in a household skill — [hidden-curriculum-of-nutrition](raw/hidden-curriculum-of-nutrition.md).
6. Recipes are the only format readers execute the same day and culinary-medicine RCTs move HbA1c and BP; make the recipe the article (recipe first, reasons beside it, no ad-driven intro) — [recipes-and-food-content](raw/recipes-and-food-content.md).
7. South Asian staples have real lab data (IFCT 2017: ragi 364 mg Ca/100 g; bajra 6.4 mg Fe) and honest grades (hibiscus 3/5, turmeric-as-therapy 1/5); grading them is a differentiator no competitor has — [recipes-and-food-content](raw/recipes-and-food-content.md).
8. Open rates are broken (Apple MPP); design the email for clicks and replies, cap at 2 sends/week, lead with a 150-word letter from Diya, and meet Gmail/Yahoo's SPF/DKIM/DMARC + one-click-unsubscribe rules on day one — [newsletter-content-design](raw/newsletter-content-design.md).
9. AI Overviews halve clicks and AI crawlers never run JS; prerender every route (Vike) and emit Article/MedicalWebPage JSON-LD with author, reviewedBy, lastReviewed before writing twenty more articles — [seo-topic-clusters-and-discoverability](raw/seo-topic-clusters-and-discoverability.md).
10. A myth-bust is structurally a joke and a sermon: state the reader's belief fairly (setup/Oops), disturb it, resolve with graded evidence (punchline/Aha), hand over a Tuesday action; never open with "MYTH:", never use good/bad/clean/cheat food words — [meta-layers](raw/meta-layers-why-myths-persist-and-foreign-fields.md).

## Feature / content / data proposals
| # | Proposal | Type | Effort | Needs from Amit | Raw source |
|---|---|---|---|---|---|
| 1 | Adopt the 12-week calendar and 50-title backlog; write Foundations #1–4 first (calories, carbs, fat, fiber) | content | L | Decision: approve calendar; assign persona voices (or confirm Amit writes all) | article-formats-and-series |
| 2 | Ten fixed article formats + site-wide TL;DR rule (3 bullets, ≤60 words, last bullet = Tuesday action) | process | S | Nothing | article-formats-and-series |
| 3 | Update policy: "Reviewed on" + collapsible changelog + review triggers (new meta-analysis, guideline change, reader flag, 12 months) | policy | S | Decision only | article-formats-and-series |
| 4 | Editorial policy pages: /about/editorial-policy, /about/how-we-make-money, /about/corrections; IFCN-style transparency | policy | S | Decision on sponsorship stance; a physical mailing address for email footer | competitive-audit, meta-layers |
| 5 | "Rechecked" myth template (Oops/Ugh/Aha/Whee/Yeah) and convert the 6 homepage myth cards into indexed /myths/ articles | content | M | Nothing | meta-layers, article-formats |
| 6 | Moral-neutral style rule (ban good/bad/clean/cheat/guilt-free) + one-page fact-check sheet per article, reviewer ≠ author | process | S | Decision: who reviews when personas are fictional (see Gaps) | meta-layers |
| 7 | Foundations 9-lesson hidden-curriculum series + "Label decoder" interactive + 30-food cost-per-nutrient table (USDA FDC + IFCT) | content+data | M | Nothing (public data); optional USDA FDC API key | hidden-curriculum |
| 8 | Recipe-with-reasons template, per-recipe data model, 15 launch recipes; "tested by" line; reader-tester pool of 20 | content+feature | M | Decision: original phone photography vs illustration; whether AI images are ever allowed (recommend: no, or labeled) | recipes-and-food-content |
| 9 | Recipe JSON-LD + cook mode (wake lock), scaling, g/cup toggle; Pinterest Rich Pins for recipes only | feature | M | Pinterest business account (optional) | recipes, seo |
| 10 | Article-triggered newsletter template + 3-email welcome sequence + preference center; metrics = clicks, replies, recipe visits | feature | M | Choose ESP (Buttondown ~$9/mo or Beehiiv free tier); custom sending domain; DNS access for SPF/DKIM/DMARC; physical address | newsletter-content-design |
| 11 | Prerender all routes (Vike/SSG) on Cloudflare Pages; sitemap + canonicals at build; Article/MedicalWebPage JSON-LD with author/reviewedBy/lastReviewed | platform | L | Decision to accept a build-system change; Google Search Console access | seo-topic-clusters |
| 12 | URL tree: /foundations /tracks /myths /recipes /deep-dives /people /glossary /about; breadcrumbs; people pages with sameAs | platform+content | M | Real credentials/links for persona pages (see Gaps) | seo-topic-clusters |
| 13 | Monthly "Who paid for this study?" ledger column (Dr. Lin Wei) + funding line on every cited study | content | S | Nothing | competitive-audit, hidden-curriculum |
| 14 | Retrieval quiz (3 questions) at the end of each Foundations lesson; one worked example per number | feature | S | Nothing | meta-layers |
| 15 | Skip llms.txt; instead write one-sentence quotable answers under each H2 for AI-engine citation | process | S | Nothing | seo-topic-clusters |

## Serendipity log (unexpected connections; what the king should send someone to chase)
- **A myth-bust is a joke.** Greg Dean's setup → target assumption → reinterpretation maps one-to-one onto myth → evidence → "what's true in it." Send someone to 08-adjacent-fields to test whether humor-structured corrections beat plain corrections (no nutrition study found; a cheap A/B on the /myths/ hub could be the first).
- **Craddock's inductive sermon is the anti-listicle.** The "MYTH: / FACT:" format announces the conclusion first, which the Debunking Handbook says entrenches the myth via repetition. The homiletic and the cognitive-science literatures agree from opposite directions. Chase: 03-coaching for how inductive framing changes behavior, not just belief.
- **Moralized food is the coaching obstacle.** Rozin's moralization work suggests most "myths" are identity claims. If so, coaching outcomes may depend more on de-moralizing (ghee, rice, "clean") than on facts. Chase: 05-equity-culture for the South Asian moral map of food.
- **Food skills > cooking skills.** A national survey found planning/budgeting predicts diet quality better than knife confidence. That reframes the recipe program as a *planning* product (weekly plan + shopping list) with recipes as leaves. Chase: 01-product-ux.
- **Fact-checking desks already solved "reviewed by."** IFCN's 31 criteria and annual re-certification are a ready-made editorial-policy template that no nutrition site uses. Chase: 10-business-legal for whether a small site can credibly self-certify.
- **AI Overviews turn search into a citation channel.** If 1% of AIO readers click sources, being *quoted correctly* matters more than ranking. Chase: 09-innovation-frontier for "design for being quoted" (crisp claim sentences, machine-readable grades).
- **India's front-of-pack label fight is a live story.** FSSAI stalled, the Supreme Court ordered implementation; a Relish explainer could be the only warm, evidence-graded English coverage aimed at diaspora shoppers. Chase: 05-equity-culture.

## Gaps (what we did not get to)
- **No workers ran.** All seven raw files are queen-authored from direct web research; depth per subtopic is ~60% of what six parallel workers would have produced. Specific holes: NYT Well's current format; Examine+ price (403); Substack subscriber counts for Dr. Idz / Layne Norton / Sigma; Loops pricing; Serrell's exact word counts (paywalled).
- **The persona problem.** Every proposal that says "reviewer ≠ author" or "credentials on /people/ pages" collides with the fact that Diya, Dr. Anjali Mehra, Marcus Okonkwo and Dr. Lin Wei are personas. E-E-A-T, YMYL raters and IFCN transparency all assume real, verifiable humans. This is the single biggest editorial decision Amit must make: recruit real contributors/reviewers, disclose the personas as editorial voices with a real person behind each, or accept that YMYL ranking and medical-review claims are off the table. Not resolved here; flagged to the king.
- No controlled evidence found for: plain-text vs designed email in health; two-views/steelman formats in consumer science; "jump to recipe" on engagement; humor-structured debunks. All are proposed as cheap A/Bs once analytics exist.
- Did not audit YouTube/Instagram creators in the South Asian nutrition space (e.g., Indian dietitian creators) — a likely direct-competitor set for the diaspora reader.
- Did not cost the 12-week calendar in hours; at ~2,000 words + citations per article, two articles and one tested recipe per week is roughly 25–35 hours/week for one writer.
