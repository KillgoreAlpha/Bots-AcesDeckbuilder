## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A **separate** graph over the vendored viewer plugins (understand-anything-plugin, webobsidian, claude-obsidian) lives at `graphify-viewers-out/graphify-out/graph.json` — use `--graph graphify-viewers-out/graphify-out/graph.json` on any `graphify query/path/explain` call when the question is about those viewers' own source, not the deckbuilder app. Regenerate with `bash scripts/build-viewers-graph.sh`. See `graphify-viewers-out/README.md`.
- **Both graphs auto-update on commit/checkout**, but this requires a one-time local setup per clone (git hooks live in `.git/hooks/`, which git never tracks or clones):
  ```bash
  graphify hook install                            # main graph (graphify-out/)
  bash scripts/install-viewers-graph-hook.sh       # appends the viewers-graph rebuild onto the same hooks
  ```
  The main graph's hook only rebuilds from files it doesn't ignore (same `.graphifyignore` rules as everything else); the viewers-graph addition only fires when a commit touches `.claude/vendor/{understand-anything-plugin,claude-obsidian,webobsidian}/`. Both rebuild in the background (detached), so commits/checkouts aren't blocked — check `~/.cache/graphify-rebuild.log` and `~/.cache/graphify-viewers-rebuild.log` if a rebuild seems to be missing.

## claude-obsidian wiki vault

A separate, general-purpose PKM vault (research notes, entities, concepts — not code) lives at `wiki-vault/`, powered by the vendored [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian) plugin (`.claude/vendor/claude-obsidian/`). This is a different vault from `graphify-out/obsidian/` (the code graph) — open `wiki-vault/` as its own Obsidian vault for this one.

Rules:
- **VAULT_PATH = `wiki-vault/`, not the repo root.** The vendored skill docs (`.claude/skills/wiki*`, `autoresearch`, `canvas`, `save`, `think`) assume their own repo root doubles as the vault root — here it doesn't. Every relative path a skill mentions (`wiki/`, `.raw/`, `_templates/`, `scripts/wiki-lock.sh`) is relative to `wiki-vault/`, and `scripts/` and `bin/` live at `.claude/vendor/claude-obsidian/scripts/` and `.../bin/` instead.
- Triggers: `/wiki` (setup/scaffold), `/autoresearch "topic"` (autonomous research loop), `/canvas` (visual layer), `/think` (10-principle reasoning loop), `/save` (file the current conversation into the vault). Full command list: `.claude/commands/{wiki,autoresearch,canvas,save}.md`.
- `wiki-vault/` is excluded from graphify's graph (see `.graphifyignore`) — it's a separate knowledge system, not project source.
- Auto-commit is **enabled** for `wiki-vault/` only: the PostToolUse hook commits `wiki-vault/wiki/`, `wiki-vault/.raw/`, and `wiki-vault/.vault-meta/` after every Write/Edit, per the plugin's own default behavior. This is a deliberate, user-approved exception to this repo's general "never commit without being asked" rule, scoped only to wiki vault content — it does not apply to app source. To pause it again, `touch wiki-vault/.vault-meta/auto-commit.disabled`.
- Excalidraw's `main.js` (~8MB) wasn't downloaded to keep the vendor footprint small; run the download step in `.claude/vendor/claude-obsidian/bin/setup-vault.sh` (step 5) against `wiki-vault` if you want freehand drawing.

## Agent skills

### Issue tracker

GitHub Issues on `J3fwt/Bots-AcesDeckbuilder`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context — one `CONTEXT.md` + `docs/adr/` at the repo root (neither exists yet; created lazily by `/domain-modeling`). See `docs/agents/domain.md`.
