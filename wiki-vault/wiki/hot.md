---
type: meta
title: "Hot Cache"
updated: 2026-07-10T11:15:00
---

# Recent Context

## Last Updated
2026-07-10. Built a virtual (source_file-frontmatter-derived) folder tree for `graphify-out/obsidian/`'s flat vault, and made clicking a file in the tree while graph view is open fly-to/highlight the node instead of opening it. Verified with Playwright against a mocked GitHub API (real network hits this environment's proxy CA, which Chromium's bundled root store doesn't trust — route-level mocking sidesteps that entirely).

## Key Recent Facts
- This vault (`wiki-vault/`) is a second brain for maintaining Bots-AcesDeckbuilder — decisions, conventions, gotchas — separate from graphify's code graph vault at `graphify-out/obsidian/`.
- Structure: `wiki/domains/`, `wiki/decisions/`, `wiki/conventions/`, `wiki/gotchas/` (custom, not a stock mode).
- Auto-commit is enabled for `wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only.
- `.github/workflows/release.yml` is NOT part of `wiki-vault/` — it publishes `dashboard.html`/`vault-dashboard.html`/`vault-viewer.html` (the graphify + Understand-Anything code-graph viewers) to the `v1.0.0` "Knowledge Graph" GitHub Release. This vault has no shipped HTML viewer of its own.
- `graphify-out/obsidian/`'s vault is still physically flat (one directory, 1442 notes) but its tree is now virtually nested in the UI by each note's `source_file` frontmatter — see [[Virtual folder tree from source_file frontmatter, not physical restructuring]]. `graphify-viewers-out`'s vault is NOT yet regenerated the same way (needs the `graphify` CLI, unavailable in this environment) — still flat in the UI.
- `vault-viewer.html`'s live-fetch shim has now been debugged/extended through several real, reproduced-with-Playwright changes — see gotchas in `gotchas/_index.md` and the virtual-tree decision. The pattern each time: reproduce first (don't guess), find the exact root cause/mechanism, change it, re-verify with the same repro.
- This environment's Chromium (Playwright-bundled) does not trust the session's proxy CA (`/root/.ccr/ca-bundle.crt`) even though curl/node do — real HTTPS navigation in the browser fails with `ERR_CERT_AUTHORITY_INVALID`. Workaround used: `page.route()` network-level mocking of `api.github.com` responses, which never touches the real network/TLS at all. Did not attempt to fix Chromium's trust store (out of scope, and disabling cert verification is against session policy).

## Recent Changes
- `scripts/build_vault_index.py`: tree builder now groups notes into a genuinely nested tree by `Path(source_file).parent`, with an `(unclassified)` folder for notes lacking `source_file`. File leaves get a `diskPath` field (the real flat on-disk filename) whenever it diverges from the virtual nested `path`.
- `graphify-out/obsidian/vault-viewer.html` shim: added `realPath()`/`diskPathByPath` map (used by `fetchNoteContent` to resolve virtual→real paths), widened `resolveTarget` to match wikilinks by bare `name` too, and added a capture-phase `document` click listener that, when `.graph-view` is open, intercepts sidebar file-row clicks and drives the graph's own "Find node…" search (native value + `input` event, then clicks the exact `.gnr-path` match) instead of letting the row open the file.
- Regenerated `graphify-out/obsidian/vault-index.json` in place (1442 notes preserved, 310 top-level tree entries).
- Filed decision [[Virtual folder tree from source_file frontmatter, not physical restructuring]], cross-linked from the pre-existing [[Tree data must be genuinely nested, not flat paths with slashes]] gotcha (added a 2026-07-10 update note there) and from [[Re-run release.yml to refresh the Knowledge Graph release assets]].
- Updated `decisions/_index.md` to link the new decision.

## Active Threads
- `graphify-viewers-out/graphify-out/obsidian/vault-index.json` still needs the same virtual-nesting regeneration — blocked on the `graphify` CLI not being available in this environment; run `bash scripts/build-viewers-graph.sh` (which now calls the updated `build_vault_index.py`) wherever that CLI exists.
- `.github/workflows/release.yml` should be re-run to publish the updated `vault-viewer.html` — this time a real content change, not a no-op.
