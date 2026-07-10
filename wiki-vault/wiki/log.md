# Log

Append-only. New entries go at the top. Never edit past entries.

---

## 2026-07-10 — Vendored okf-skills, made this vault OKF-conformant

User asked to implement scaccogatto/okf-skills (Open Knowledge Format tooling) then change this vault to use it. Scoped it first rather than diving in, given how much existing tooling is wired to the current layout: three explicit questions confirmed with the user — bundle stays in place at `wiki-vault/wiki/` (not moved to OKF's own `.okf/` default), additive not a replacement (every `wiki-*` skill — query/lint/fold/mode/retrieve/ingest/cli — keeps working exactly as before), and restructure existing notes now rather than adopt going forward only.

Vendored the tooling first (`.claude/skills/{okf,validate,visualize}/`, PR #17), then ran the actual migration. OKF's one hard rule (spec §9: non-reserved `.md` needs frontmatter with a non-empty `type`) turned out to already be satisfied by every concept note in the vault — the only real work was the reserved filenames: renamed each category's `_index.md` → `index.md` (OKF's actual reserved name) and stripped their frontmatter entirely per spec, reduced the bundle-root `index.md`'s frontmatter to just `okf_version: "0.1"`, stripped `log.md`'s frontmatter, and deleted `Pushed note.md` (a frontmatter-less push-to-PR smoke-test artifact that was the validator's one real ERROR). Fixed the two functional wikilinks that pointed at old `_index` paths; left everything else matching `_index` alone since it's historical log/decision prose describing past events, not live references.

Deliberately did NOT touch the vendored `wiki`/`wiki-query`/`wiki-ingest`/`wiki-lint` skill docs' own generic `_index.md` scaffold default — that convention is shared across any vault those skills manage, most of which aren't OKF. The correct override point for a single repo is `wiki-vault/CLAUDE.md` (updated with a new "OKF conformance" section), consistent with how every other Custom Mode deviation already works.

Also had to patch `wiki-vault/wiki-vault-index.json` directly (a plain path find/replace across tree/graph/backlinks) since renaming the real files would otherwise 404 in `vault-viewer.html` — no generator script exists for that index in this repo, a pre-existing gap noted again here.

`uv run .claude/skills/validate/scripts/okf_validate.py wiki-vault/wiki --strict` now passes: 0 errors, 46 soft warnings (mostly missing optional `description`/`timestamp` fields on individual notes, plus the deliberately-kept log heading format). Verified the rename didn't break the live viewer with a Playwright pass (network-mocked, as usual this session) — a renamed `index.md` opens cleanly with no leaked frontmatter.

Filed [[Adopt Open Knowledge Format for wiki-vault, additive not a replacement]].

---

## 2026-07-10 — release.yml auto-triggers on asset-file changes

User asked for the Knowledge Graph release to update automatically whenever the contained files change, instead of requiring a manual `workflow_dispatch` re-run each time — a real gap: this exact re-run was forgotten/missed twice earlier in this same session before being caught.

Added `branches: [main]` + `paths:` (the 3 tracked files: `dashboard.html`, `vault-dashboard.html`, `vault-viewer.html`) to the existing `push:` trigger in `.github/workflows/release.yml`, alongside the pre-existing `tags: ["v*"]` trigger. Since the tag-determination script previously required either a real tag push or an explicit `workflow_dispatch` input, added a fallback to `v1.0.0` (the repo's only release) for the new automatic-on-`main` case, and changed the dispatch input from `required: true` to `required: false` to match.

One disclosed tradeoff: GitHub Actions applies `paths` filtering across the whole `push` trigger, not per ref-type, so a real `v*` tag push would now also need to touch one of the 3 files to auto-fire. Every release in this repo's history has gone out via manual `workflow_dispatch`, never a real tag push, so this is a theoretical regression rather than an observed one — `workflow_dispatch` remains available regardless.

Marked the older [[Re-run release.yml to refresh the Knowledge Graph release assets]] convention as superseded (not deleted — it still documents the underlying mechanics accurately) and filed [[release.yml now runs automatically on asset-file changes]] as the current decision. Not yet exercised for real — no push touching the 3 files has landed on `main` since this change went in.

---

## 2026-07-10 — Wiki Vault editor + push-to-PR; caught a local branch-restart bug along the way

User asked to turn `vault-viewer.html` into a full editor with a "list and push changes" button. Before building, asked three scoping questions rather than assuming: which vault(s) (answer: Wiki Vault only — Code Graph/Viewers Graph are graphify-generated and would just get overwritten), where pushes land (answer: new branch + PR, not a direct commit), and whether a write-scoped token was acceptable given the real security tradeoff (answer: yes, with gate copy updated to disclose it).

Implementation: rather than hooking every write/rename/delete route to track deltas incrementally, eagerly prefetch every Wiki Vault note (only 22, ~120KB) into an `originalContent` snapshot at connect time, then compute the change list as a plain diff against `contentCache` on demand. Also found and fixed a real pre-existing bug in the process: `/api/files/rename` silently no-op'd (matched the catch-all route, never touched the tree) — added proper `renameNode()` tree-move logic. Push flow: fetch the branch's current head+tree fresh (not the stale connect-time snapshot), build a new tree via the Create Tree API's inline `content:` blob-creation shortcut, commit, create a new branch ref, open a PR.

Verified end-to-end with Playwright (network-mocked, same CA-trust workaround as prior sessions): edit+save shows as modified, a raw `/api/files/content` PUT to a new path shows as created, a DELETE shows as deleted, discard correctly reverts each type (including re-inserting a deleted node with original content), and push sends exactly the expected tree/commit/ref/PR request bodies, clearing the pending list on success. Confirmed no regression: the Changes badge stays hidden for the Code Graph vault.

Also, mid-session, tripped over a real local git bug unrelated to the feature work: after PR #11 merged and GitHub auto-deleted its remote branch, `git checkout claude/skills-repo-integration-1ssho4 || git checkout -B ... origin/main` landed on a *stale local* branch ref from before the session started (the checkout "succeeded," so the `||` fallback never ran) — this briefly looked like main had been force-pushed/wiped (missing `graphify-out/`, HEAD sitting on a `KillgoreAlpha` commit from the earlier Stop-hook signature warning). Verified via `git fetch` + `git log origin/main` that the real remote history was completely intact before touching anything further, then fixed local `main` with an unconditional `git checkout -B main origin/main`. Filed as a fact in `hot.md` rather than a formal gotcha page (single occurrence, already fixed, low reuse value) — reconsider promoting it if it recurs.

Filed [[Wiki Vault editing + push-to-PR, scoped to one vault only]], linked from `decisions/_index.md`. Also noted (not yet fixed): `wiki-vault/wiki-vault-index.json` is stale relative to the 22 real notes on disk — this predates and is unrelated to this change but limits what's visible/editable in the viewer's tree today.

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
