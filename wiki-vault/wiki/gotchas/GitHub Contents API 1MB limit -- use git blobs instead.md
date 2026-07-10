---
type: gotcha
title: "GitHub Contents API 1MB limit -- use git blobs instead"
severity: medium
created: 2026-07-10
updated: 2026-07-10
tags:
  - gotcha
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
---

# GitHub Contents API 1MB limit -- use git blobs instead

## Symptom

Live-fetching a repo file via `GET /repos/{owner}/{repo}/contents/{path}` (even with `Accept: application/vnd.github.raw`) fails or behaves inconsistently once the file is larger than ~1MB — `graphify-out/graph.json` in this repo is 8.3MB.

## Root Cause

The Contents API is designed for browsing/small-file display; large files hit its size ceiling and the response either omits `content` (falling back to a `download_url` you'd need a second request for) or otherwise isn't reliable at this size.

## Fix

For anything that might exceed ~1MB, use the Git Trees + Git Blobs API instead:
1. `GET /repos/{owner}/{repo}/git/trees/{branch}?recursive=1` — one call, returns every file's path + blob `sha` (no content).
2. `GET /repos/{owner}/{repo}/git/blobs/{sha}` — returns the full base64-encoded content regardless of size (supports up to 100MB), no separate size-tiering behavior to work around.

Decode with a proper UTF-8-safe base64 decode (`atob` + `Uint8Array` + `TextDecoder`, not the classic `decodeURIComponent(escape(atob(...)))` hack) since graph data can contain non-ASCII labels.

## Where This Has Bitten Us

`vault-dashboard.html` and `vault-viewer.html` both need to fetch `graphify-out/graph.json` (8.3MB) and `graphify-out/obsidian/vault-index.json` (~500KB-3MB depending on graph size) live — both use the tree+blob pattern uniformly rather than mixing Contents API for small files and blobs for large ones, for consistency.

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
