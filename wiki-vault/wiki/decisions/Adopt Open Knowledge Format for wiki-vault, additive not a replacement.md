---
type: decision
status: active
date: 2026-07-10
created: 2026-07-10
updated: 2026-07-10
tags:
  - decision
related:
  - "[[wiki-vault is a separate vault from graphify-out-obsidian]]"
---

# Adopt Open Knowledge Format for wiki-vault, additive not a replacement

## Context

User asked to implement [scaccogatto/okf-skills](https://github.com/scaccogatto/okf-skills) (a toolkit for the Open Knowledge Format — markdown + YAML frontmatter knowledge, vendor-neutral, Apache-2.0 spec by the Google Cloud Data Cloud team) and then change this vault to use it. Given the vault already has a lot of purpose-built tooling wired to its current layout — `vault-viewer.html`'s live-fetch shim, the Wiki Vault edit+push-to-PR feature, and the claude-obsidian `wiki-*` skills (query/lint/fold/mode/retrieve/ingest/cli) — this needed scoping before touching anything, not just diving in.

## Decision

Three explicit scoping calls, all confirmed with the user before implementation:

1. **Bundle stays at `wiki-vault/wiki/`** — not moved to OKF's own default `.okf/` location. No path changes needed anywhere else.
2. **Additive, not a replacement** — every existing `wiki-*` skill (query, lint, fold, mode, retrieve, ingest, cli) keeps running exactly as before. OKF just makes the existing frontmatter/structure conformant to a portable standard; `/okf`, `/validate`, `/visualize` (vendored in a separate PR, `.claude/skills/{okf,validate,visualize}/`) are added capability, not replaced tooling.
3. **Restructure existing notes now**, not just adopt going forward.

### What actually changed

OKF's one hard rule (spec §9) is minimal: every non-reserved `.md` needs parseable YAML frontmatter with a non-empty `type`. Every concept note in this vault already had that (`type: decision`/`convention`/`gotcha`/`domain`) — nothing to do there. What needed fixing was the **reserved filenames**:

- Renamed each category's `_index.md` → `index.md` (OKF's actual reserved name — the underscore-prefixed convention predates this and was never OKF-aware) and stripped their `type: index` frontmatter entirely, since OKF requires `index.md` carry none.
- `wiki-vault/wiki/index.md` (bundle root): stripped its frontmatter down to only `okf_version: "0.1"` (the one exception OKF allows for a root index), moving its `updated` date into the body prose instead of losing it.
- `wiki-vault/wiki/log.md`: stripped its frontmatter entirely (OKF §7: log.md carries none). Left the dated-heading *titles* alone (`## 2026-07-10 — Title`, not OKF's bare `## YYYY-MM-DD` template) — a soft validator warning, not an error, and the titles carry real skimming value across a growing append-only log; not worth the lossy rewrite of every historical entry for a warning.
- Fixed the two real functional wikilinks that pointed at the old `_index` paths (`wiki-vault/wiki/index.md`'s "Sections" list, `overview.md`'s "See Also") — everything else matching `_index` in the vault is historical log/decision prose describing past events, correctly left untouched per the log's own "never edit past entries" rule.
- Deleted `wiki-vault/wiki/Pushed note.md` — a frontmatter-less smoke-test artifact from verifying the push-to-PR feature (PR #14) that happened to be the validator's one real `ERROR`.
- Patched `wiki-vault/wiki-vault-index.json` (the tree/graph/backlinks index `vault-viewer.html` reads) to match the renames directly, since no generator script for it exists in this repo (see [[Wiki Vault editing + push-to-PR, scoped to one vault only]] for that pre-existing gap) — a plain path find/replace across `tree`/`graph.nodes`/`graph.edges`/`backlinks`.

**Deliberately not touched**: the vendored `wiki`/`wiki-query`/`wiki-ingest`/`wiki-lint` skill docs (`.claude/skills/wiki*/SKILL.md`) still describe `_index.md` as their own generic default scaffold convention. That default is used across *any* vault those skills manage, most of which aren't OKF and don't want frontmatter-less index files — the correct override point for a single repo's convention is this file (`wiki-vault/CLAUDE.md`), consistent with how every other Custom Mode deviation (the domains/decisions/conventions/gotchas layout itself) was never patched into the generic skill files either.

## Why

- OKF's minimalism (one hard rule, everything else soft/optional) meant near-zero cost to become conformant — the vault's existing discipline (frontmatter with `type` on every note, `index.md`/`log.md` reserved-name convention already half-followed via `_index.md`) did almost all the work already.
- Full replacement would have meant losing real, already-built capability (search, linting, retrieval, log-folding) that OKF's own toolchain doesn't provide (it ships no hooks, no query engine, no viewer) — not a fair trade for a "portable standard" badge on a single-repo vault.

## Consequences

- `uv run .claude/skills/validate/scripts/okf_validate.py wiki-vault/wiki --strict` now passes (0 errors, 46 soft warnings — mostly recommended `description`/`timestamp` fields left unfilled per-note, and the intentionally-kept log heading format).
- Verified with Playwright (network-mocked, same standing workaround as every other viewer change this session) that a renamed `index.md` still opens correctly in `vault-viewer.html` with clean rendering — no leaked frontmatter dashes, tree shows it in the right place, content intact.
- `graphify-out/obsidian/` and `graphify-viewers-out/`'s vaults are untouched — they're `graphify`-generated, not hand-curated, and were never in scope (same reasoning as [[Wiki Vault editing + push-to-PR, scoped to one vault only]]'s Wiki-Vault-only scoping).
- Optional-field warnings (`description`, `timestamp` on ~20 notes) were left as known, documented gaps rather than backfilled — real content judgment per note, not a mechanical fix, and out of scope for what was actually asked.

## Connections

- [[wiki-vault is a separate vault from graphify-out-obsidian]]
- [[Wiki Vault editing + push-to-PR, scoped to one vault only]]
