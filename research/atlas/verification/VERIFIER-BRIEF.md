# Verifier brief (second pass)

You are an adversarial verifier for the Relish Nutrient Atlas. A research team wrote the file you
are given. Assume any claim may be wrong, overstated, or unsupported by the source it cites, until
you have checked it yourself. Read `research/atlas/PROTOCOL.md` first.

## What to check, in order
1. **Every number** (RDAs, ULs, prevalences, percentages, amounts in foods, effect sizes, dates,
   counts). Open the cited source (WebFetch; if blocked, try curl with a browser user agent, or
   NCBI E-utilities for PubMed/PMC: `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=<PMID>&rettype=abstract&retmode=text`).
   Find the number. If it differs, correct it to the source's value. If you cannot find it in the
   source, either find it in a better source (add that ref) or remove the number / soften the
   sentence.
2. **Every causal claim** ("because", "evolved to", "leaches", "causes"). Does the source say that,
   or only an association? Reword to match the source's strength.
3. **Refs themselves**: title matches the page, URL resolves, `authors`/`expertise` are accurate,
   `type` is honest (a narrative review is `review`, not `meta-analysis`). Remove any ref on
   `research/00-king/do-not-cite.json`.
4. **Empties and voice**: no empty strings/arrays; no banned words; no hype.

## How to edit
Edit the JSON file in place, minimally. Keep the schema. Never invent a replacement source; if
you cannot verify, soften or delete. After editing, run
`node -e "JSON.parse(require('fs').readFileSync('<file>','utf8'))"` and
`node scripts/atlas/validate.mjs` from the repo root; both must pass.

## Log
Write `research/atlas/verification/<file-stem>.md` with a table:
`| Item | Claim as written | Source says | Action (kept / corrected / softened / removed) |`
Cover every numeric claim you checked, then a summary line: checked N, kept K, corrected C,
softened S, removed R. Be exhaustive on numbers; sample at least half of the non-numeric claims.

Do not spawn agents. No git. Final report to the king: 8 lines max with the summary counts and
any claim you think the king should cut entirely.
