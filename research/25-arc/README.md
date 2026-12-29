# Article arcs

One JSON file per article with the point, the proof, why, this week's plan and notes for women.

- `scripts/articles/merge-arc.mjs` checks these and merges them into the articles.
- `python -P scripts/research/check-arc-refs.py CACHE_DIR` checks new PubMed references against PubMed.
