---
type: meta
title: "Hot Cache"
updated: 2026-07-10T09:50:00
---

# Recent Context

## Last Updated
2026-07-10. Filed 4 gotchas + 1 decision from debugging a run of real vault-viewer.html bugs (Tags crash, Delete no-op, New note/canvas/folder/Daily note no-op, confirm() dialog removal).

## Key Recent Facts
- This vault (`wiki-vault/`) is a second brain for maintaining Bots-AcesDeckbuilder — decisions, conventions, gotchas — separate from graphify's code graph vault at `graphify-out/obsidian/`.
- Structure: `wiki/domains/`, `wiki/decisions/`, `wiki/conventions/`, `wiki/gotchas/` (custom, not a stock mode).
- Auto-commit is enabled for `wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only.
- `vault-viewer.html`'s live-fetch shim has now been debugged through several real, reproduced-with-Playwright bugs — see the 4 new gotchas below. The pattern each time: reproduce first (don't guess), find the exact root cause, fix, re-verify with the same repro.

## Recent Changes
- Created gotchas: [[Route matching by path ignores HTTP method]], [[Shim response shape must match the app's API contract exactly]], [[Unhandled promise rejections look like a button doing nothing]], [[Tree data must be genuinely nested, not flat paths with slashes]].
- Created decision: [[Skip confirm() dialogs for ephemeral vault-viewer writes]].
- Updated `gotchas/_index.md` and `decisions/_index.md` to link all of the above.

## Active Threads
- No open threads. Vault content now reflects real institutional knowledge from this session's debugging work, not just the initial scaffold. Next natural step: keep filing decisions/gotchas as they come up, or run `/wiki-lint` given the vault has grown past a handful of entries.
