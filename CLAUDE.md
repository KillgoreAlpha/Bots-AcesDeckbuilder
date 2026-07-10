## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A **separate** graph over the vendored viewer plugins (understand-anything-plugin, webobsidian, claude-obsidian) lives at `graphify-viewers-out/graphify-out/graph.json` — use `--graph graphify-viewers-out/graphify-out/graph.json` on any `graphify query/path/explain` call when the question is about those viewers' own source, not the deckbuilder app. Regenerate with `bash scripts/build-viewers-graph.sh`. See `graphify-viewers-out/README.md`.

## claude-obsidian wiki vault

A separate, general-purpose PKM vault (research notes, entities, concepts — not code) lives at `wiki-vault/`, powered by the vendored [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian) plugin (`.claude/vendor/claude-obsidian/`). This is a different vault from `graphify-out/obsidian/` (the code graph) — open `wiki-vault/` as its own Obsidian vault for this one.

Rules:
- **VAULT_PATH = `wiki-vault/`, not the repo root.** The vendored skill docs (`.claude/skills/wiki*`, `autoresearch`, `canvas`, `save`, `think`) assume their own repo root doubles as the vault root — here it doesn't. Every relative path a skill mentions (`wiki/`, `.raw/`, `_templates/`, `scripts/wiki-lock.sh`) is relative to `wiki-vault/`, and `scripts/` and `bin/` live at `.claude/vendor/claude-obsidian/scripts/` and `.../bin/` instead.
- Triggers: `/wiki` (setup/scaffold), `/autoresearch "topic"` (autonomous research loop), `/canvas` (visual layer), `/think` (10-principle reasoning loop), `/save` (file the current conversation into the vault). Full command list: `.claude/commands/{wiki,autoresearch,canvas,save}.md`.
- `wiki-vault/` is excluded from graphify's graph (see `.graphifyignore`) — it's a separate knowledge system, not project source.
- Auto-commit is **enabled** for `wiki-vault/` only: the PostToolUse hook commits `wiki-vault/wiki/`, `wiki-vault/.raw/`, and `wiki-vault/.vault-meta/` after every Write/Edit, per the plugin's own default behavior. This is a deliberate, user-approved exception to this repo's general "never commit without being asked" rule, scoped only to wiki vault content — it does not apply to app source. To pause it again, `touch wiki-vault/.vault-meta/auto-commit.disabled`.
- Excalidraw's `main.js` (~8MB) wasn't downloaded to keep the vendor footprint small; run the download step in `.claude/vendor/claude-obsidian/bin/setup-vault.sh` (step 5) against `wiki-vault` if you want freehand drawing.
