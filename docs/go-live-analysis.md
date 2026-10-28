# Go-live analysis (2026-10-28)

Sources: a read-only audit of the repo (this session), `research/16-go-live/b-landscape-and-levers/README.md`
(prior platforms, blockers, lifestyle levers; ~35 fetches), and `research/17-audiences/*` (cooking life, side
quests, meta). Everything below is either a file:line in this repo or a cited finding in those READMEs.

## 1. Must fix before the public can see it
1. **Nothing new is on `main`.** Articles, finder, story, chat, audience pages and games live only in the working tree
   of `feat/nutrient-atlas` (100+ uncommitted files). Production builds from `main`. Commit, PR, merge, and move the
   Cloudflare project, domain and keys to Diya's accounts (`docs/HANDOFF-TO-DIYA.md` §1–4 are all unchecked).
2. **Fake social proof is still on the homepage:** "438 articles", "27 vetted contributors" (`src/home-part1.jsx:80-81`),
   three testimonials and invented credentialed experts with a "Verified" badge (`src/home-part2.jsx:123-156`), and
   credentials nobody holds in `src/creator.jsx`, `src/article.jsx`, `src/config/*.js`. FTC exposure (ONE-PAGER F-07).
   Also: `src/config/strength.js` step 03 recommends creatine, whey and vitamin D3 (breaks the no-supplements rule).
3. **No privacy policy, terms, medical disclaimer or accessibility page**; every footer link is `href="#"`
   (`src/home-part2.jsx:191-210`). The site collects emails (Notion) and sends chat text to Groq.
4. **Signup doesn't work yet**: `/api/subscribe` returns 503 until the Notion and Resend keys exist.
5. **Coaching has no door**: the "free consultation" CTA points at a section of fake testimonials; no booking link,
   no payment. Diya needs a real booking link (and, before any paid tier, a cancel-anytime, fixed-term cohort).
6. **No 404 route** (`src/App.jsx` has no `path="*"`), and the SPA serves an empty `index.html` to search engines:
   no description, Open Graph tags, sitemap or robots.txt (ONE-PAGER F-06).

## 2. What stops a first-time visitor getting started tonight
- **The homepage doesn't lead anywhere new.** "Join free" has no handler, the quiz chips set state nothing reads, the
  nav lists only on-page sections, and the "Latest" card opens the old hard-coded article with fake credentials.
  Fix: put the finder ("What brings you to Relish?") and "Find your corner" (`/for`) in the hero, and link /articles.
- **Too many doors, no first step.** 230+ articles is a library, not a start. The audience pages (`/for/:id`) now
  give each reader one page in their own words; the homepage should send people there.
- **Nothing to come back to.** No reading list or account; only this-device storage. A "saved" list (localStorage
  first, F-16) and the newsletter are the return path.
- **Body-data screens lack a disclaimer** (atlas QuickStart asks weight/height; ONE-PAGER B9).
- **Ranked real-life blockers** (research/16 "Blockers"): time and tiredness first, then money (price is the #2 food
  driver after taste), then family dynamics (refusing food offends; women do the cooking; elders' advice outweighs
  doctors'), then stress. Skill was only 7%. Relish now answers these with the rescue shelf, budget pieces, the
  ordering-out tool, kitchen-life pieces and the family articles.

## 3. Who tried this before (research/16 "Prior attempts")
| Platform | Got right | Got wrong |
|---|---|---|
| Noom | Psychology of "why you eat" as the product | $62M class action over auto-renewing "risk-free" trials; "not a diet" on a calorie goal; mostly company-funded, short studies |
| WW | Community, meetings | Chapter 11 (May 2025): points/calorie counting and GLP-1 shift |
| MyFitnessPal | Huge food database | 73% of ED patients who used it said it contributed (Levinson 2017) |
| Zoe, Lumen | Science brand, hands-on gadgets | Personalisation the evidence can't carry; churn; cost cuts |
| HealthifyMe | Indian food data | Became a GLP-1 drug channel |
| Precision Nutrition | Year-long fixed cohorts, habit-based | Content mainly a funnel for coach certification |
| Examine | Independent, no ads or sponsors | Cold, supplement-centred, price cuts to fight churn |
| Headspace | Short, warm, repeatable content | Layoffs; subscription content leaks |
Cross-cutting: health apps lose ~43% of users (Meyerowitz-Katz 2020), and access to a real human is what helps.

**Lessons:** cancelling as easy as signing up; never fake "not a diet"; free library as the funnel and a human
(Diya) as the paid layer; sell the plate, not a gadget or pill; count everyone who started when reporting outcomes.

## 4. Beyond nutrition: the levers that make the 7 pm choice easy (research/16 "Big-picture levers")
Ranked by evidence: sleep (short sleep raises intake; one trial cut intake by extending sleep), portion and serving
size, habit by repetition in the same context (~2 months, not 21 days), planning and stocking, food insecurity and
time poverty, cooking skill (confidence, not weight), household support; "nudges" for food mostly vanish after
publication-bias correction. Round 4 added the sleep, side-quest (movement you love), kitchen-life, mindset and
ordering-out shelves for exactly these.

## 5. Suggested order
1. Truth pass (remove fake proof, fix strength.js), policy pages, 404, meta tags. 2. Merge to `main`, move accounts.
3. Homepage hero → finder + `/for` + `/articles`. 4. Keys: Notion/Resend signup, booking link. 5. Evidence-auditor
on rounds 3–4 food-safety, drug and gene pieces. 6. Reading list, analytics (Cloudflare Web Analytics), prerender.

## 6. Gaps against the three goals (2026-10-28, after the arcade and Future You)
**Goal 1: reliable answers that change someone's week, straight from the site or via a chatbot**
- Chatbots and search can't read us: every URL serves an empty shell. Prerender the articles with JSON-LD
  (`Article`, `citation`, `dateModified`) and add `/llms.txt` listing the library, so a ChatGPT/Perplexity answer can quote
  and link Relish. This is the single biggest gap for "asking a chatbot".
- One-tap "put it in my week" on every article: an .ics or Google Calendar button on each takeaway (the code exists in
  `src/you/plan.js`), not only on `/you`.
- Show freshness and certainty on each article (last reviewed, certainty + effect) so a reader knows what to trust.
- Close the loop: the Tuesday email should carry the reader's own plan back to them (needs the newsletter keys).

**Goal 2: feeling the need for a coach like Diya**
- There is still no booking link, no price, no "what a first session looks like", and no photo or voice of Diya. The
  CTA points at the homepage sign-up. That is the conversion blocker.
- Put Diya where self-serve visibly runs out: a "tight" Future You verdict, a lapse article, a safety card that isn't a
  crisis, the third replay of a game. Today she appears at the end of pages, after the moment has passed.
- Real proof, collected with consent (no testimonials until then; FTC rule).

**Goal 3: fun**
- Real art: voxel food sprites (the slot exists; Gemini was blocked this session), sound design beyond the synth blips.
- Shareable moments: a sticker-book or Future You card as an image to send; "challenge a friend" links that replay
  the same seeded board (no accounts, no leaderboard).
- A new puzzle each week (not a streak: nothing is lost by missing one), and games linked from the articles they teach.
