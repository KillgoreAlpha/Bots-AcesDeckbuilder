---
type: decision
title: "Live-fetch viewers instead of embedding vault data"
status: active
date: 2026-07-10
created: 2026-07-10
updated: 2026-07-10
tags:
  - decision
related:
  - "[[GitHub Contents API 1MB limit -- use git blobs instead]]"
  - "[[Exclude .claude and CLAUDE.md from graphify]]"
---

# Live-fetch viewers instead of embedding vault data

## Context

Three standalone HTML artifacts existed for browsing this project's knowledge graphs: `dashboard.html` (Understand-Anything), `vault-dashboard.html`, and `vault-viewer.html` (both graphify/Obsidian). All three originally embedded the entire graph/vault as a JSON blob baked into the HTML file at build time. Since `J3fwt/Bots-AcesDeckbuilder` is a **private** repo, an embedded artifact means anyone who gets the HTML file gets the data forever, with no revocation and no freshness guarantee.

## Decision

All three viewers now show a small connect screen on open, asking for a GitHub personal access token (repo read scope). The token lives only in that browser tab's `sessionStorage` — never written to disk, never baked into the file. Each viewer fetches its data live from the GitHub API at open time:
- `dashboard.html` fetches `knowledge-graph.json`/`meta.json`/`config.json`/source files live via the Contents API, reusing the plugin's existing `TokenGate.tsx` UI unchanged.
- `vault-dashboard.html` fetches `graph.json` + `.graphify_labels.json` live and aggregates communities in JS.
- `vault-viewer.html` fetches a small committed `vault-index.json` (tree/graph/backlinks/tags, no note text) once, then fetches each note's content lazily via the Git Blobs API when opened, with full-text search routed through GitHub's code search API instead of a local index.

## Why

Embedding was the simplest thing to build first, but "private repo + embedded data" is a real leak: the HTML file itself becomes an unrevokable copy of everything. Live-fetch means access is governed by whatever token the viewer's user has — revoke the token, lose access. It also keeps the artifacts small (`vault-viewer.html` dropped from 16.4MB to ~8MB) since there's no embedded 7-8MB JSON blob anymore.

## Consequences

- Opening any of the three viewers now requires a GitHub PAT with repo read access — no more "just double-click and it works offline."
- `vault-viewer.html`'s full-text search depends on GitHub's code search API rate limits (much stricter than the REST API) rather than being instant/local.
- The three release assets need re-uploading via `.github/workflows/release.yml` whenever the underlying data changes; see `graphify-out/obsidian/vault-index.json` regeneration in [[Exclude .claude and CLAUDE.md from graphify]].

## Connections

- [[GitHub Contents API 1MB limit -- use git blobs instead]]
- [[Exclude .claude and CLAUDE.md from graphify]]
- [[Re-run release.yml to refresh the Knowledge Graph release assets]]
