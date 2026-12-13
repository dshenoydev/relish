**For Diya: what each person brings into the room, and a brief to read before each session.** Built 2026-12-13
from three research passes; all citations were checked in PubMed and read at abstract level. The full files are in
`research/22-mentee-culture/raw/`:
- `south-asian.md`
- `other-populations.md` (11 populations)
- `coaching-moves.md`
- `blocks.json`

### The brief before each session (tested on synthetic clients only)
`node tools/consult/make-session-brief.mjs <client.json>` turns the intake answers and the notes from earlier
sessions into a one-page brief, read in about 3 minutes. It has these parts:
- **Headspace:** the client's own words, and the line "help them like food more".
- **Since last time:** what was agreed, kept and missed, and what they said.
- **The puzzle this client is:** shown only when the client fits one of the three puzzles below.
- **Today, at most two things:** each with the move, an analogy and an opening question.
- **Over the coming weeks:** the other blocks, to take one at a time.
- **Culture and family:** be aware, ask, don't assume.
- **Referral triggers.**

It refuses any file not marked synthetic: using it with real clients means storing their health information, which
needs Amit's and the client's yes and a privacy notice. Sample briefs:
[the client who promises and doesn't follow through](briefs/brief-synthetic-a-priya-s3.html) ·
[the client who needs several analogies](briefs/brief-synthetic-b-lakshmi-s2.html) ·
[the client who pushes back](briefs/brief-synthetic-c-arjun-s2.html).

### The three hard clients, as puzzles
| Client | What the evidence says | Strongest source |
|---|---|---|
| Promises, then doesn't follow through | This is the gap between intending and doing, not low motivation. Make the plan an if-then ("When I put the kettle on, I'll...") and make it smaller. Habits took 18–254 days to become automatic, and one missed day did not derail them. Record what the client said, not a "stage of change" label: that model is weakly supported for weight loss. | Gollwitzer & Sheeran 2006 (d = .65; for eating, adding foods .51, cutting foods .29); Lally 2010 |
| Needs several analogies | Check understanding by teach-back: they say it back in their own words. Checking was linked to better blood-sugar control. Analogies were linked to communication being rated better, but no study tested *which* analogies work. | Schillinger 2003; Ha Dinh 2016 review |
| Pushes back | A confrontational style produced more resistance and worse 1-year outcomes. What the client says for staying the same predicts worse outcomes, so don't argue for the change yourself; side with their freedom to choose. | Miller 1993 randomised trial; Magill 2014/2018 meta-analyses |

### Culture: patterns to know, never to assume
- **Relatives' weight comments.** Studies of South Asian American women (most around age 20) name older female relatives as a main source of weight stigma; teasing went with worse body image and eating attitudes. In Project EAT (a 15-year US study), family weight talk was never linked with a better outcome, and teasing in adolescence predicted binge eating 15 years later.
- **Change the recipe, not the cuisine.** In a UK study of 32 Pakistani and Indian adults with diabetes, home food meant strength and belonging, and eating smaller portions of it left people unsatisfied.
- **Eating last.** Among newly married women in Nepal, those who always ate last had more depressive symptoms.
- **Risk at lower weight.** In Asian populations, metabolic risk starts rising at a body mass index of about 22–25, so "you look slim" can be false comfort.
- **Don't assume fatalism.** In a London study, clinicians wrongly assumed British Bangladeshi patients were fatalistic and uninformed.
- **Other populations** (`other-populations.md`):
  - The gap in body dissatisfaction between Black and White women is small (meta-analysis of 98 studies). Clinicians in an experiment were less likely to spot eating-disorder symptoms in an African American girl.
  - Gay male teenagers have about 7 times the odds of binge eating.
  - Food-insecure adults have 2.7 times the odds of binge-eating disorder.
  - The adaptations that worked: Football Fans in Training (4.9 kg more weight lost) and the Lawrence Latino Diabetes Prevention Project.
- **Programmes for South Asians were modest or null.** The Indian Diabetes Prevention Programme worked (diabetes fell from 55% to 39% over 3 years). SAHELI (Chicago, 2024), PODOSA (Scotland) and the Kerala trial showed little or no change in clinical outcomes. So culture-fitting alone is not enough: the plan still has to be concrete.

### Gaps and cautions
- **Abstracts only.** No paper was read in full.
- **Body-image samples skew young.** The South Asian body-image studies are mostly of women around age 20; only one study (9 women aged 49–59) matches Diya's first clients.
- **Thin coverage:** Filipino, Vietnamese, Arab-American, Jain and Hindu fasting.
- **SCOFF unresolved.** The eating-disorder screening questions (SCOFF) are written from memory until the paper is read.
- **Analogies are ours.** Diya should put them in her own voice.
- **Referral list needs review.** The referral triggers need legal and clinical review before use.
