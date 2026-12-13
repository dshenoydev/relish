- **Daily:** a scheduled red-team run follows `devdash/redteam/PROCEDURE.md`. It:
  - snapshots the latest build with `devdash/collect.mjs`;
  - diffs that snapshot against yesterday's;
  - tries three new angles of attack through the finder;
  - writes `devdash/data/redteam-<date>.md`;
  - rebuilds this page with `devdash/build.mjs`.
  It never edits the site, sends anything, or reads client data.
- **Status:** the scheduled task is proposed to the master session. Until it runs, the owning session reruns these
  steps whenever it wakes.
- **The audit verdicts** (the checklist, the competitors, the meta ideas) are written by hand in `devdash/curated*`.
  They are updated whenever the code changes something they describe.
- **Private:** this page carries noindex and is shared only by Amit.
