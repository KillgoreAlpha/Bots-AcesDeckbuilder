---
type: decision
title: "Skip confirm() dialogs for ephemeral vault-viewer writes"
status: active
date: 2026-07-10
created: 2026-07-10
updated: 2026-07-10
tags:
  - decision
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
---

# Skip confirm() dialogs for ephemeral vault-viewer writes

## Context

`vault-viewer.html`'s Delete action used the native `window.confirm()`, which renders as an ugly browser-chrome "this page says" dialog. Replacing it with a nicer in-app modal isn't a data-layer fix: `confirm()` is synchronous and blocking, so every call site (`doDelete`, `doDeleteMany`, the tab-context-menu delete) would need to be converted from `if (confirm(...))` to `if (await customConfirm(...))` -- a real source patch to the vendored WebObsidian app, not just the shim.

## Decision

Stub `window.confirm` to always return `true` in the shim, same pattern as the existing `WebSocket` stub for browser APIs this offline/live-fetch context doesn't need for real. No custom replacement dialog was built.

## Why

Every write in this viewer is already ephemeral and in-session only (see [[Live-fetch viewers instead of embedding vault data]]) -- nothing here ever reaches GitHub, and reloading the page restores the live vault from scratch. An accidental delete costs a page refresh, not real data. Given that, the honest tradeoff was: keep the confirmation step and accept the native dialog's ugliness, or drop the confirmation step and get a cleaner interaction. User chose to drop it.

## Consequences

- Delete (and delete-many, and any other `confirm()`-gated action in the app, since the stub is global) now happens immediately with no confirmation step at all.
- If a real write-back-to-GitHub feature is ever added to this viewer, this decision needs revisiting -- an instant, unconfirmed delete against a *real* persistent backend is a much bigger deal than against an in-memory session cache.

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
