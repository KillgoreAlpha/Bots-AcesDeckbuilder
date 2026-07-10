---
type: gotcha
title: "Tree data must be genuinely nested, not flat paths with slashes"
severity: medium
created: 2026-07-10
updated: 2026-07-10
tags:
  - gotcha
related:
  - "[[Unhandled promise rejections look like a button doing nothing]]"
---

# Tree data must be genuinely nested, not flat paths with slashes

## Symptom

`wiki-vault`'s file tree in vault-viewer.html displayed correctly at a glance (each row showed something like "conventions/Git safety...") -- but "New folder" never showed anything new, and folder-aware logic elsewhere behaved oddly.

## Root Cause

`build_wiki_vault_index.py`'s tree builder emitted a **flat** list of file nodes with the full slash-joined relative path stuffed into the `name` field (e.g. `name: "conventions/Git safety....md"`), instead of a genuinely nested `TreeNode` structure with real `type: 'folder'` nodes owning their own `children` arrays. WebObsidian's `FileTree` component recursively walks `node.children` expecting real folder nodes (`c.type === 'folder'` triggers recursion) -- with a flat list, there were no folder nodes to attach a new folder to, find children under, or count files within.

This didn't matter for `graphify-out/obsidian/`'s vault, since that vault is genuinely flat (one directory, no subfolders) -- the bug only existed for `wiki-vault`, which has real subdirectories (`domains/`, `decisions/`, `conventions/`, `gotchas/`).

Update 2026-07-10: `graphify-out/obsidian/`'s vault is *still* physically flat, but its tree is no longer flat in the UI -- see [[Virtual folder tree from source_file frontmatter, not physical restructuring]], which builds a genuinely nested tree (same rule as this gotcha describes) grouped by each note's `source_file` frontmatter instead of a real subdirectory.

## Fix

Build a real nested structure: walk each note's path segment by segment, creating folder nodes as needed and appending file nodes only as leaves of their actual parent folder's `children` array -- not as one flat list with path-like display names.

## Where This Has Bitten Us

- `wiki-vault/wiki-vault-index.json`'s generator (this bug).

## Connections

- [[Unhandled promise rejections look like a button doing nothing]]
