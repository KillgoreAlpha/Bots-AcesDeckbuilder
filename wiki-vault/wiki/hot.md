---
type: meta
title: "Hot Cache"
updated: 2026-07-10T10:55:00
---

# Recent Context

## Last Updated
2026-07-10. Vendored `mattpocock/skills` into `.claude/skills/`, manually re-ran `.github/workflows/release.yml` to refresh the Knowledge Graph release assets, then documented that workflow as a convention in this vault.

## Key Recent Facts
- This vault (`wiki-vault/`) is a second brain for maintaining Bots-AcesDeckbuilder — decisions, conventions, gotchas — separate from graphify's code graph vault at `graphify-out/obsidian/`.
- Structure: `wiki/domains/`, `wiki/decisions/`, `wiki/conventions/`, `wiki/gotchas/` (custom, not a stock mode).
- Auto-commit is enabled for `wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only.
- `.github/workflows/release.yml` is NOT part of `wiki-vault/` — it publishes `dashboard.html`/`vault-dashboard.html`/`vault-viewer.html` (the graphify + Understand-Anything code-graph viewers) to the `v1.0.0` "Knowledge Graph" GitHub Release. This vault has no shipped HTML viewer of its own.
- `vault-viewer.html`'s live-fetch shim has now been debugged through several real, reproduced-with-Playwright bugs — see gotchas in `gotchas/_index.md`. The pattern each time: reproduce first (don't guess), find the exact root cause, fix, re-verify with the same repro.

## Recent Changes
- Vendored `mattpocock/skills` (engineering + productivity skills: tdd, code-review, triage, grill-with-docs, etc.) into `.claude/skills/`, cloned source at `.claude/vendor/mattpocock-skills/`, registered triggers in `.claude/CLAUDE.md`.
- Manually triggered `release.yml` (`workflow_dispatch`, `tag=v1.0.0`) — succeeded, re-uploaded the three Knowledge Graph HTML assets (content unchanged, since that vendoring didn't touch the viewer shells).
- Created convention: [[Re-run release.yml to refresh the Knowledge Graph release assets]], cross-linked from [[Live-fetch viewers instead of embedding vault data]].
- Updated `conventions/_index.md` to link the new convention.

## Active Threads
- No open threads. Next natural step: keep filing decisions/gotchas as they come up, or run `/wiki-lint` given the vault has grown past a handful of entries.
