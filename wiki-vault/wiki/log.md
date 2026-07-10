---
type: meta
title: "Log"
tags:
  - log
---

# Log

Append-only. New entries go at the top. Never edit past entries.

---

## 2026-07-10 — Virtual folder tree + graph-view fly-to-node for graphify's viewer

Followed up on the earlier "why is the viewer graph flat?" question with two implementation requests: fold-like organization in `vault-viewer.html`'s file tree, and clicking a tree file while graph view is open should fly to/highlight the node instead of opening it.

Since `graphify-out/obsidian/` is genuinely flat on disk (one .md per graph node) and there's no `graphify` CLI in this environment to reshape that, went virtual instead: `scripts/build_vault_index.py` now groups notes into a nested tree by their `source_file` frontmatter's directory, adding a `diskPath` field on file leaves so the shim can still fetch the real (flat) file. Regenerated `vault-index.json` in place — 1442 notes preserved, real `components/`, `pages/`, `lib/`, etc. folders now appear.

For the graph-view behavior, rather than patching the vendored/minified WebObsidian React bundle's internal click handlers, added one capture-phase `click` listener in the shim that — only while `.graph-view` is in the DOM — drives the graph's own existing "Find node…" search box (found via reading the minified source directly: `tt(de)` is the internal fly-to function, wired to that search input's Enter/click handlers) instead of letting the row's own open-file handler fire.

Verified both with Playwright — but real HTTPS navigation to `api.github.com` inside this environment's bundled Chromium fails with `ERR_CERT_AUTHORITY_INVALID` (the proxy CA that curl/node trust isn't in Chromium's root store). Worked around it with `page.route()` request mocking at the network layer instead of trying to fix Chromium's trust store or disabling cert verification (against session policy either way) — confirmed nested tree renders, content still fetches correctly via the new `diskPath` resolution, and the exact same file-row click flies-to-node in graph view but opens the file normally when graph view is closed.

Filed [[Virtual folder tree from source_file frontmatter, not physical restructuring]], cross-linked from [[Tree data must be genuinely nested, not flat paths with slashes]] (added a dated update note there) and [[Re-run release.yml to refresh the Knowledge Graph release assets]]. Left `graphify-viewers-out`'s vault un-regenerated (same fix applies once the `graphify` CLI is available to run `scripts/build-viewers-graph.sh`) and flagged that `release.yml` needs a real re-run this time, not a no-op.

---

## 2026-07-10 — Documented release.yml as a convention; clarified it's not part of this vault

User asked to vendor `mattpocock/skills` (done: `.claude/vendor/mattpocock-skills/` + 21 skills copied into `.claude/skills/`), then asked to update the "release Knowledge Graph" HTML files via the release workflow. Manually triggered `.github/workflows/release.yml` (`workflow_dispatch`, `tag=v1.0.0`) after confirming with the user — it re-uploaded `dashboard.html`, `vault-dashboard.html`, `vault-viewer.html` to the `v1.0.0` "Knowledge Graph" release successfully (content unchanged, since the vendoring work didn't touch the viewer shells).

User then asked whether that release workflow is part of this wiki vault, and whether the session-start hot-cache injection counts as "referencing the vaults." Clarified: no, `release.yml` publishes the graphify/Understand-Anything code-graph viewers, not anything from `wiki-vault/`; the hot-cache injection is an automatic SessionStart hook reading `wiki/hot.md`, not a deliberate lookup, and its content (vault-viewer.html bug fixes) wasn't used for either task.

Filed [[Re-run release.yml to refresh the Knowledge Graph release assets]] as a convention so this distinction and the workflow's actual behavior (shell-only refresh, not a data refresh — data live-fetches per [[Live-fetch viewers instead of embedding vault data]]) is recorded rather than re-derived next time.

---

## 2026-07-10 — Backfilled gotchas/decisions from vault-viewer.html debugging

Fixed a run of real, user-reported bugs in `vault-viewer.html`'s live-fetch shim, each reproduced with Playwright before and after the fix (not just inferred from reading code):

- Tags tab crashed the whole app to a blank screen (`api.tags()` response-shape mismatch, no error boundary).
- Delete silently did nothing (`DELETE`/`GET /api/files/` share a pathname; route matching only checked path, not method).
- New note/canvas/folder/Daily note silently did nothing (write endpoint was never implemented; unhandled promise rejection, no visible error).
- Along the way: `wiki-vault`'s tree generator was flat with full-path display names instead of real nested folder nodes -- fixed as part of making New folder work.
- Removed the native `confirm()` dialog on delete (user's explicit choice: instant delete, no confirmation, since every edit here is ephemeral/in-session only anyway).

Filed as 4 gotchas + 1 decision (see `gotchas/_index.md` and `decisions/_index.md`) so the next session doesn't have to re-diagnose any of this from scratch. This is also a course-correction on a gap the user flagged directly: the vault existed but wasn't being actively written to as real bugs got fixed this session -- this entry (and the notes above it) are that backfill.

---

## 2026-07-10 — Vault scaffolded

Ran `/wiki` for the first time. Purpose: second brain for Claude to maintain this codebase (not a general PKM vault, not a code graph — that's graphify's job). Chose a custom structure (`domains/`, `decisions/`, `conventions/`, `gotchas/`) over the stock modes, closest to Mode B (GitHub/Repository) blended with Mode D's hot-cache concept.

Seeded with real institutional knowledge already established this session:
- 3 decisions: live-fetch viewers, excluding `.claude/` from graphify, wiki-vault as a separate vault from `graphify-out/obsidian/`.
- 2 conventions: vendoring third-party plugins, the git-safety auto-commit exception for this vault.
- 2 gotchas: the Windows `file://` drive-letter URL quirk, the GitHub Contents API 1MB limit.

Created: `wiki/index.md`, `overview.md`, `hot.md`, this log, 4 section `_index.md` files, 4 `_templates/*.md` (decision/convention/gotcha/domain), and a custom `vault-colors.css` keyed to the actual folder names in use.
