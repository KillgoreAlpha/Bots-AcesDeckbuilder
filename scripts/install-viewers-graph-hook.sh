#!/usr/bin/env bash
# Appends auto-rebuild logic for the separate viewers graph
# (graphify-viewers-out/) onto the post-commit/post-checkout hooks that
# `graphify hook install` creates for the main app graph.
#
# git hooks live in .git/hooks/, which git never tracks or clones -- this
# script is what actually ships across clones. Run once per clone, after
# `graphify hook install`:
#
#   graphify hook install
#   bash scripts/install-viewers-graph-hook.sh
#
# Idempotent: safe to re-run (checks for its own marker before appending).

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

HOOKS_DIR=".git/hooks"
MARKER="viewers-graph-hook-start"
CHECKOUT_MARKER="viewers-graph-checkout-hook-start"

if [ ! -f "$HOOKS_DIR/post-commit" ]; then
  echo "error: $HOOKS_DIR/post-commit doesn't exist yet -- run 'graphify hook install' first." >&2
  exit 1
fi

if grep -q "$MARKER" "$HOOKS_DIR/post-commit" 2>/dev/null; then
  echo "post-commit: viewers-graph block already installed, skipping."
else
  cat >> "$HOOKS_DIR/post-commit" <<'EOF'

# viewers-graph-hook-start
# Auto-rebuilds the separate viewers graph (graphify-viewers-out/) when the
# vendored viewer plugins under .claude/vendor/ change. Independent of
# graphify's own hook above -- a custom `--out` target has no native hook
# support, so this is appended by hand. See scripts/build-viewers-graph.sh.
# Managed block: re-running `graphify hook install` only touches the
# graphify-hook-start/-end block above and leaves this alone.
_VG_CHANGED=$(git diff --name-only HEAD~1 HEAD 2>/dev/null || git diff --name-only HEAD 2>/dev/null)
if echo "$_VG_CHANGED" | grep -qE '^\.claude/vendor/(understand-anything-plugin|claude-obsidian|webobsidian)/' \
   && [ -x "scripts/build-viewers-graph.sh" ]; then
    _VG_LOG="${HOME}/.cache/graphify-viewers-rebuild.log"
    mkdir -p "$(dirname "$_VG_LOG")"
    echo "[viewers-graph hook] vendored plugin change detected - rebuilding graphify-viewers-out/ (log: $_VG_LOG)"
    nohup bash scripts/build-viewers-graph.sh >>"$_VG_LOG" 2>&1 &
    disown 2>/dev/null || true
fi
# viewers-graph-hook-end
EOF
  echo "post-commit: viewers-graph block installed."
fi

if [ ! -f "$HOOKS_DIR/post-checkout" ]; then
  echo "warning: $HOOKS_DIR/post-checkout doesn't exist -- skipping (run 'graphify hook install' to create it)." >&2
elif grep -q "$CHECKOUT_MARKER" "$HOOKS_DIR/post-checkout" 2>/dev/null; then
  echo "post-checkout: viewers-graph block already installed, skipping."
else
  cat >> "$HOOKS_DIR/post-checkout" <<'EOF'

# viewers-graph-checkout-hook-start
# Rebuild the separate viewers graph on branch switch too, mirroring
# graphify's own post-checkout hook above. Only if it's been built before
# (matches the main hook's "only if graphify-out exists" gate) and only on
# an actual branch switch, not a plain file checkout.
if [ "$3" = "1" ] && [ -d "graphify-viewers-out" ] && [ -x "scripts/build-viewers-graph.sh" ]; then
    _VG_LOG="${HOME}/.cache/graphify-viewers-rebuild.log"
    mkdir -p "$(dirname "$_VG_LOG")"
    echo "[viewers-graph hook] branch switched - rebuilding graphify-viewers-out/ (log: $_VG_LOG)"
    nohup bash scripts/build-viewers-graph.sh >>"$_VG_LOG" 2>&1 &
    disown 2>/dev/null || true
fi
# viewers-graph-checkout-hook-end
EOF
  echo "post-checkout: viewers-graph block installed."
fi
