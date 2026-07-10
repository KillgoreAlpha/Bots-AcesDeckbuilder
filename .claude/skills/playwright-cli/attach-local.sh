#!/usr/bin/env bash
# This session's environment can't run `playwright-cli open` directly: its
# default browser channel (chrome-for-testing) isn't installed, and
# downloading it is blocked by the egress proxy (cdn.playwright.dev is not
# on the allowlist). Work around it by launching the pre-installed Chromium
# (/opt/pw-browsers/chromium) headless with a CDP port, then attaching
# playwright-cli to it -- a supported playwright-cli workflow, not a hack.
#
# Usage: bash .claude/skills/playwright-cli/attach-local.sh [port]
set -euo pipefail
PORT="${1:-9222}"
PLAYWRIGHT_CLI="/home/user/Bots-AcesDeckbuilder/.claude/vendor/playwright-cli/playwright-cli.js"

if ! curl -sS -o /dev/null "http://127.0.0.1:$PORT/json/version" 2>/dev/null; then
  /opt/pw-browsers/chromium --headless --remote-debugging-port="$PORT" \
    --remote-debugging-address=127.0.0.1 --no-sandbox --disable-gpu about:blank \
    > /tmp/pw-cli-chromium.log 2>&1 &
  sleep 1
fi

node "$PLAYWRIGHT_CLI" attach --cdp="http://127.0.0.1:$PORT"
