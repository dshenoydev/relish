# Question format (shared: insights basket and Get Certified courses)

Agreed 22 Dec 2026 for `src/insights/format.js`. Used by the insights basket's quick check and by the certification courses.
Words stay in the language files; this format holds only the structure.

## One question
| field | rule |
|---|---|
| `id` | short lowercase slug, unique |
| `about` | `article:<slug>` or `term:<id>`; for courses, `course:<id>/<unit>/<lesson>` |
| `sentence` | the sentence on the page this question rests on, quoted exactly |
| `source` | a key in the page's own source list; never invented |
| `q` | one question, one idea, 160 characters at most |
| `choices` | exactly 3. Exactly one has `right: true`. Each has `t` (the choice) and `why` |
| `why` | for the right choice: why it is right. For each wrong one: the real misunderstanding it stands for. No trick or silly answers |
| `reader` | the second reader who answered it blind |
| `reviewed` | date of that review |

A question is used only if a second reader, working blind, picks the right choice. If they miss it or two choices fit,
the question is rewritten, not shipped.

## Rules shared with the lessons
- Never test numbers for their own sake.
- Kind tone: no score, no streak, no "wrong!" in red. Show why, then move on.
- Practice questions for courses add three hints (a nudge, the idea, the first step) before the answer; the basket does not need hints.
- Suggestions for a short answer box must not give the answer away; include believable wrong ones and "I'm not sure".
- Nothing from a page marked sensitive becomes a question.

## Check
`src/insights/format.js` exports `problems(q)`, which returns a list of what is wrong with a question (empty list = usable).
Run it over every question file before a build. The quick check only shows questions that pass.

## Example (shape only; the content is not written yet)
```json
{
  "id": "salt-channel-q1",
  "about": "article:salt-channel",
  "sentence": "…the exact sentence from the page…",
  "source": "key-from-sources",
  "q": "What does the article say happens to sodium when food is cooked in a pot with a lid?",
  "choices": [
    { "t": "…", "right": true, "why": "…why this is right…" },
    { "t": "…", "right": false, "why": "…the misunderstanding this stands for…" },
    { "t": "…", "right": false, "why": "…the misunderstanding this stands for…" }
  ],
  "reader": "reader-name",
  "reviewed": "2026-12-22"
}
```
