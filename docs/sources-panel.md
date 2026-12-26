# The source panel: a source opens here first

Rule (owner's words, 2026-12-25): "people should not have to leave the site at all." A source button opens a panel in
place; the panel has one labelled button that leaves ("Show me the full article", new tab).

## What the reader sees
Title, authors, journal and year; kind of study; who was in it; "What it found" and "What it cannot show" (our own one
or two sentences each); the sentence on the page that rests on the source; how we read it (whole paper, part,
abstract only); the abstract when its licence allows; then the way out. Retraction, correction and
expression-of-concern notes from the record show as a banner at the top.

## Where things live
- `src/sources/` : `SourceButton.jsx` (the button; `SourceHost` is mounted once in `App.jsx`), `SourcePanel.jsx`
  (lazy), `store.js` (id = FNV-1a hash of the normalised link; records fetched from `/sources/<nn>.json`), `sources.css`.
- `scripts/sources/build-records.py --cache <dir> [--offline]` : one record per link in the site's source lists, from
  PubMed, Europe PMC and Crossref (cached, client name `citation-check`). Writes `research/sources/records.json`,
  `claims.json`, `report.md`, `title-mismatch.tsv` and the 64 shards in `public/sources/`.
- `scripts/sources/merge-summaries.py <units dir>` : takes only summaries a second reader passed.
- `research/sources/summaries/` : the checked summaries. Until one is checked the panel shows the record without it.
- Test: `node scripts/ui/regress/sources.mjs BASE OUTPREFIX 320,360,390,1280 /articles/<slug>` (Git Bash: prefix
  `MSYS_NO_PATHCONV=1`).

## Rules
- Nothing is written from memory. A field the record does not carry stays empty.
- Abstracts: copied into our files only when Europe PMC reports the article's licence as CC BY or CC0, shown with
  credit. Otherwise the panel says the abstract is on the publisher's page. PubMed's own words: "NLM does not claim the
  copyright on the abstracts in PubMed; however, journal publishers or authors may."
- "Who was in it" falls back to PubMed's index tags (labelled as such) until a checked summary gives the numbers.
- To use the panel on a new surface: `<SourceButton src={{ url, title }} rest="the sentence that rests on it" n={1} />`
  and add the surface's source list to `collect()` in `build-records.py`.
