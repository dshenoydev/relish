---
title: The king/queens/workers research system itself — orchestration, anti-local-minima, living knowledge base
queen: 11-claude-meta-system
worker: w6-meta-research
date: 2026-09-23
topic_tags: [multi-agent, orchestration, novelty-search, quality-diversity, serendipity, knowledge-base, frontmatter, index, research-sweep, self-critique]
meta_level: triple-meta
relish_relevance: medium
confidence: medium
sources_count: 10
---

## Summary (5 sentences max)
The Relish research tree is an orchestrator–worker system of the kind Anthropic described for its Research product, where a lead agent plans and spawns parallel subagents that act as "intelligent filters"; that design beat a single agent by 90.2% on their internal eval, but at roughly 15× the tokens of a chat, with token usage explaining 80% of the performance variance [1]. MetaGPT's lesson is that encoding SOPs and structured outputs into roles reduces cascading hallucinations — which is exactly what `PROTOCOL.md` does with its frontmatter and section contract [2]; AutoGen's lesson is that human-in-the-loop conversation patterns are first-class, not an afterthought [3]; Kapoor et al. warn that agent evaluations that ignore cost and lack holdout sets produce "overly complicated and expensive" systems that overfit the benchmark [4]. The system's real weakness is not capacity but convergence: every worker is prompted toward the obvious center of its brief, and nothing in the loop rewards being different, so quality-diversity ideas (novelty search, MAP-Elites) should be borrowed to reserve capacity for the unusual [5][6]. This file proposes frontmatter additions, an index generator, a grading rubric, a round-2 steering procedure, and a `/research-sweep` skill — and records what this very run did badly (it hit the 20-subagent concurrency cap and the queen did all six briefs herself) [7].

## Key findings (bulleted, each with an inline source [n])
- **Orchestrator–worker works, but scale effort to the question.** Anthropic's lead agent decomposes, spawns 3–5 subagents in parallel with 3+ parallel tool calls each, and embeds explicit scaling rules: simple fact-finding = 1 agent / 3–10 calls; comparisons = 2–4 agents / 10–15 calls; complex research = 10+ agents. Subagents need "objectives, output formats, tool guidance, and clear task boundaries" or they duplicate and leave gaps [1].
- **Start wide, then narrow; let agents fix their own prompts.** Short broad queries first; Claude diagnosing its own tool failures cut task time by 40% [1].
- **Evaluation.** LLM-as-judge on factual accuracy, citation accuracy, completeness, source quality, tool efficiency (0–1, pass/fail); ~20 real queries suffice early; humans catch what the judge misses [1]. Kapoor et al.: report cost alongside accuracy, keep a holdout, separate model-eval from downstream-eval [4].
- **SOP-in-prompt reduces cascading error.** MetaGPT's "assembly line" with role specialization and structured intermediate artifacts outperformed chat-style multi-agent systems on software benchmarks [2]. PROTOCOL.md's fixed sections are the same idea; the gap is that no step *verifies* intermediate artifacts before the next tier consumes them.
- **Deception in objectives.** Lehman & Stanley showed that searching purely for behavioral novelty outperformed objective-driven search on deceptive tasks (maze, biped) — objectives can "actively misdirect search toward dead ends" [5]. A brief like "research X for Relish" is an objective; workers converge on the same three sources.
- **Quality-diversity.** MAP-Elites keeps one elite per cell of a user-chosen feature space and "paradoxically discovers superior overall solutions" by illuminating the space rather than climbing one hill [6]. Applied here: cells = (meta_level × source_type × field-of-origin); the king's job is to fill empty cells, not to reward the fullest one.
- **Diátaxis for outputs.** Tutorials / how-to / reference / explanation should not be mixed in one page [8]. Raw files are *reference + explanation*; queen READMEs drift toward *how-to* (proposals); the ONE-PAGER is a how-to. Keeping the types separate is why `research/` should not host implementation checklists — those belong in `docs/`.
- **Adversarial verification is now a built-in pattern.** Claude Code's `/deep-research` workflow fans out searches, cross-checks sources, "votes on each claim," and filters claims that fail — and lists claims the verifiers could not check as unverified rather than refuted [9]. The Relish tree has no such step.
- **Hard limits met in practice.** Default cap of 20 concurrent subagents and a spawn depth of 3; this queen's six `Agent` calls all failed with "Concurrent subagent limit reached" because sibling queens had saturated the pool, and the instruction was "do not retry" [7]. Routines can run the sweep unattended but at a minimum interval of one hour and with every connector included by default [10].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**1. Frontmatter v2 for every raw file (additive, backward compatible).**
```yaml
last_verified: 2026-09-23        # bumped only when sources were re-fetched
status: active                   # active | stale | superseded
supersedes: null                 # path of the file this replaces
related: [02-nutrition-science-data/raw/protein-needs.md]
origin_field: evolutionary-computation   # the foreign field, if triple-meta
novelty: 0.0                     # filled by the index script (see below)
claims:                          # machine-checkable atoms
  - id: c1
    text: "Multi-agent beat single-agent by 90.2% on Anthropic's internal eval"
    sources: [1]
```
**2. `scripts/research-index.mjs`** (Node, no deps): walk `research/**/raw/*.md`, parse frontmatter, emit `research/INDEX.md` (table: queen · title · meta_level · relevance · confidence · sources_count · last_verified · status) and `research/index.json`; flag `last_verified` > 90 days as `stale`; detect near-duplicates by token-Jaccard ≥ 0.5 on titles+tags; compute `novelty` as 1 − max Jaccard(tags ∪ origin_field, any other file) so the king can sort ascending and see the crowd; list empty MAP-Elites cells (meta_level × origin_field × queen). Run by the `/research-sweep` skill and by hand.
**3. Grading rubric for raw files (0–3 each, total 12; < 7 = re-run).** Source quality (primary/official vs blog); specificity (numbers, paths, schemas); novelty (index score + "did it change the king's mind?"); actionability (proposal rows with needs-from-Amit). The king writes the score into `index.json`, not into the file.
**4. Diversity mechanisms.** (a) Every queen reserves one *wildcard worker* whose brief is a foreign field drawn from a list (evolutionary computation, library science, aviation safety, restaurant operations, pharmacovigilance, jazz pedagogy, forestry…) with the instruction "find one mechanism, not a metaphor." (b) Quota: ≥ 1 triple-meta file per queen. (c) A *devil's-advocate* worker per round reads the queen README and writes `raw/counter.md` arguing the top-3 proposals are wrong. (d) King keeps a *surprise ledger*: five lines per round of "things no brief asked for."
**5. Round-2 steering (king).** Read the 11 proposals tables first, not the READMEs; merge duplicate proposals into one row with all needs-from-Amit; run contradiction detection (same topic, opposing recommendation → spawn one arbiter worker with both files); harvest every serendipity log into ≤ 8 chases and assign each to the queen *least* related to it; allocate workers by (gaps × relish_relevance) not by queen size; re-run any raw file scoring < 7; add an *adversarial verification* pass per queen (a `/deep-research`-style worker that re-fetches the top-10 takeaways' sources and marks unverified ones).
**6. `/research-sweep` skill** (draft below) run monthly by a cloud routine or by hand. Needs from Amit: nothing beyond Claude Code; optionally a claude.ai Pro/Max login for a routine and the GitHub app on the repo.
**7. Cost discipline.** Log tokens per queen in `index.json` (from `/tasks` or the workflow view); a queen whose files score < 7 on average gets fewer workers next round, per Kapoor et al.'s cost-accuracy framing [4].

## Adjacent-field connections (what other domain does this touch?)
- **Evolutionary computation → editorial planning:** treat the content calendar as a MAP-Elites grid (goal-track × life-stage × cuisine) and commission the empty cells, not the popular ones.
- **Library science:** `last_verified`, `supersedes` and an index are just catalog practice; a Zettelkasten-style `related:` field creates backlinks for free.
- **Film production:** raw files are dailies; the queen README is the assembly cut; the king's ONE-PAGER is the picture lock — no re-shoots after lock without an ADR.

## Open questions / what we could not verify
- Whether embedding-based novelty (instead of token Jaccard) is worth a dependency; Jaccard on tags is probably enough at < 100 files.
- Whether `context: fork` skills count against the 20-subagent cap the same way `Agent` calls do (they are subagents; assume yes).
- The claimed 90.2% and 15× figures are from Anthropic's own internal eval; no external replication was found in this pass [1].
- By the end of this run the ten sibling queens had produced 5–7 raw files each plus READMEs (62 raw files total), but this queen did not read them, so the "workers not reading each other" critique is inferred from the protocol — and demonstrated by this very file — rather than measured.

## Honest self-critique of this run
1. **Concurrency starvation is silent.** The protocol assumes 11 × 6 = 66 workers; the cap is 20. Nothing in PROTOCOL.md sequences queens, so late queens lose. Fix: king spawns queens in waves of three, or sets `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` and tells queens their worker budget.
2. **Verification depth is shallow.** Workers cite what a fetch summarizer returned; two key pages (NCBI docs, a Nature article) were blocked and the numbers were taken from search summaries. Fix: a verification worker per queen; `confidence` must drop to `medium` when any key source was not read directly (done here).
3. **No cross-reading.** Workers never see sibling files, so overlaps (e.g. skills vs hooks) are reconciled only by the queen. Fix: give each worker the sibling *titles and summaries* (cheap) after round 1.
4. **Format rigidity.** The 500–1,500-word cap plus fenced blocks pushes prose into bullets; fine for reference, poor for explanation (Diátaxis) [8].
5. **Sycophancy toward the brief.** Every worker "finds" that the brief was right. The devil's-advocate worker above is the antidote.
6. **Cost is untracked.** No queen knows what she spent. The index script should read token counts from the session where available.

## Draft — `.claude/skills/research-sweep/SKILL.md`
```markdown
---
name: research-sweep
description: Monthly re-run of the Relish research tree — re-verify stale sources, re-spawn stale or weak domains plus one wildcard, regenerate INDEX.md, write a CHANGELOG entry and a diff summary for Amit. Human-invoked.
disable-model-invocation: true
argument-hint: [--dry-run] [--max-workers N]
allowed-tools: Read, Write, Edit, Glob, Grep, Agent, Bash(node scripts/research-index.mjs *), Bash(git diff *), Bash(git status *)
context: fork
agent: general-purpose
---
# Research sweep ($ARGUMENTS)

Read `research/PROTOCOL.md` first; it is binding.

## 1. Index and triage
Run `node scripts/research-index.mjs`. From `research/index.json` collect:
- STALE: files with `last_verified` older than 90 days or `status: stale`
- WEAK: files with king score < 7 (or no score)
- DUPES: pairs with title/tag Jaccard ≥ 0.5
- EMPTY CELLS: (meta_level × origin_field × queen) combinations with no file

## 2. Re-verify (cheap first)
For each STALE file spawn one worker (cap: $max-workers, default 6, never more than 12 at once — the subagent pool is shared):
"Re-fetch every URL in the Sources section. For each: reachable? content still supports the cited claim? Update `last_verified`, set `status: stale` for any claim that no longer holds, and append a `## Re-verification <date>` section. Do not rewrite the file otherwise."

## 3. Re-spawn (expensive)
- One queen per domain that has ≥ 2 WEAK files, with the brief: the domain's README `## Gaps` section + the king's surprise ledger.
- One WILDCARD queen: pick a foreign field at random from `research/wildcards.txt` and brief it: "Find three mechanisms from <field> that would change a Relish proposal. Mechanisms, not metaphors."
- One DEVIL'S-ADVOCATE worker per re-spawned queen writing `raw/counter-<date>.md`.

## 4. Regenerate and report
Run the index again. Write `research/CHANGELOG.md` entry: date · files re-verified · files stale · files added · cells filled · token estimate. Write `research/SWEEP-<date>.md` for Amit: ten lines max — what changed, what he must decide, what needs a key or account.
If `--dry-run`, stop after step 1 and print the triage lists.

## Guardrails
- Write only inside `research/`. No git commits; the human commits.
- Never delete a raw file; supersede it (`status: superseded`, `supersedes:` on the new file).
- Never invent a citation; a claim that cannot be re-fetched is marked, not removed.
```

## Sources
[1] How we built our multi-agent research system — https://www.anthropic.com/engineering/multi-agent-research-system — (2025, engineering blog)
[2] Hong S. et al. MetaGPT: Meta Programming for a Multi-Agent Collaborative Framework — https://arxiv.org/abs/2308.00352 — (2023, preprint)
[3] Wu Q. et al. AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation — https://arxiv.org/abs/2308.08155 — (2023, preprint)
[4] Kapoor S., Stroebl B., Siegel Z., Nadgir N., Narayanan A. AI Agents That Matter — https://arxiv.org/abs/2407.01502 — (2024, preprint)
[5] Lehman J., Stanley K.O. Abandoning Objectives: Evolution Through the Search for Novelty Alone. Evolutionary Computation 19(2):189–223 — https://direct.mit.edu/evco/article-abstract/19/2/189/1365/ — (2011, journal; abstract via search)
[6] Mouret J.-B., Clune J. Illuminating search spaces by mapping elites — https://arxiv.org/abs/1504.04909 — (2015, preprint)
[7] Create custom subagents (concurrency and depth limits) — https://code.claude.com/docs/en/sub-agents — (2026, docs)
[8] Diátaxis — https://diataxis.fr/ — (docs framework)
[9] Orchestrate subagents at scale with dynamic workflows (/deep-research) — https://code.claude.com/docs/en/workflows — (2026, docs)
[10] Automate work with routines — https://code.claude.com/docs/en/routines — (2026, docs)
