# Viewers Graph

A separate graphify knowledge graph over the vendored viewer/PKM plugins in `.claude/vendor/` — `understand-anything-plugin` (powers `dashboard.html`), `webobsidian` (powers `vault-viewer.html`), and `claude-obsidian` (the `wiki-vault/` skills). Kept out of the main app graph (`graphify-out/`) since this is Claude Code tooling, not Bots-AcesDeckbuilder application code — same reasoning as excluding `.claude/` from the main graph via `.graphifyignore`.

- `graphify-out/graph.json` — 5163 nodes, 13883 edges, ~200 communities (AST-only, `--code-only`, no LLM cost; community labels weren't generated either, so communities show as `Community N` rather than named — re-run `graphify label graphify-viewers-out --graph graphify-viewers-out/graphify-out/graph.json` if you want named ones).
- `graphify-out/GRAPH_REPORT.md` — the usual audit report.

## Regenerating

```bash
bash scripts/build-viewers-graph.sh
```

Re-run whenever the vendored plugins under `.claude/vendor/` are updated. The script mirrors the three plugins' source (excluding `node_modules`/`dist`) into a temp directory *outside* this repo before graphing — graphify honors both `.gitignore` and `.graphifyignore` when walking up from a scan root, so a mirror living anywhere inside the repo eventually collides with one of the two. Only this output directory is committed, not the mirror.

### Auto-update on commit

```bash
graphify hook install                        # once per clone: main graph's post-commit/post-checkout hooks
bash scripts/install-viewers-graph-hook.sh   # once per clone: appends this graph's rebuild onto the same hooks
```

Git hooks live in `.git/hooks/`, which git never tracks — both commands need to be re-run after every fresh clone. Once installed, this graph rebuilds automatically (in the background) whenever a commit or checkout touches `.claude/vendor/{understand-anything-plugin,claude-obsidian,webobsidian}/`. Check `~/.cache/graphify-viewers-rebuild.log` if a rebuild seems to be missing.

## Known noise

Bundled/minified third-party Obsidian community plugins (`claude-obsidian/.obsidian/plugins/{thino,calendar,obsidian-banners}/main.js`) are part of the vendored `claude-obsidian` demo vault and get swept in as "code" too, showing up as low-value minified nodes in query results. They're not filtered out — ask if this noise is worth excluding explicitly.

## Querying

```bash
graphify query "<question>" --graph graphify-viewers-out/graphify-out/graph.json
graphify path "<A>" "<B>" --graph graphify-viewers-out/graphify-out/graph.json
graphify explain "<concept>" --graph graphify-viewers-out/graphify-out/graph.json
```
