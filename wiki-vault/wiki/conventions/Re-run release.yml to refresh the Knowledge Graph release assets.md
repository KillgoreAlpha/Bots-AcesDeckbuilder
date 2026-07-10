---
type: convention
title: "Re-run release.yml to refresh the Knowledge Graph release assets"
status: superseded
created: 2026-07-10
updated: 2026-07-10
tags:
  - convention
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
  - "[[wiki-vault is a separate vault from graphify-out-obsidian]]"
  - "[[release.yml now runs automatically on asset-file changes]]"
---

# Re-run release.yml to refresh the Knowledge Graph release assets

> **Superseded 2026-07-10**: `release.yml` now triggers automatically on push to `main` when one of the three tracked files changes — manual `workflow_dispatch` re-runs (below) are now only needed for edge cases (e.g. force-refreshing without a file change). See [[release.yml now runs automatically on asset-file changes]].

## Rule

`.github/workflows/release.yml` is the only way `dashboard.html`, `vault-dashboard.html`, and `vault-viewer.html` get published/updated. It's not tied to `wiki-vault/` — don't confuse the two.

- Runs automatically on push to `main` when `.understand-anything/dashboard.html`, `graphify-out/obsidian/vault-dashboard.html`, or `graphify-out/obsidian/vault-viewer.html` changes; also on a `v*` tag push, or manually via `workflow_dispatch` with an optional `tag` input (defaults to `v1.0.0`).
- Steps: `npm ci` → `npm run build` → `gh release create` (new tag) or `gh release upload --clobber` (existing tag, e.g. `v1.0.0`, named "Knowledge Graph").
- Uploads exactly three files, unchanged since the build step doesn't regenerate `graphify-out/` or `.understand-anything/` itself — it just packages whatever is already committed:
  - `.understand-anything/dashboard.html` (Understand-Anything plugin's own dashboard)
  - `graphify-out/obsidian/vault-dashboard.html` (graphify code-graph dashboard)
  - `graphify-out/obsidian/vault-viewer.html` (graphify code-graph note viewer)
- The workflow also removes a stale `graph.html` asset left over from before the graph outgrew the 5000-node HTML viz limit — a no-op once that asset is gone from a given release.

## Why

These three HTML files are the browsable UI for the two **code-graph** vaults (graphify's `graphify-out/obsidian/`, Understand-Anything's own dashboard) — not for `wiki-vault/` (this PKM vault has no shipped HTML viewer; it's read directly as markdown/Obsidian). Since [[Live-fetch viewers instead of embedding vault data]], the HTML shells themselves rarely change — what goes stale is the *data* they live-fetch from the repo (`graphify-out/graph.json`, `vault-index.json`, etc.) via GitHub's API at open time. So re-running this workflow is really about re-publishing the shell after a shell-code change (e.g. a bug fix in the live-fetch logic), not about refreshing data — the data updates automatically the next time a viewer is opened, no re-run needed.

## Example

Triggered manually via `workflow_dispatch` (`ref=main`, `tag=v1.0.0`) after vendoring `mattpocock/skills` into `.claude/skills/` — that change didn't touch the viewer shells at all, so the re-run was a no-op refresh (same content, new upload timestamp), not a required step. Re-run for real when `vault-viewer.html`'s bug fixes (see the four gotchas from the 2026-07-10 debugging session) need to reach the published release asset, not just the committed source.

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
- [[wiki-vault is a separate vault from graphify-out-obsidian]]
