# Relish Research Protocol (King → Queens → Workers)

This file is the contract every research agent follows. It exists so that raw research
is uniform, greppable by agents, and skimmable by humans.

## Hierarchy
- **King** (the orchestrating session): owns the whole map. Assigns queens their domain,
  reads every queen README, detects local minima (queens circling the obvious), and
  injects serendipitous nudges into novel fields. Writes `research/README.md` and
  `research/ONE-PAGER.md`.
- **Queens** (one per domain, `research/<NN-slug>/`): own a topic AND its structure.
  Spawn workers for subtopics, review their raw files, write `README.md` for the domain.
- **Workers**: research exactly one subtopic with web search and real sources, write ONE
  raw file to `research/<NN-slug>/raw/<subtopic-slug>.md`.

## Context every agent must know
Relish (github.com/dshenoydev/relish, Cloudflare Pages, Vite + React 18 + react-router SPA)
is an evidence-first whole-foods nutrition library and coaching-as-a-service platform.
Voice: "like advice from your older sister, the one who reads." Founder persona: Diya, an
Indian woman in Massachusetts; contributors Dr. Anjali Mehra RD (gut health, South Asian
diets), Marcus Okonkwo CSCS (strength), Dr. Lin Wei PhD (research literacy). Current site:
homepage (hero, 5 diets rated 1-5 on evidence, myth cards, 3 goal tracks: Lean / Strength /
Longevity, experts, trust bar, testimonials, email capture that does nothing yet), one
article page (protein), creator profile page, three goal-track pages (6-step protocols,
coaching upsell $320/mo, resources). No backend, no CMS, no analytics, no email pipeline.
Everything cited, no supplements sold, sponsored content labeled, last-reviewed dates.

## Raw file format (workers) — `research/<queen>/raw/<slug>.md`
```
---
title: <Human title>
queen: <NN-slug>
worker: <short worker id>
date: 2026-09-23
topic_tags: [tag, tag]
meta_level: base | meta | double-meta | triple-meta   # see below
relish_relevance: high | medium | low | speculative
confidence: high | medium | low
sources_count: <n>
---

## Summary (5 sentences max)
## Key findings (bulleted, each with an inline source [n])
## What Relish should do with this (concrete: feature, article, data, policy, or process)
## Adjacent-field connections (what other domain does this touch?)
## Open questions / what we could not verify
## Sources
[1] Title — URL — (year, type: RCT / meta-analysis / guideline / blog / docs)
```
- **meta_level**: base = the obvious subject (e.g. "protein needs"); meta = how the subject is
  produced/taught/argued (e.g. "how nutrition evidence is graded"); double-meta = the hidden
  curriculum / incentives / culture around that (e.g. "why nutrition science is uniquely
  contested"); triple-meta = lessons from a foreign field that reframe it (e.g. "what legal
  standards of evidence teach nutrition sites").
- Real sources only. Prefer primary literature, guidelines, official docs. Mark anything
  unverifiable as such. Never invent citations.
- 500–1500 words per raw file. Dense over long.

## Queen README format — `research/<queen>/README.md`
```
# <Domain name>
**Queen:** <NN-slug> · **Workers:** <n> · **Raw files:** <n>
## Why this domain matters for Relish (3 sentences)
## The map (a tree: base → meta → double-meta → triple-meta topics, with file links)
## Top 10 takeaways (each one line, each linked to a raw file)
## Feature / content / data proposals (table: proposal · type · effort S/M/L · needs-from-Amit · raw source)
## Serendipity log (unexpected connections found; what the king should send someone to chase)
## Gaps (what we did not get to)
```

## Rules
- Write ONLY inside your own `research/<NN-slug>/` folder. No edits elsewhere. No git commits.
- Do not narrate; write files. Final report to your parent = a 15-line summary + file list.
- Every "proposal" must say what it needs from Amit (API key, account, permission, decision,
  nothing) so the king can compile the implementation one-pager.
