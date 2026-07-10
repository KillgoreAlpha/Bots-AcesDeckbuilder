---
type: gotcha
title: "Shim response shape must match the app's API contract exactly"
severity: high
created: 2026-07-10
updated: 2026-07-10
tags:
  - gotcha
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
---

# Shim response shape must match the app's API contract exactly

## Symptom

Clicking the "Tags" tab in vault-viewer.html's left sidebar blanked the entire app to a white screen, with a console error: `TypeError: Cannot read properties of undefined (reading 'length')`.

## Root Cause

WebObsidian's `api.tags()` expects `{ tags: [...] }`, but the shim's `/api/tags` route returned the bare array (`json(DATA.tags)` instead of `json({ tags: DATA.tags })`). `TagsPanel` did `setTags(r.tags)` -- reading `.tags` off an array gives `undefined` -- and its render then called `tags.length` on `undefined`. WebObsidian has no error boundary around this, so a single component throwing during render unmounted the entire React tree, not just that panel.

## Fix

When faking a REST API's responses, the response *shape* has to match the real contract exactly, even for fields that look redundant (wrapping a bare array in `{ tags: [...] }`). Diff every route handler against the actual `api.ts` type signatures rather than assuming "returns the right data" is enough -- it also has to be wrapped correctly.

## Where This Has Bitten Us

- `/api/tags` (this bug) -- caught by actually opening the Tags tab in a headless browser and checking for a JS exception, not just checking that the route responds with *some* JSON.

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
