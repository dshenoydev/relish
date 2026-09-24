---
title: What game design teaches a health product — progression, onboarding, juice, and the mechanics to refuse
queen: 08-adjacent-fields
worker: game-design
date: 2026-09-23
topic_tags: [progression, onboarding, game-feel, streaks, dark-patterns, kishotenketsu, session-zero, cozy-games, retention-ethics]
meta_level: triple-meta
relish_relevance: high
confidence: medium
sources_count: 12
---

## Summary (5 sentences max)
Games are the most-tested engagement machinery humans have built, and the field has also produced the sharpest critique of that machinery — so the borrow/refuse line can be drawn from the field's own literature. Borrow: teach-by-doing onboarding, four-act (kishōtenketsu) lesson structure, tactile feedback ("juice") for *completed* actions, session-zero expectation setting, and the cozy-game rule of no fail state. Refuse: streaks and any loss-aversion counter, variable-ratio rewards, paid streak repair, and difficulty ramps that gate content behind time. Duolingo's own data reportedly shows leniency about streaks *increases* long-term engagement, which removes the commercial excuse for the harsh version. The proposed Relish progression model is a "run" with a fixed end date, a visible map, and re-entry without penalty.

## Key findings (bulleted, each with an inline source [n])
- **Dark game design patterns** are defined by Zagal, Björk & Lewis (2013) as patterns "used intentionally by a game creator to cause negative experiences for players which are against their best interests and likely to happen without their consent"; their taxonomy includes *temporal* patterns (grinding, playing by appointment), *monetary* (pay-to-skip), and *social capital* (guilt-based social obligations) [1].
- **Gamification's founding definition** is "the use of game design elements in non-game contexts" (Deterding et al. 2011) [2]; Bogost's rejoinder is that corporate gamification is "exploitationware" because it swaps real incentives for fictional ones [3]. The Relish question is whether a mechanic gives the user something real (knowledge, a plan) or a fiction (a badge).
- **Streaks run on loss aversion**: users protect a streak more than they push it; a missed day triggers the abstinence-violation effect and quitting; "streak freeze/repair" monetises that anxiety. Duolingo's own reported experience is that being *lenient* about streak loss increased long-term engagement [4]. Relish can take the retention lesson without the anxiety mechanic.
- **Cozy games** (Project Horseshoe 2017) are defined by safety, abundance and softness; safety means "an absence of danger and risk"; Animal Crossing is the keystone example; **no fail state** is a core property; "responsibility" and "threat" negate coziness [5][6].
- **Kishōtenketsu in level design** (Hayashida, Super Mario 3D World): every level is a four-part showcase — introduce a mechanic, develop it, twist it, conclude with a test that uses everything — in about five minutes, then the mechanic is thrown away [7][8]. It is a lesson-plan format, not just a plot shape.
- **Game feel / juice**: Swink defines game feel as real-time control of virtual objects with interactions emphasised by polish; the "Juice it or lose it" GDC Europe 2012 talk shows how squash, particles and sound make the same action feel alive [9][10]. Juice attached to *completed* actions is feedback; juice attached to *opening the app* is bait.
- **Session zero and safety tools** (TTRPG): Lines (never depicted) and Veils (off-screen) from Ron Edwards 2003; the X-card (John Stavropoulos) lets anyone stop a scene with no explanation; the TTRPG Safety Toolkit (Shaw & Bryant-Monk) collects these [11][12]. Directly transferable to a coaching intake: what topics are off-limits (weighing, calorie counting, "before" photos), and a no-explanation stop signal.

## What Relish should do with this (concrete: feature, article, data, policy, or process)

**BORROW / ADAPT / REFUSE table**

| Mechanic | Verdict | Relish form | Needs from Amit |
|---|---|---|---|
| Teach-by-doing onboarding (Mario 1-1, Portal) | BORROW | First session is a 10-minute "build one plate" exercise, not a form | nothing |
| Kishōtenketsu 4-act structure | BORROW | Template for every protocol step and article: hook → develop → twist (the common mistake / the mixed evidence) → conclude with an action | decision (editorial template) |
| Juice on completed actions | ADAPT | Subtle motion + sound-off-by-default when a step is marked done; none on open/return | nothing |
| Visible map / progress | BORROW | Track map shows all 6 steps from day one (no fog of war); progress is "steps done", never "days in a row" | nothing |
| Cozy no-fail-state | BORROW | Nothing decays, nothing resets, nothing is lost by absence | nothing |
| Session zero / Lines & Veils / X-card | BORROW | Intake asks for Lines (never discuss) and Veils (only if I raise it); a one-tap "pause this topic" in chat | decision |
| Roguelike "run" | ADAPT | A goal track is an 8-week run with a fixed end and a debrief; a bad week is "this run", not "you" | nothing |
| New Game+ | ADAPT | Returning users get "welcome back, nothing expired" and can restart a track with prior answers prefilled | nothing |
| Streaks / daily counters | REFUSE | — | — |
| Variable-ratio rewards, loot, spinners | REFUSE | — | — |
| Paid repair / "spots left" / countdowns | REFUSE | — | — |
| Social guilt (leaderboards, public misses) | REFUSE | — | — |
| Time gates ("unlocks tomorrow") | REFUSE | All library content open always; only coaching is paid | — |

**Proposed progression model for a goal track ("the run")**
1. *Session zero* (free): goal, Lines/Veils, red-flag screen (from the law worker's referral policy), pick the track.
2. *Map*: six steps visible; each step is a kishōtenketsu lesson with one action; "done" is self-declared, editable, never timed.
3. *Weekly debrief* (coaching tier): "what went wrong / what went right" script (from the safety-science worker), no numbers unless the client asked for them in session zero.
4. *End of run* (week 8): a written debrief, an honest "what the evidence says you should expect next", and an offer to run again or stop — with stopping framed as a normal ending, not churn.
5. *Metrics we track* (internal): completion of steps, return after ≥14 days absence, self-reported usefulness — never streak length.
Type: feature spec. Effort M–L (needs a backend/auth). Needs from Amit: decision to adopt; backend choice (Cloudflare D1/KV or Supabase) — an account.

**Article to write**: "Why we will never give you a streak" — publishes the refuse list with sources; it is itself a trust artifact. Effort S. Needs from Amit: nothing.

## Adjacent-field connections (what other domain does this touch?)
- Decision science: streaks are a commitment device; the econ worker's "Eat Better Tomorrow" is the ethical alternative (transparent, self-chosen, escalating).
- Anthropology: a "run" with a fixed end and a debrief is structurally a rite of passage (separation → liminal → incorporation); fasting traditions end with a feast for a reason.
- Safety science: session zero is a pre-program time-out.
- Education: kishōtenketsu ≈ a lesson plan with a built-in misconception ("twist") — pairs with threshold concepts.

## Open questions / what we could not verify
- The Duolingo "leniency increased engagement" claim comes from secondary write-ups of company talks, not a peer-reviewed source; treat as reported, not established.
- No controlled study found comparing a no-streak health app against a streak version on 6-month retention; this is a research gap the king may want to note.
- Whether "juice" (micro-animation) measurably improves completion in health apps specifically — unverified.

## Sources
[1] Zagal, Björk & Lewis — "Dark Patterns in the Design of Games", FDG 2013 — http://www.fdg2013.org/program/papers/paper06_zagal_etal.pdf — (2013, conference paper)
[2] Deterding, Dixon, Khaled & Nacke — "From game design elements to gamefulness: defining 'gamification'", MindTrek 2011 — http://www.rolandhubscher.org/courses/hf765/readings/Deterding_2011.pdf — (2011, conference paper)
[3] Bogost — "Persuasive Games: Exploitationware", Gamasutra/Game Developer — https://www.gamedeveloper.com/design/persuasive-games-exploitationware — (2011, essay)
[4] UX Magazine — "The Psychology of Hot Streak Game Design" (summarises Duolingo streak data and leniency findings) — https://uxmag.com/articles/the-psychology-of-hot-streak-game-design-how-to-keep-players-coming-back-every-day-without-shame — (article, secondary)
[5] Project Horseshoe 2017 — "Cozy Games" report — https://www.projecthorseshoe.com/reports/featured/ph17r3.htm — (2017, industry report)
[6] Wikipedia — Cozy game — https://en.wikipedia.org/wiki/Cozy_game — (background)
[7] Game Developer — "The Structure of Fun: Learning from Super Mario 3D Land's Director" (Hayashida interview) — https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director — (2012, interview)
[8] Game Developer — "The secret to Mario level design" (Mark Brown analysis) — https://www.gamedeveloper.com/design/the-secret-to-i-mario-i-level-design — (2015, analysis)
[9] Wikipedia — Game feel (Swink 2008 definition) — https://en.wikipedia.org/wiki/Game_feel — (background)
[10] Jonasson & Purho — "Juice it or lose it", GDC Europe 2012 — https://www.youtube.com/watch?v=Fy0aCDmgnxg — (2012, talk)
[11] Roll20 blog — "An Introduction to Lines and Veils" — https://blog.roll20.net/posts/guest-blog-an-introduction-to-lines-and-veils/ — (guide)
[12] Sly Flourish — "D&D Safety Tools" (X-card, Safety Toolkit) — https://slyflourish.com/safety_tools.html — (guide)
