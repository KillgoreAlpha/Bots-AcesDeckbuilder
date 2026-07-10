---
type: meta
title: "Hot Cache"
updated: 2026-07-10T12:50:00
---

# Recent Context

## Last Updated
2026-07-10. Vendored [scaccogatto/okf-skills](https://github.com/scaccogatto/okf-skills) (Open Knowledge Format tooling) and made this vault OKF-conformant — additive, not a replacement of any existing wiki-* tooling. `_index.md` → `index.md` per category, reserved-file frontmatter stripped per spec, `okf_version` on the bundle root. `uv run .claude/skills/validate/scripts/okf_validate.py wiki-vault/wiki --strict` now passes clean.

## Key Recent Facts
- This vault (`wiki-vault/`) is a second brain for maintaining Bots-AcesDeckbuilder — decisions, conventions, gotchas — separate from graphify's code graph vault at `graphify-out/obsidian/`.
- Structure: `wiki/domains/`, `wiki/decisions/`, `wiki/conventions/`, `wiki/gotchas/` (custom, not a stock mode) — **now also a conformant [Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog/tree/main/okf) bundle**. See [[Adopt Open Knowledge Format for wiki-vault, additive not a replacement]]. Each category's `index.md` (renamed from `_index.md`) carries no frontmatter; the bundle-root `wiki/index.md` carries only `okf_version: "0.1"`; `wiki/log.md` carries none. Every concept note already had `type` in frontmatter, satisfying OKF's one hard rule with zero changes needed there.
- Auto-commit is enabled for `wiki-vault/wiki/`, `.raw/`, `.vault-meta/` only.
- `.github/workflows/release.yml` is NOT part of `wiki-vault/` — it publishes `dashboard.html`/`vault-dashboard.html`/`vault-viewer.html` (the graphify + Understand-Anything code-graph viewers) to the `v1.0.0` "Knowledge Graph" GitHub Release. Triggers automatically on push to `main` when one of those 3 files changes, confirmed working end-to-end (first real fire: run for the "Rename Vault Viewer" PR #15 merge).
- `graphify-out/obsidian/`'s vault is physically flat but virtually nested in the UI by `source_file` frontmatter; `graphify-viewers-out`'s vault got the same treatment. Both untouched by the OKF work — they're `graphify`-generated, never in scope.
- **Wiki Vault editing**: `vault-viewer.html` supports real edit+push, ONLY for the Wiki Vault (`vaultKey === 'wiki'`) — see [[Wiki Vault editing + push-to-PR, scoped to one vault only]]. Already used for real once (PR #14, a smoke-test note since deleted as part of the OKF cleanup — it was the one file failing OKF's hard rule, having no frontmatter at all).
- `wiki-vault/wiki-vault-index.json` was stale (15 vs 22 notes) before this session's OKF work and still is — that gap predates and is unrelated to the rename; the rename itself was patched directly into the existing (still-stale) JSON via a one-off Python script, not a real generator run, since no generator script for this index exists in this repo.
- This environment's Chromium (Playwright-bundled) does not trust the session's proxy CA — real HTTPS navigation fails with `ERR_CERT_AUTHORITY_INVALID`. Standing workaround: `page.route()` network-level mocking of `api.github.com`, used for every Playwright verification this session, including this one.
- **Branch hygiene gotcha (non-wiki)**: after a PR merges and its remote branch auto-deletes, a plain `git checkout X || git checkout -B X origin/X` can silently land on a stale local ref if `X` already existed locally (the first checkout "succeeds" to the wrong commit). Always verify with `git log -1`, or use `git checkout -B X origin/X` unconditionally. The repo owner has since enabled "delete head branches on merge" in GitHub settings, resolving the remote side of this friction.

## Recent Changes
- Vendored `okf-skills` into `.claude/skills/{okf,validate,visualize}/` (source: `.claude/vendor/okf-skills/`), registered in `.claude/CLAUDE.md`.
- Renamed `wiki-vault/wiki/{domains,decisions,conventions,gotchas}/_index.md` → `index.md`, stripped their frontmatter (OKF §6: index.md carries none).
- `wiki-vault/wiki/index.md`: frontmatter reduced to only `okf_version: "0.1"` (OKF's one exception for a bundle-root index); moved the lost `updated` date into body prose.
- `wiki-vault/wiki/log.md`: stripped frontmatter entirely (OKF §7). Kept the dated-heading titles as-is (soft warning, not an error — not worth a lossy rewrite of historical entries).
- Deleted `wiki-vault/wiki/Pushed note.md` — the frontmatter-less push-to-PR smoke-test artifact; it was the validator's one real ERROR.
- Fixed the two functional wikilinks pointing at old `_index` paths (root `index.md`'s Sections list, `overview.md`'s See Also) — everything else matching `_index` in the vault is historical log/decision prose, correctly left untouched.
- Patched `wiki-vault/wiki-vault-index.json` directly (tree/graph/backlinks path rename) since no generator exists for it.
- Deliberately did NOT touch the vendored `wiki`/`wiki-query`/`wiki-ingest`/`wiki-lint` skill docs' own generic `_index.md` scaffold convention — that's shared across any vault those skills manage; the correct override lives in `wiki-vault/CLAUDE.md` (updated), same pattern as every other Custom Mode deviation.
- Verified with Playwright (network-mocked) that a renamed `index.md` opens correctly in `vault-viewer.html` — clean render, no leaked frontmatter, correct tree position.
- Filed [[Adopt Open Knowledge Format for wiki-vault, additive not a replacement]], linked from `decisions/index.md`.

## Active Threads
- `wiki-vault/wiki-vault-index.json` staleness (15 vs 22 notes, pre-existing) — still needs its generator identified or rebuilt.
- Push-time conflict handling is still not implemented in the Wiki Vault editor (last-write-wins, no per-file conflict detection) — known limitation, acceptable given low edit traffic.
- The 46 soft OKF warnings (mostly missing `description`/`timestamp` on individual notes) were left as documented gaps, not backfilled — real content judgment per note, out of scope for what was asked.
