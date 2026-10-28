# Interview guide: a manager, on food, focus and meetings
For Amit's conversation with a prospective user who manages a team. Personas: P-W1 (the manager), P-W7 (the HR buyer they would go to), P-W8 (the ERG lead), P-W10, P-W11. Evidence and full references: [raw/workplace-focus-and-managers.md](raw/workplace-focus-and-managers.md). Numbers in brackets below are that file's source numbers.

**Goal of the call:** learn what their team's food-and-focus day really looks like, and test whether one team offer (below) is worth a free pilot. Listen for about 70% of the call. Don't pitch until minute 20.

## 0–3 min: frame
"I'm working on Relish, an evidence-first food site my sister runs. I'm not here to sell a wellness program. I want to learn how food fits into a meeting-heavy day, and whether anything we've built would help your team."

## 3–20 min: their day (P-W1)
1. Walk me through yesterday from 11 to 3. When did you eat, what, and where?
2. When's your last coffee or chai, and when do you usually sleep?
3. Is there a crash in the afternoon? When does it hit, and what do you do about it?
4. On your worst meeting day, what does lunch look like?
5. What food is around at work: catered lunches, snacks, vending? Who orders it?

## Their team (P-W7, P-W8, P-W11)
6. Have you ever shared a food or health tip with your team? How did it land, or does it feel like overstepping?
7. Has anyone needed meetings or team food adjusted, for fasting, pregnancy, diabetes or a diet? What happened?
8. What wellness benefits does the company already offer? Which got used and which didn't?
9. Is there a South Asian (or other) employee group that runs lunch-and-learns?
10. If you wanted to bring something like this to the team, whose sign-off would you need, and what would they ask?

## 20–28 min: show, briefly (pick one)
- **/story ch.5 "Your body owns a clock"** → the plan export to calendar (.ics): "your meals as calendar events between meetings."
- **/story ch.9 "Hire a coach for $0"** → the AI-coach prompt opening Claude with the prompt already typed in.
- **/story ch.2** → the three-tap "your likely three" gaps.

Ask: "What would you actually use? What would you never open?"

## What we can honestly say (only if asked, or at the end)
1. A lighter lunch modestly cuts afternoon sleepiness, but the dip is mostly body clock and sleep. We don't promise to abolish it [1,2].
2. Caffeine even 6 h before bed measurably disrupts sleep. A pooled analysis puts a regular coffee about 9 h before bed. That's the most evidence-backed tweak for a meeting-heavy team [6,7].
3. Generic wellness programs were tested in large randomised trials (BJ's Wholesale, about 33,000 employees; Illinois, about 5,000) and didn't change health, costs or performance. We won't sell that [15–17].
4. Making the better option the easy, visible one works: a hospital cafeteria's shift held for two years [18,19].
5. For South Asian staff, diabetes screening is recommended from BMI 23, not 25 (USPSTF; ADA Standards 2025) [24,25].

## What we must not say
- Any productivity, absenteeism or ROI number. None exists that holds up [15–17,22].
- "Brain foods", "low-GI for focus", or "breakfast makes you sharper" as strong claims. The evidence is inconsistent or small [4,5].
- "Licensed", "dietitian", "RD-led" or anything clinical. No weigh-ins, no tracking, no collecting employee health data.

## Possible offers (test interest, don't commit)
| Offer | What they get | What we'd need first |
|---|---|---|
| 45-min food-and-focus lunch-and-learn | Meeting-day plate, caffeine clock, myth roast, "screen at 23" for South Asian teams; a one-page handout | Build the handout (asset #1 and #3 in the README); evidence-auditor pass; Diya approves the voice; free pilot or a price |
| 4-week async team cohort | One weekly email, a team AI-coach prompt, no tracking | Newsletter pipeline live in Diya's Notion; ED screen and refer-out copy; consent text; no "dietitian" wording |
| Team plan pack | A shared meeting-day plan (Notion/.ics) plus a green-first catering order for whoever orders food | A meeting-day preset in the plan builder; a caffeine beat in /story ch.5; a printable catering page |

## Close
- "If we ran the lunch-and-learn free for your team, would you host it? Who else should be in the room?"
- "Can I follow up in two weeks with the handout?"
- Ask for one intro: an ERG lead, whoever orders the office food, or HR.

## Notes template (fill during the call)
```
Date / role / team size / remote mix:
Their 11–3 window:
Caffeine last dose + bedtime:
Afternoon crash (when, what they do):
Food at work (who orders, what):
Past wellness benefit used / ignored:
Accommodation stories (fasting, etc.):
Who signs off:
Reaction to the demo (use / never):
Offer interest (1–5 each): talk __ cohort __ plan pack __
Intro offered:
Quotes worth keeping (internal only, never published without written consent):
```
Afterwards, add a row to `prompts.md` and update P-W1/P-W7 in the raw file wherever this interview contradicts them.
