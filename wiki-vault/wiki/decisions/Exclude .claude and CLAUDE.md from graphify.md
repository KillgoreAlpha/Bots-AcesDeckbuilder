---
type: decision
title: "Exclude .claude and CLAUDE.md from graphify"
status: active
date: 2026-07-10
created: 2026-07-10
updated: 2026-07-10
tags:
  - decision
related:
  - "[[wiki-vault is a separate vault from graphify-out-obsidian]]"
---

# Exclude .claude and CLAUDE.md from graphify

## Context

graphify's code graph and Obsidian vault export (`graphify-out/obsidian/`) were including all of `.claude/` — hooks, skills, and vendored third-party plugin source (including the Understand-Anything dashboard's own React/TS source, which graphify was treating as regular project code). That's 5512 of 6873 graph nodes at the time — the vast majority of the "code graph" was actually Claude Code tooling, not the deckbuilder app.

## Decision

Added a root `.graphifyignore` (gitignore syntax, graphify-native support) excluding `/.claude/` and `/CLAUDE.md`. Ran `graphify update .` + `graphify export obsidian` to regenerate both the graph and the vault without them.

## Why

`.claude/` config, skills, and vendored plugins aren't project source — they're tooling *about* the project, one layer removed. Graphing them buried the actual application architecture (`pages/`, `components/`, `lib/`, `prisma/`) under Claude Code internals, and vendored third-party source (like the whole Understand-Anything dashboard app) had no business being in this project's own code graph at all.

## Consequences

- Graph dropped from 6873 nodes / 13435 edges to **1342 nodes / 2151 edges** — a much more honest picture of the actual app.
- Any future addition under `.claude/` (a new skill, a new vendored plugin) is automatically excluded — no per-file cleanup needed.
- `graphify-out/graph.html` reappeared as a side effect: the shrunk graph now fits under graphify's 5000-node auto-viz limit, whereas before it was too large and graphify skipped generating one.

## Connections

- [[wiki-vault is a separate vault from graphify-out-obsidian]]
