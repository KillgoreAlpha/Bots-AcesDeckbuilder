---
type: meta
title: "Hot Cache"
updated: 2026-07-15T00:00:00
---

# Recent Context

## Last Updated
2026-07-15. Vault created by the maintainer-plan migration: Bots knowledge moved here from the hub's `wiki-vault/` (per-repo knowledge-artifact split).

## Key Recent Facts
- This vault holds institutional knowledge about maintaining **this app**; the hub (`ClaudeCode`) keeps its own vault for tooling knowledge. Auto-commit is enabled for `wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only (kill switch: `touch wiki-vault/.vault-meta/auto-commit.disabled`).
- The graphify graph (`graphify-out/`) is scoped to first-party code only (executable-language rule — no `.md`/`.json`/prisma; see the hub's `docs/agents/scope-spec.md`). Root markdown guides are deliberately NOT in the graph; look here or in the guides themselves.
- CI: `test.yml` (lint + 482 Jest tests) and `fallow.yml` gate PRs. DB-dependent integration tests are isolated via jest `testPathIgnorePatterns`, so `npm test` runs standalone.
- Local installs in the hub container hit a `sharp` native-binary download blocked by the egress proxy (403). Use `npm ci --ignore-scripts` + `npx prisma generate` locally; GitHub Actions installs `sharp` normally.

## Recent Changes
- 2026-07-15: vault created; graphify graph rebuilt under the narrowed first-party-code scope; obsidian export + `vault-index.json` added (browse via the hub's generalized `vault-viewer.html` with `?owner=&repo=&index=` params).
