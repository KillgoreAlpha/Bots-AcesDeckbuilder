#!/usr/bin/env bash
# Rebuilds the separate graphify graph over the vendored viewer plugins
# (understand-anything-plugin, claude-obsidian, webobsidian) that power
# dashboard.html, vault-dashboard.html/vault-viewer.html, and the wiki-vault
# skills. Kept separate from the main app graph (graphify-out/) since these
# are Claude Code tooling, not Bots-AcesDeckbuilder application code.
#
# The source mirror is built in a temp dir *outside* this git working tree,
# not a sibling directory inside it -- graphify honors both .gitignore and
# .graphifyignore when it walks up from a scan root looking for ignore
# files, so any mirror living inside the repo eventually collides with one
# of the two (whichever excludes it, since it has to be excluded from *one*
# of the main graph or git to avoid duplicating already-committed vendor
# source). Scanning from outside the repo entirely sidesteps that: there's
# no .git above a /tmp dir, so no ignore file ever gets picked up.
#
# Usage: bash scripts/build-viewers-graph.sh
# Re-run whenever the vendored plugins under .claude/vendor/ are updated.

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

OUT=graphify-viewers-out
SRC="$(mktemp -d /tmp/graphify-viewers-src.XXXXXX)"
trap 'rm -rf "$SRC"' EXIT

for plugin in understand-anything-plugin claude-obsidian webobsidian; do
  cp -a ".claude/vendor/$plugin" "$SRC/"
done

# Strip build artifacts the vendored copies may have on disk (never
# committed there either -- see .gitignore) so graphify doesn't have to
# walk them.
find "$SRC" -maxdepth 4 -type d \( -name node_modules -o -name dist -o -name dist-singlefile -o -name dist-debug \) -exec rm -rf {} +

graphify extract "$SRC" --out "$OUT" --code-only
graphify cluster-only "$OUT" --no-label

(cd "$OUT" && graphify export obsidian)

python3 scripts/build_vault_index.py \
  --vault-dir "$OUT/graphify-out/obsidian" \
  --graph "$OUT/graphify-out/graph.json" \
  --out "$OUT/graphify-out/obsidian/vault-index.json"

echo ""
echo "Wrote $OUT/graphify-out/graph.json + GRAPH_REPORT.md + obsidian/vault-index.json"
echo "Query with: graphify query \"<question>\" --graph $OUT/graphify-out/graph.json"
