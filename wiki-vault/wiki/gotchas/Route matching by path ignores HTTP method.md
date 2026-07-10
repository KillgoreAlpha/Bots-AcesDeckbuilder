---
type: gotcha
title: "Route matching by path ignores HTTP method"
severity: high
created: 2026-07-10
updated: 2026-07-10
tags:
  - gotcha
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
---

# Route matching by path ignores HTTP method

## Symptom

Right-clicking a note in vault-viewer.html's file tree and clicking Delete showed a "Moved to trash" toast, but the note never actually disappeared from the tree.

## Root Cause

The fetch-interception shim's route table matches purely on URL pathname (`routes[i][0].test(path)`), with no regard for HTTP method. `GET /api/files/` (fetch the whole tree) and `DELETE /api/files/?path=X` (delete a note) have the *exact same pathname* -- `/api/files/`. The DELETE request matched the tree-fetch route (first in the list, so it won wins the linear scan) and got back the entire tree object instead of a delete confirmation. The caller's `r.deleted` check was then always falsy against that response shape, hence the misleading "Moved to trash" toast, and nothing was ever removed.

## Fix

Any route that needs to behave differently per HTTP verb has to check `init.method` explicitly inside its handler, not rely on the path regex to disambiguate:

```js
[/^\/api\/files\/$/, function (url, init) {
  if (init && init.method === 'DELETE') { /* actually delete */ }
  return dataReady.then(function () { return json(DATA.tree); }); // GET
}],
```

## Where This Has Bitten Us

- `vault-viewer.html`'s Delete action (this bug).
- Nearly missed the same class of bug in `/api/uistate/` (GET seeds graph-view color groups, PUT/POST persists UI state) -- caught it while adding community coloring, before it shipped broken.

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
