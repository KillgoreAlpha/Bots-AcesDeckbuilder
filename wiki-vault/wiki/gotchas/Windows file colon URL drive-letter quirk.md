---
type: gotcha
title: "Windows file:// URL drive-letter quirk"
severity: high
created: 2026-07-10
updated: 2026-07-10
tags:
  - gotcha
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
---

# Windows file:// URL drive-letter quirk

## Symptom

A standalone HTML viewer's fetch-interception shim silently returns empty data (e.g. "Vault is empty") only on Windows/Chrome, never on Linux/Mac, even though the embedded/fetched data is confirmed present in `window.__SOME_DATA__` via the browser console.

## Root Cause

Per the WHATWG URL spec, `file://` URLs preserve the drive letter when a root-relative path is resolved against them: `new URL('/api/x', 'file:///C:/foo.html').pathname` yields `/C:/api/x` on Windows, not `/api/x`. Any fetch-interception shim that does `new URL(url, location.href).pathname` and then regex-matches routes like `/^\/api\//` will silently fail to match anything on Windows, falling through to whatever default/empty response the shim returns.

## Fix

Strip a leading Windows drive letter before route matching:

```js
path = path.replace(/^\/[A-Za-z]:(?=\/)/, '');
```

## Where This Has Bitten Us

- The Understand-Anything dashboard's fetch shim (found and fixed first).
- `vault-viewer.html`'s WebObsidian shim — fixed the same way after a user reported "Vault is empty" on Windows/Chrome; confirmed via the exact Chrome console error (`'file:' URLs are treated as unique security origins`) and by having the user check `window.__VAULT_DATA__.tree.children.length` in DevTools to rule out a corrupted download.

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
