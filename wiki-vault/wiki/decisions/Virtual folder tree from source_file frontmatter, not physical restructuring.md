---
type: decision
status: active
date: 2026-07-10
created: 2026-07-10
updated: 2026-07-10
tags:
  - decision
related:
  - "[[Tree data must be genuinely nested, not flat paths with slashes]]"
  - "[[Re-run release.yml to refresh the Knowledge Graph release assets]]"
---

# Virtual folder tree from source_file frontmatter, not physical restructuring

## Context

`graphify-out/obsidian/`'s vault is physically flat by design (one `.md` note per graph node, all 1442 files in a single directory — see [[Tree data must be genuinely nested, not flat paths with slashes]]). The file tree in `vault-viewer.html`/`vault-dashboard.html` inherited that flatness, showing a single unnavigable list instead of anything resembling the app's real `components/`, `pages/`, `lib/` structure. The user asked for folder-like organization plus a second change: clicking a file in the tree while the graph view is open should fly the camera to that node instead of opening the note.

## Decision

Kept the vault physically flat (no `graphify export obsidian` behavior change, no CLI involvement) and instead built a **virtual** folder tree in `scripts/build_vault_index.py`, grouping each note under its `source_file` frontmatter's directory (e.g. `DeckStats.md`'s `source_file: "components/deck-builder/BuildTab.tsx"` nests it under `components/deck-builder/` in the tree). Notes with no `source_file` land in an `(unclassified)` folder. Since the tree's virtual `path` no longer matches the note's real on-disk filename once nested, each file leaf carries a `diskPath` field (the real flat filename) whenever the two diverge.

`vault-viewer.html`'s shim gained a `realPath(path)` helper (walks `DATA.tree` once, caches a `path -> diskPath` map) used everywhere content is actually fetched from GitHub (`fetchNoteContent`). `resolveTarget` (wikilink resolution) now matches on the leaf's bare `name` first, not just the full nested `path`, since wikilinks reference notes by filename, not by their new virtual location.

For the graph-view fly-to behavior: rather than reaching into the vendored, minified WebObsidian React bundle to intercept its internal `openFile`/graph-node click handlers, the shim adds one capture-phase `click` listener on `document`. When a `.tree-row[data-path]:not(.folder)` is clicked and `.graph-view` is present in the DOM, it prevents the default open, then drives the graph view's own existing "Find node…" search box programmatically (native input value setter + `input` event, matching the exact result by `.gnr-path` text, then a real `.click()` on that result button) — exactly replicating what a user typing and clicking would do, reusing the app's own fly-to/highlight mechanism (`tt()` internally) instead of reimplementing it.

## Why

- **No CLI dependency**: regenerating `vault-index.json` only needs the existing vault dir + `graph.json`, both already on disk — no `graphify` binary required, unlike a full `graphify export obsidian` rebuild.
- **No physical move**: renaming/moving 1442 files to real subfolders would break every note's identity (the flat filename *is* the graph node id everywhere else — `graph.nodes[].id`, `backlinks`, `communityGroups`) for a purely cosmetic tree view. Virtual nesting gets the same navigability without touching graph semantics.
- **Reusing the existing search-driven fly-to** avoids patching minified third-party bundle internals (fragile, hard to verify, high blast radius if wrong) — the shim only ever talks to the app through its own already-wired UI surface (DOM classes, an `<input>`, button clicks), the same boundary the rest of the live-fetch shim already respects.

## Consequences

- `wiki-vault`'s own tree (already physically nested) and `graphify-viewers-out`'s vault (still flat, not yet regenerated — needs the `graphify` CLI, unavailable in this environment) are unaffected by this change until their own `vault-index.json` is rebuilt via `scripts/build-viewers-graph.sh`.
- Any code search result (`searchVaultLive`) still returns the real flat filename, not the virtual nested path — clicking a search hit opens the file correctly (fetch still works via `realPath`'s fallback-to-identity), but won't visually highlight the matching row in a newly-expanded tree branch. Not fixed here; out of scope.
- Verified via Playwright against a local mock of the GitHub API (network-mocked at the route level to avoid this environment's proxy/CA setup, which Chromium's bundled root store doesn't trust) rather than a live token — confirmed nested folders render, `diskPath` resolves real content correctly, and clicking a nested file while graph view is open flies to/highlights the node without opening a tab, while the exact same click opens the file normally when graph view is closed.
- Needs `.github/workflows/release.yml` re-run (see [[Re-run release.yml to refresh the Knowledge Graph release assets]]) to publish the updated `vault-viewer.html` to the `v1.0.0` release — this time it's a real shell-code change, not a no-op refresh.

## Connections

- [[Tree data must be genuinely nested, not flat paths with slashes]]
- [[Re-run release.yml to refresh the Knowledge Graph release assets]]
