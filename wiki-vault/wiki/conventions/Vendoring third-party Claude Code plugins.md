---
type: convention
title: "Vendoring third-party Claude Code plugins"
status: active
created: 2026-07-10
updated: 2026-07-10
tags:
  - convention
related:
  - "[[wiki-vault is a separate vault from graphify-out-obsidian]]"
---

# Vendoring third-party Claude Code plugins

## Rule

When adding a third-party Claude Code plugin (Understand-Anything, claude-obsidian):

1. Clone/copy the plugin's full source to `.claude/vendor/<plugin-name>/` (excluding `.git`).
2. Copy only the `skills/` and `agents/` the project doesn't already have (check for name collisions and near-duplicate skills — e.g. claude-obsidian bundles its own `obsidian-bases`/`obsidian-markdown`/`defuddle`, but this project already had the preferred `kepano/obsidian-skills` versions, so those three were skipped) into `.claude/skills/` and `.claude/agents/` (top-level, flat) so Claude Code actually discovers them.
3. Copy `commands/*.md` into `.claude/commands/`.
4. Wire any hooks the plugin wants into `.claude/settings.json` by hand — merge into existing `SessionStart`/`PostToolUse`/etc. arrays as additional entries, don't overwrite. Adapt any hardcoded paths the plugin assumes (e.g. `scripts/foo.sh` assuming vault root == plugin root) to point at the actual vendored/target location.
5. Document the plugin's triggers and any repo-specific path adaptations in `CLAUDE.md` (root) and `.claude/CLAUDE.md` (trigger registry).

## Why

This keeps every plugin's actual source auditable and diffable in this repo (not a magic `~/.claude/plugins/` install that could silently update or vanish), while still making its skills/commands/agents/hooks first-class and discoverable. It also forces an explicit adaptation step for any path assumptions the plugin makes about its own deployment model, since those assumptions rarely hold once vendored into someone else's repo.

## Example

`.claude/vendor/understand-anything-plugin/` (Understand-Anything dashboard source) and `.claude/vendor/claude-obsidian/` (this wiki plugin) both follow this pattern. `.graphifyignore` excludes `/.claude/` wholesale, so vendored plugin source never pollutes graphify's own code graph.

## Connections

- [[wiki-vault is a separate vault from graphify-out-obsidian]]
