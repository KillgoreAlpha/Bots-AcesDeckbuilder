---
type: meta
title: "Overview"
updated: 2026-07-10
tags:
  - meta
---

# Overview

Bots-AcesDeckbuilder is a Next.js/Prisma/MySQL deckbuilding platform for the Bots and Aces tabletop card game. This wiki is a second brain for *maintaining* it — not a description of the app for end users (see the repo's own `README.md` for that), but a running record of decisions, conventions, and gotchas accumulated while working on it.

## Current State (as of 2026-07-10)

- Two other knowledge-graph systems exist alongside this wiki: graphify (`graphify-out/`, code graph + its own Obsidian vault at `graphify-out/obsidian/`) and Understand-Anything (`.understand-anything/`). Neither replaces this wiki — graphify graphs code structure; this wiki holds institutional knowledge about maintaining that code.
- All three standalone HTML viewers (Understand-Anything's `dashboard.html`, graphify's `vault-dashboard.html`/`vault-viewer.html`) fetch their data live from GitHub via a user-supplied token rather than embedding it — see [[Live-fetch viewers instead of embedding vault data]].
- `.claude/` and root `CLAUDE.md` are excluded from graphify's own graph — see [[Exclude .claude and CLAUDE.md from graphify]].

## See Also

- [[wiki/domains/_index|Domains]]
- [[wiki/decisions/_index|Decisions]]
