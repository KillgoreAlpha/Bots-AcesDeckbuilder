---
type: meta
title: "Log"
tags:
  - log
---

# Log

Append-only. New entries go at the top. Never edit past entries.

---

## 2026-07-10 — Vault scaffolded

Ran `/wiki` for the first time. Purpose: second brain for Claude to maintain this codebase (not a general PKM vault, not a code graph — that's graphify's job). Chose a custom structure (`domains/`, `decisions/`, `conventions/`, `gotchas/`) over the stock modes, closest to Mode B (GitHub/Repository) blended with Mode D's hot-cache concept.

Seeded with real institutional knowledge already established this session:
- 3 decisions: live-fetch viewers, excluding `.claude/` from graphify, wiki-vault as a separate vault from `graphify-out/obsidian/`.
- 2 conventions: vendoring third-party plugins, the git-safety auto-commit exception for this vault.
- 2 gotchas: the Windows `file://` drive-letter URL quirk, the GitHub Contents API 1MB limit.

Created: `wiki/index.md`, `overview.md`, `hot.md`, this log, 4 section `_index.md` files, 4 `_templates/*.md` (decision/convention/gotcha/domain), and a custom `vault-colors.css` keyed to the actual folder names in use.
