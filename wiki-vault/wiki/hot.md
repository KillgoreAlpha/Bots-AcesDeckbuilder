---
type: meta
title: "Hot Cache"
updated: 2026-07-10T12:05:00
---

# Recent Context

## Last Updated
2026-07-10. Turned `vault-viewer.html` into a real editor for the Wiki Vault specifically: edits/creates/deletes now show up in a "Changes" panel and can be pushed as a new branch + PR via the GitHub Git Data API. Code Graph and Viewers Graph vaults stay strictly read-only (they're graphify-generated, edits there would just get clobbered on next regen).

## Key Recent Facts
- This vault (`wiki-vault/`) is a second brain for maintaining Bots-AcesDeckbuilder — decisions, conventions, gotchas — separate from graphify's code graph vault at `graphify-out/obsidian/`.
- Structure: `wiki/domains/`, `wiki/decisions/`, `wiki/conventions/`, `wiki/gotchas/` (custom, not a stock mode).
- Auto-commit is enabled for `wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only.
- `.github/workflows/release.yml` is NOT part of `wiki-vault/` — it publishes `dashboard.html`/`vault-dashboard.html`/`vault-viewer.html` (the graphify + Understand-Anything code-graph viewers) to the `v1.0.0` "Knowledge Graph" GitHub Release. This vault has no shipped HTML viewer of its own.
- `graphify-out/obsidian/`'s vault is physically flat but virtually nested in the UI by `source_file` frontmatter; `graphify-viewers-out`'s vault got the same treatment after installing the `graphify` CLI (Graphify-Labs/graphify) directly in this environment — both PRs (#10, #11) merged.
- **Wiki Vault editing**: `vault-viewer.html` now supports real edit+push, but ONLY for the Wiki Vault (`vaultKey === 'wiki'`) — see [[Wiki Vault editing + push-to-PR, scoped to one vault only]]. Pushing requires a write-scoped GitHub token (gate copy updated to say so) and always opens a new branch + PR, never a direct commit.
- `wiki-vault/wiki-vault-index.json` (this vault's own tree/graph index, read by `vault-viewer.html`) is stale: 15 notes tracked vs 22 actually on disk. No generator script for it exists in this repo (unlike `graphify-out`'s `build_vault_index.py`) — open question for a future session.
- This environment's Chromium (Playwright-bundled) does not trust the session's proxy CA — real HTTPS navigation fails with `ERR_CERT_AUTHORITY_INVALID`. Standing workaround: `page.route()` network-level mocking of `api.github.com`, used for every Playwright verification in this session so far.
- **Branch hygiene gotcha (this session, non-wiki)**: after a PR merges and its remote branch is auto-deleted, `git checkout <branch>` can silently land on a stale *local* branch ref from before the session's work even started, if that local branch already existed — `git checkout X || git checkout -B X origin/X` does NOT catch this, since the first checkout "succeeds" (just to the wrong commit). Always verify with `git log -1` after a designated-branch restart, or use `git checkout -B X origin/X` unconditionally rather than a fallback pattern.

## Recent Changes
- `graphify-out/obsidian/vault-viewer.html`: added `ghApiWrite()`, `originalContent` snapshot state, `prefetchWikiContent()` (eager content fetch for the small Wiki Vault only), `computePendingChanges()` (snapshot-diff, not incremental tracking), a floating "Changes" badge+panel (pure DOM, outside React, matching the existing gh-gate pattern), `discardChange()`, and `doPush()` (fetch fresh branch head → build tree via the Create Tree API's inline `content:` shortcut → commit → new branch ref → PR).
- Also fixed a real pre-existing bug while implementing this: `/api/files/rename` previously matched the shim's catch-all route and silently no-op'd (returned `{ok:true}` without touching the tree). Added `renameNode()`/`findNodeAndParent()`/`movePrefix()` so rename actually relabels the node + descendants and carries cached content to the new path.
- Updated the connect gate's copy: no longer claims "repo read scope" is universally enough; explains write access is needed for Wiki Vault editing specifically.
- Verified end-to-end with Playwright (network-mocked): modify/create/delete all detected correctly, discard reverts each type, push sends correct tree/commit/ref/PR bodies and clears the pending list after success; confirmed the Changes badge stays hidden for the Code Graph vault (no regression).
- Filed [[Wiki Vault editing + push-to-PR, scoped to one vault only]], linked from `decisions/_index.md`.

## Active Threads
- `wiki-vault/wiki-vault-index.json` staleness (15 vs 22 notes) — needs its generator identified or rebuilt; not blocking, just means some notes are invisible in the viewer's tree until fixed.
- Push-time conflict handling is not implemented (last-write-wins on the tree, no per-file conflict detection) — flagged as a known limitation in the decision, acceptable for now given low edit traffic.
- `.github/workflows/release.yml` should be re-run once this change merges, to publish the editor-capable `vault-viewer.html`.
