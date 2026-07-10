---
type: convention
title: "Git safety -- never commit without asking (wiki-vault is the exception)"
status: active
created: 2026-07-10
updated: 2026-07-10
tags:
  - convention
related: []
---

# Git safety -- never commit without asking (wiki-vault is the exception)

## Rule

This repo's general rule: never `git commit` unless the user explicitly asks. Every commit made during a session should be traceable to an explicit user request, not an assumption that "this is done, so commit it."

**Scoped exception:** `wiki-vault/wiki/`, `wiki-vault/.raw/`, and `wiki-vault/.vault-meta/` auto-commit after every Write/Edit, via the PostToolUse hook in `.claude/settings.json`. This is claude-obsidian's own default behavior, re-enabled at the user's explicit request on 2026-07-10 (it ships disabled-by-default here, via a `wiki-vault/.vault-meta/auto-commit.disabled` sentinel file the hook checks for).

## Why

Auto-committing arbitrary app source would risk silently including half-finished or wrong changes in the repo's real history. Wiki notes are different: they're additive, low-risk, and the whole point of the hot-cache pattern is that the vault stays current without the user having to remember to save it. Scoping the exception tightly (three specific paths) keeps it from ever touching `pages/`, `components/`, `lib/`, etc.

## Example

To pause wiki-vault auto-commit again: `touch wiki-vault/.vault-meta/auto-commit.disabled`. To resume: delete that file. The hook itself (`.claude/settings.json` → `PostToolUse` → `Write|Edit` matcher) checks for the sentinel on every run.

## Connections

-
