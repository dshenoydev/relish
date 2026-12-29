---
name: evidence-check
description: Check Relish's citations: that they exist and support their claim, and that none has been retracted or flagged since it was last recorded. Use before publishing or editing an article, myth card or goal-track step, or when asked to "check the evidence", "check the citations" or "recheck retractions".
user-invocable: true
---

# /evidence-check [files]

Two checks. Run the one that fits; with no files named, run the retraction recheck.

## Retraction recheck (the whole site)
1. `python -P scripts/sources/recheck-retractions.py` (needs the network; asks PubMed and Crossref, writes nothing).
2. For each `RETRACTED`, `CONCERN` or `CORRECTED` line, find the sentences that rest on the paper (`research/sources/claims.json`, or search `src/`
   for the URL) and read the notice. A correction may change nothing; a retraction means the claim needs another
   source or comes out.
3. Report `NOT CHECKED` lines as not checked, never as clean.
4. To record the new notices, rebuild the records with `scripts/sources/build-records.py`.

Nothing runs this on a schedule. Run it about once a month.

## Citation audit (named files)
Hand the files to the `evidence-auditor` agent (`.claude/agents/evidence-auditor.md`) and report its findings and
its final `AUDIT` line. A link or DOI that resolves shows the record exists, not that it supports the sentence.

## Never
- Never edit content as part of a check; list what you would change and ask.
- Never cite anything on `research/00-king/do-not-cite.json`.
