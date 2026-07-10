---
type: gotcha
title: "Unhandled promise rejections look like a button doing nothing"
severity: medium
created: 2026-07-10
updated: 2026-07-10
tags:
  - gotcha
related:
  - "[[Live-fetch viewers instead of embedding vault data]]"
---

# Unhandled promise rejections look like a button doing nothing

## Symptom

Clicking "New note", "New canvas", "New folder", or "Daily note" in vault-viewer.html appeared to do nothing at all -- no error, no toast, no visible change.

## Root Cause

The shim's `/api/files/content` route only implemented GET (read); a PUT (write) fell through to the same handler, which looked for a `path` query param that write requests don't send (it's in the JSON body instead), always 404ing. `api.write()` throws an `ApiError` on any non-ok response. None of `newNote`/`newCanvas`/`openDailyNote` in the app's store catch that error -- `onClick={() => newNote()}` has no `.catch()` -- so the failure surfaced only as a silent unhandled promise rejection in the console. From the user's side, that's indistinguishable from "the button does nothing."

## Fix

When a write endpoint isn't really implemented, an unhandled-rejection failure mode is a trap: don't assume "it'll show an error" just because the underlying call threw -- check whether the actual call site has a `.catch()`/try-catch that surfaces it as a toast. If it doesn't, either add the missing implementation (what we did here: real in-session write support) or make the failure path itself produce visible feedback, since a silent JS exception reads as "broken" with zero diagnostic signal for whoever hits it.

## Where This Has Bitten Us

- `/api/files/content` PUT (this bug, now genuinely implemented as an in-session, ephemeral write -- see [[Live-fetch viewers instead of embedding vault data]]).

## Connections

- [[Live-fetch viewers instead of embedding vault data]]
- [[Tree data must be genuinely nested, not flat paths with slashes]]
