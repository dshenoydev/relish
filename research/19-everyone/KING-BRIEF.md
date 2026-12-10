# Round 5: something for everyone (king brief, 2026-11-15)

## Why
Amit tested the finder: "I want to feel better" and "I want to eat healthier" match nothing (`node
scripts/articles/why.mjs "<query>"` → `best: (none)`). Earlier persona rounds (`research/12-personas`, `13-gap-sweep`,
`14-off-the-rails`, `17-audiences`) were South Asian-first and goal-led. His ask: "Enumerate every possible persona,
every possible use case [ethnic, racial, age, ability, whatever], and then make sure that we have a few articles for
each nuanced use case, because context matters. There should be something for everyone at Relish." New articles
follow the same principles and design as the existing 240 (schema, beats, skim, voices, sources).

## Context every agent needs
- Relish: evidence-first whole-foods nutrition library, South Asian-first but for everyone; voice "advice from your
  older sister, the one who reads". Diya owns it, Amit operates. Repo: D:\Users\ashenoy00000\PycharmProjects\relish.
- Read first: `research/PROTOCOL.md` (raw-file format), `research/12-personas/README.md` and the persona tables in
  `research/13-gap-sweep/*/README.md`, `research/14-off-the-rails/*/README.md`, `research/17-audiences/*/README.md`
  (≈200 personas already exist, so don't re-propose them), `docs/articles-writer-brief.md` (what an article is), and
  `src/articles/catalog.json` (every existing slug, title, kind, intents). Check coverage with
  `node scripts/articles/why.mjs "<a phrase this person would type>"` (shows what the finder returns today).
- Hard rules: real sources only, fetched and read this session (else write UNRESOLVED); no supplements; no calorie
  counters, streaks, weight graphs, before/after; no clean/cheat/detox/guilt-free; weight-neutral by default; never
  stereotype a group (describe foodways and barriers people report, cite them, and say how varied the group is);
  prefer sources from the community itself (community health orgs, culturally specific dietary guidance, studies led
  with the community). Do-not-cite: Tian 2018 JPSP, Storhaug 2017, any Wansink paper (`research/00-king/do-not-cite.json`).
  No celebrity names; personas are internal composites (no names).
- Write ONLY inside your own folder `research/19-everyone/<queen>/`. No edits elsewhere, no git commits.
- **Do not spawn subagents.** Do the work yourself (the session agent cap is shared). Keep machine load modest.
- Never write regex or backslash code through a shell heredoc or `node -e`; use the Write tool for files.

## What each queen README must contain (exact sections, so the king can merge them)
1. `## Summary` (5 sentences).
2. `## Persona enumeration`: table `ID | persona | situation / use case | why it's real (cited) | served today by
   (existing slugs, or "nothing") | gap (none / thin / missing)`. Be exhaustive within your domain: enumerate, then
   mark coverage honestly. IDs use your prefix (below), numbered 1.., e.g. `P-I12`.
3. `## Proposed new articles`: only for personas marked thin or missing. Aim for 2–3 articles per real nuanced use
   case where one wouldn't serve it, but merge cases that share one honest answer. One row each:
   `slug | title (≤6 words, sister voice) | kind (one of the kinds already in catalog.json) | months (1–12 list or
   "any") | personas | the practical promise (1 line) | 3–6 verified sources (title + URL)`. Practical > theoretical.
4. `## Search lexicon`: a fenced JSON block `{ "<topic>": { "phrases": [...], "words": [...], "articles":
   ["existing-or-proposed-slug", ...] } }`. Phrases are what a real person types, lowercase: plain wishes ("i want to
   feel better"), slang, typos, code-mixing (Spanish, Tagalog, AAVE, Hinglish, Arabic, Yiddish… as relevant),
   questions. 15+ phrases per topic.
5. `## Safety notes`: phrases that must route to safety-first content (crisis, eating disorder, medical red flags,
   food insecurity). Note any group-specific services worth adding to `src/content/safety.json` (verified URLs).
6. `## Sources` (all fetched).
Raw notes, one file per sub-area, in `research/19-everyone/<queen>/raw/<slug>.md` (PROTOCOL format).

## Queens (prefixes are new; don't reuse W L G H F A U S Q K E D C X Y Z)
- **Queen I, identity, culture and faith** (`i-identity`, prefix `P-I`): race and ethnicity beyond South Asian:
  Black American, Caribbean, West/East African and African immigrants, Mexican/Central/South American and other
  Latino, East Asian (Chinese, Korean, Japanese), Southeast Asian (Filipino, Vietnamese, Thai, Indonesian), Middle
  Eastern/Arab/Persian/Turkish, Native American/First Nations/Alaska Native, Pacific Islander and Native Hawaiian,
  white rural/Appalachian/Midwest, Eastern European, mixed-heritage households; South Asian subgroups not yet served.
  Faith: Christian Lent and Orthodox fasts, Jewish kashrut, Yom Kippur and Passover, Sikh langar, Buddhist
  vegetarianism, Seventh-day Adventist, LDS, Rastafari ital, Baha'i fast; secular/vegan ethics. Topics: heritage
  food as healthy (not "fix your culture"), genetics myths (lactase, ALDH2 flush), the same health guidance in
  their own kitchen, family pressure, language access.
- **Queen B, bodies and ability** (`b-bodies`, prefix `P-B`): wheelchair users, limited hand strength or one hand,
  blind and low-vision cooks, Deaf, autistic adults and sensory eating, ARFID, ADHD (if thin), intellectual
  disability and supported living, chronic fatigue/ME, long COVID, POTS, EDS, arthritis, MS, Parkinson's, stroke
  recovery, dysphagia, dementia, chronic kidney disease, cancer treatment and survivorship, ostomy, transplant,
  celiac/allergy (if thin), larger bodies seeking care without weight talk, very small appetites, mental illness
  and medication-related appetite change (antipsychotics, lithium, SSRIs), bipolar, schizophrenia, depression.
- **Queen T, ages, genders and relationships** (`t-ages`, prefix `P-T`): every age: parents of young kids, tweens,
  teens (girls, boys, athletes, picky, vegetarian teens), 18–24, 25–34, 35–49, 50–64, 65–79, 80+, 90+; men who never
  cooked, women at each stage (if thin), trans and nonbinary people (HRT and appetite/muscle, gender-affirming
  framing), gay and bisexual men's body pressure, lesbian and queer women, intersex; single, couples cooking for
  two, new parents, empty nesters, widowed, divorced, grandparents raising grandkids, blended families, living with
  roommates, adult children living with parents.
- **Queen R, circumstances and resources** (`r-resources`, prefix `P-R`): unhoused and in shelters, motel/hotel
  rooms with no kitchen, food deserts and rural distance, food pantry and SNAP/WIC users (if thin), people who fear
  using benefits (immigration status), refugees, incarcerated and re-entry, military and veterans, farmworkers,
  truck drivers, nurses and 12-hour shifts, gig drivers, restaurant workers, teachers, construction and outdoor
  heat workers, pro/college athletes, students on meal plans (if thin), digital nomads, people working 2–3 jobs,
  people with no time, people in extreme heat or cold, disaster and power-outage weeks, very high earners with
  chefs/ordering only, people who hate cooking.
- **Queen V, vague first-contact wishes and question categories** (`v-vague`, prefix `P-V`): the user's own example:
  "i want to feel better", "i want to eat healthier", "have more energy", "be healthy", "where do i start", "fix my
  diet", "i feel gross", "stop eating junk", "doctor told me to eat better", "i want to live longer", "i'm bored of
  my food", "i want to cook more", "help". Map every broad question CATEGORY people bring (feelings, energy, mood,
  digestion, skin, sleep, money, time, family, curiosity, a diagnosis, a life event, a news story, a social-media
  claim) and which have no landing article. Run `why.mjs` on 100+ realistic generic queries and report every miss.
  Propose the starter articles a vague visitor needs (honest answers to "eat healthier": what actually matters
  most, a first week, by situation) and the lexicon that routes vague words to them. Also propose finder rules
  for vague queries (a fallback to starter articles instead of `(none)`).

## Final report from each queen to the king
15 lines: counts (personas, gaps, articles proposed, lexicon phrases), the 5 most important gaps, file list.
