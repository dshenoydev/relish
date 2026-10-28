# d-voices: one article, several voices?

Queen: d-voices, part of `research/15-attention-and-voice`. Date: 2026-10-28. Raw fetch log: [raw/notes.md](raw/notes.md).
The question as I read it: should one article come in different voices or tones for different readers (by age and
goal), and if so, how? Which voices must be switched off for sensitive topics, and should Relish ask the reader or
give them a toggle?

## Summary

- **Yes, but keep it small, and do not expect it to change behaviour much.** Tailoring works, but the effect is small:
  r = .074 across 57 print studies (Noar 2007), and web tailoring also beats non-tailored (Lustria 2013). Humor has an
  effect too, also small (r = .13 overall, .23 on knowledge, .09 on intent; Walter 2018). A voice mostly helps people
  *read* the article (Hawkins 2008 calls this the "cognitive preconditions" goal). What changes behaviour is
  *content matching* to the reader's goal, stage and culture, and that is already the job of the finder and the
  persona shelves.
- **What readers actually ask for is a different format, not different facts.** Across markets, 27% want article
  summaries and 24% want translations. More people want the format and style changed than want the choice of
  stories changed. Adapting text to reading level is the most popular option in India (Reuters DNR 2025). Two
  voices meet this directly: a short one and a plain-language one.
- **Older readers need plain language and bigger type.** That means a 19 px font (not 16) when many readers are
  older, repeating the gist, and less text overall (health.gov; CDC). This is an accessibility feature first and a
  tone second.
- **Humor works best moderate and tied to the point** (the effect is an inverted U, and related humor works best
  for involved readers). Warmth is judged before competence (Fiske 2007), so every voice must keep both.
- **Safety overrides voice.** Beat's media guidelines warn against numbers (weights, amounts eaten) and against
  coverage that trivialises. Suicide guidance warns of contagion and asks for signposting to help. So humor and
  clipped directness are switched off on eating-disorder, grief, crisis and food-money pages. Safety lines,
  referral lines and the lapse ≠ relapse script are fixed text in every voice.
- **Do both: ask once, then offer a toggle.** Ask one optional, skippable question with the default already
  picked. Keep a toggle on every article. Never pick a voice from age automatically: Netto 2010 says to allow for
  different levels of cultural identification, and the only evidence on choice versus automatic tailoring is weak
  (one conference paper).
- **Proposed set (5):** **Didi** (default), **Quick**, **Easy read**, **Playful**, **Deep dive**. Ship Didi and Easy
  read first.

## Findings

| Claim | Evidence | Source URL | Strength |
|---|---|---|---|
| Tailored print beats non-tailored print, but the effect is small | 57 studies, N = 58,454; mean r = .074. Moderators include the theoretical concepts tailored on and whether demographics or behaviour were tailored | https://doi.org/10.1037/0033-2909.133.4.673 (read via [Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:%2210.1037/0033-2909.133.4.673%22&resultType=core&format=json)) | Strong (meta-analysis) |
| Web-delivered tailoring beats control at posttest and follow-up | 40 studies, N = 20,180; no publication bias. Exact d values UNRESOLVED (secondary only) | https://doi.org/10.1080/10810730.2013.768727 | Strong (meta-analysis); size UNRESOLVED |
| Tailoring has two goals (get the message processed; shift behavioural determinants) and three strategies (personalization, feedback, content matching); results "generally positive but not consistently so" | Conceptual review | https://doi.org/10.1093/her/cyn004 | Moderate (framework) |
| A voice is mostly "personalization for processing"; behaviour change comes from content matched to goal or stage | Inference from Hawkins 2008 plus Noar 2007 moderators | as above | Inference |
| Culturally appropriate programs work better; cultural *tailoring* (to the individual) extends group targeting | Review with a worked program | https://doi.org/10.1177/1090198102251021 | Moderate |
| Adapting for Pakistani and Indian communities: match communication to language and information preferences, work with religious and cultural values, and **allow for different levels of cultural identification** | Systematic review, 17 studies, meta-ethnography; principles not yet tested | https://doi.org/10.1093/heapro/daq012 | Moderate |
| Humor helps persuasion slightly: r = .13 overall; knowledge .23, attitudes .12, intent .09 | 89 studies | https://academic.oup.com/hcr/article/44/4/343/5073145 | Strong (meta-analysis) |
| Moderate humor beats heavy humor (inverted U); humor related to the message works better for involved readers | Same meta-analysis | as above | Strong |
| Warmth is judged before competence; being high on both draws positive reactions, a mixed profile draws ambivalence | Review | https://doi.org/10.1016/j.tics.2006.11.005 | Strong (review), indirect for text |
| A "Simple" edition drifts: Simple English Wikipedia reads more easily than English but is still not simple enough for its target readers | Flesch scores on the whole corpus | https://www.firstmonday.org/ojs/index.php/fm/article/view/3916 | Moderate |
| Readers want format and style personalised (summaries 27%, translations 24%) more than story selection; reading-level adaptation is the top option in India; younger readers are keener | Multi-country survey | https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2025/dnr-executive-summary | Strong (survey) |
| Web type of at least 16 px; 19 px when many readers are older | Federal guidance | https://odphp.health.gov/healthliteracyonline/2016/display/section-3-3/ | Guidance |
| For older adults: repeat the essentials, focus on the gist, plain language, less text, high contrast | Federal guidance | https://www.cdc.gov/health-literacy/php/older-adults/understanding-challenges.html | Guidance |
| ED coverage: avoid specific weights and "amounts eaten"; avoid trivialising; signpost help | Charity media guidelines | https://beateatingdisorders.org.uk/media-centre/media-guidelines | Guidance (expert consensus) |
| Suicide coverage can cause contagion or encourage help-seeking; naming novel methods raises their use | Safe-messaging guidance | https://www.save.org/media/media-recommendations/ ; https://www.samaritans.org/about-samaritans/media-guidelines/ | Guidance |
| Choice vs auto-tailoring: agency mattered for power users, automatic tailoring for non-power users; no main effect | One 2006 conference paper, seen as a listing only | https://www.bellisario.psu.edu/medialab/research-article/is-it-tailoring-or-is-it-agency | Weak |
| Gen Z prefers humor and authenticity | No survey read | UNRESOLVED | UNRESOLVED |
| Product tone modes (Duolingo, Headspace, BBC reading level, NYT audio) | Not fetched | UNRESOLVED | UNRESOLVED |
| "Smart brevity" improves comprehension | No evidence read; treat it as a style choice | UNRESOLVED | UNRESOLVED |

## Proposed voices

**What never changes in any voice:** the claims and their order, every number, every citation, the recipe or food
list, the safety blocks from `src/content/safety.json`, the referral line, the lapse ≠ relapse script, and the
community blocks from `src/content/community.json`. A voice changes only sentence length, word choice, humor,
analogies and how much text there is. No voice uses "clean / cheat / detox / guilt-free" or makes any calorie,
weight or streak reference.

Source step (Didi, today): *"Step one: the next decent meal. Not a make-up meal, not a skipped one. A protein, a
plant, something filling you actually like."*

### 1. Didi (default): "Like your older sister"
- **For:** everyone, ages 18 to 60+, all goals. This is the fallback and the only voice on locked pages. Covers
  P-G1, P-G13, P-F3, P-H1, P-W10, P-L10 and most other personas.
- **Rules:** sentences of 8 to 18 words, fragments allowed. Grade 7 to 8. Humor 1 (dry, one aside at most per
  section). Directness 2. Analogies from the home kitchen and family table (dal, roti, tiffin, the aunty at the
  wedding), with a "what grandma got right" frame rather than mockery (P-H11).
- **Sample:** "Step one: the next decent meal. Not a make-up meal, not a skipped one. A protein, a plant, something
  filling you actually like."

### 2. Quick: "Just the steps"
- **For:** ages 22 to 50, busy readers who know the topic: P-W1, P-W2, P-W4, P-F1, P-G2, P-G3.
- **Rules:** 12 words or fewer per sentence. Lead with the action. Bullets beat paragraphs; about 50 to 60% of
  Didi's length. Grade 6 to 7. Humor 0. Directness 3 (imperatives). Analogies: none. "Why" links open the Didi text.
- **Sample:** "Step one: eat your next normal meal. Don't skip it. Don't shrink it to make up. Protein, a plant,
  something filling you like."

### 3. Easy read: "Plain words, bigger type"
- **For:** ages 60+ and anyone who wants simpler English: P-L11, P-L12, P-F5 (sent to a parent), P-F7, P-F9,
  P-G15, P-L1 and P-L13 read by parents. This also answers the reading-level demand in India.
- **Rules:** 15 words or fewer per sentence, one idea per sentence. Grade 5 to 6. Type at least 19 px, line height
  1.5 or more, high contrast. Repeat the key point at the end of each section. Humor 0. Directness 2 (clear and
  kind, not bossy). Every food is named concretely (say "dal or eggs", not "a protein"). Analogies: only familiar
  foods. Define any word longer than three syllables, or drop it.
- **Sample:** "Step one: eat your next meal as usual. Do not skip it. Do not eat less to make up for before. Put
  three things on your plate. Some protein, like dal, paneer or eggs. Some vegetables. And something filling you
  enjoy, like rice or roti. That is all for step one: just the next meal."

### 4. Playful: "With a wink"
- **For:** ages 18 to 30, students and new grads living alone: P-L2, P-H2, P-W6, P-F1. Not offered as a default
  to under-18s. Teens get Didi unless they choose otherwise.
- **Rules:** sentences of 6 to 16 words. Grade 6 to 7. Humor 2 at most (the inverted U: never 3), and always
  about the situation, never about bodies, weight, the reader or a culture. Directness 2. Analogies from student
  life, group chats, cricket and Bollywood, and the hostel kitchen. One joke per step at most, and it must carry
  the point (related humor).
- **Sample:** "Step one: the next meal. Just the next one. Not a penance plate, not a skip to 'balance the
  books'. Dal, some sabzi, a roti you're actually happy about. That's the whole trick."

### 5. Deep dive: "Show me the science"
- **For:** ages 25 to 65, readers who check sources: P-F2, P-G16, P-W2, P-G8, P-G6.
- **Rules:** sentences of 15 to 28 words. Grade 10 to 12. Humor 0 to 1. Directness 1 (explains, then advises).
  Inline citations and study type ("in a 2007 meta-analysis of 57 trials…"), plus a confidence label per claim.
  Analogies from mechanism and physiology. It may *add* explanation drawn only from sources already cited in the
  article. It may not add new claims.
- **Sample:** "Step one: eat the next ordinary meal, at its ordinary size. Skipping or shrinking it to compensate
  for the last one is the pattern this article argues against [cite the article's existing source for this; if
  there is none, UNRESOLVED]. A protein source, a vegetable or fruit, and a filling starch you enjoy make a meal
  you can repeat."

**Rollout order:** Didi (exists) → Easy read (accessibility, older readers, India) → Quick → Playful → Deep dive.
Each variant is written once, reviewed by a human, and stored next to the canonical JSON. Variants are never
generated at read time. A check script must confirm that the claim IDs, numbers, citations and safety blocks are
identical across variants, and that each variant meets its reading-grade band (watch for Simple-Wikipedia-style
drift).

## Safety rules for voices

| Page type | Allowed voices | Rules |
|---|---|---|
| Eating disorder, ED recovery (P-G12), anything that raises the ED help card | **Didi (gentle) or Easy read only** | Humor 0. No numbers: no weights, grams, calories or "amounts eaten" (Beat). No Quick (clipped imperatives read as rules). No Deep dive (numbers-heavy). Help signposting at the top and bottom. |
| Crisis or self-harm phrases, grief, bereavement | **Didi (gentle) or Easy read only** | Humor 0, directness 1. No method detail. Signpost help (SAVE, Samaritans). The safety card from `safety.json` comes first, unchanged. |
| Food money or food insecurity (P-H4) | Didi, Easy read, Quick | **Playful blocked** (trivialising risk). No framing that blames the reader for cost. Deep dive allowed if it adds no cost-shaming. |
| Medical (pregnancy P-L4, diabetes medication P-G7, GLP-1 P-G4/G5) | All except Playful on the caveat blocks | Medication and referral lines are fixed text. Humor 0 inside caveats. |
| Fat-loss / lean, and the "back-on-track" rescue shelf | All five | The lapse ≠ relapse script and referral line are fixed. Playful is capped at humor 1 and never jokes about the eating itself. |
| Under-18 readers (P-L1, P-L13) | Didi default, any by choice | No goal-lean content in any voice. Do not nudge toward Playful. |

"Gentle" here means Didi with humor set to 0 and directness to 1. It is a lock state, not a sixth choice. Locked
pages show a one-line note: "This one is only in our gentle voice." When the reader leaves the page, their chosen
voice comes back.

## Ask vs toggle

**Both, and lightly.**
1. **Ask once, optionally.** Add one line to the existing "I'm coming to Relish because…" finder: "How do you like
   your advice?", with five chips. Didi is preselected and "Skip" is always visible. Never ask age to choose a
   voice. Never assume a "South Asian voice" from a name or location (Netto's principle 5).
2. **Toggle on every article**, in the header next to the reading controls. Store the choice per viewer (wrapped
   localStorage, so a missing value falls back to Didi). Switching keeps the reader's scroll position, because
   the claims are identical.
3. **Why both:** readers want format and style changed (DNR 2025). The only evidence on choice versus automatic
   tailoring is weak (Marathe 2006): agency appeals to power users, and newcomers do fine with a good default. So
   offer a strong default, cheap choice, and no automatic profiling.
4. **Measure** (privacy-light): share of readers who switch, which voices they pick, and scroll depth by voice.
   Effects of tailoring are small (r ≈ .07 to .13), so treat this as a reading-comfort feature, not a growth lever.

## Sources

All of these were fetched and read for this file, except where marked. The detail for each is in
[raw/notes.md](raw/notes.md).

1. Noar SM, Benac CN, Harris MS. Does tailoring matter? Psychol Bull 2007;133(4):673-693. https://doi.org/10.1037/0033-2909.133.4.673
2. Lustria MLA, Noar SM, Cortese J, et al. A meta-analysis of web-delivered tailored health behavior change interventions. J Health Commun 2013;18(9):1039-1069. https://doi.org/10.1080/10810730.2013.768727 (effect sizes UNRESOLVED)
3. Hawkins RP, Kreuter M, Resnicow K, Fishbein M, Dijkstra A. Understanding tailoring in communicating about health. Health Educ Res 2008;23(3):454-466. https://doi.org/10.1093/her/cyn004
4. Kreuter MW, Lukwago SN, Bucholtz RD, Clark EM, Sanders-Thompson V. Achieving cultural appropriateness in health promotion programs. Health Educ Behav 2003;30(2):133-146. https://doi.org/10.1177/1090198102251021
5. Netto G, Bhopal R, Lederle N, Khatoon J, Jackson A. How can health promotion interventions be adapted for minority ethnic communities? Health Promot Int 2010;25(2):248-257. https://doi.org/10.1093/heapro/daq012
6. Walter N, Cody MJ, Xu LZ, Murphy ST. A priest, a rabbi, and a minister walk into a bar: a meta-analysis of humor effects on persuasion. Hum Commun Res 2018;44(4):343-373. https://academic.oup.com/hcr/article/44/4/343/5073145
7. Fiske ST, Cuddy AJC, Glick P. Universal dimensions of social cognition: warmth and competence. Trends Cogn Sci 2007;11(2):77-83. https://doi.org/10.1016/j.tics.2006.11.005
8. Lucassen T, Dijkstra R, Schraagen JM. Readability of Wikipedia. First Monday 2012;17(9). https://www.firstmonday.org/ojs/index.php/fm/article/view/3916
9. Reuters Institute. Digital News Report 2025, executive summary. https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2025/dnr-executive-summary (2024 edition also read: https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2024/dnr-executive-summary)
10. ODPHP. Health Literacy Online, section 3.3. https://odphp.health.gov/healthliteracyonline/2016/display/section-3-3/
11. CDC. Older adults: understanding challenges. https://www.cdc.gov/health-literacy/php/older-adults/understanding-challenges.html
12. Beat. Media guidelines. https://beateatingdisorders.org.uk/media-centre/media-guidelines
13. SAVE. Media recommendations on suicide. https://www.save.org/media/media-recommendations/
14. Samaritans. Media guidelines. https://www.samaritans.org/about-samaritans/media-guidelines/
15. Marathe S. Is it tailoring or is it agency? AEJMC 2006 (seen as a listing only, weak). https://www.bellisario.psu.edu/medialab/research-article/is-it-tailoring-or-is-it-agency

UNRESOLVED (asked for, not verified): Gen Z and teen humor or authenticity surveys (Pew, AARP); product tone
modes (Duolingo, Headspace, BBC reading level, NYT/Apple audio); the Academy for Eating Disorders and NEDA
guidelines (NEDA returned 403/410); the Sundar & Marathe 2010 HCR paper; "smart brevity" evidence.
