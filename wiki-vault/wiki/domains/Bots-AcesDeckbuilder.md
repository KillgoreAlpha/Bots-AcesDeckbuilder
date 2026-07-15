---
type: domain
title: "Bots-AcesDeckbuilder"
status: active
date: 2026-07-14
created: 2026-07-14
updated: 2026-07-15
tags:
  - domain
  - project
---

# Bots-AcesDeckbuilder

The first **target repo** under the hub/target architecture — a deckbuilding web app for the *Bots and Aces* tabletop card game. (The architecture decision lives in the hub's vault: "ClaudeCode is the tooling hub; target repos get CI and graphs only", `ClaudeCode/wiki-vault/wiki/decisions/` — as amended 2026-07-15 to let targets carry their own wiki vault and knowledge graphs.)

## Stack

- Next.js 15 / TypeScript 5, Tailwind CSS 4.
- MySQL (MariaDB) + Prisma 6; NextAuth (JWT, credentials).
- Docker single-container standalone build with embedded MariaDB.
- ~139 first-party source files; 30+ Jest suites (482 tests).

## Subsystems

| Subsystem | Purpose |
|---|---|
| Deckbuilder | Deck construction, validation, rules enforcement (build points, pilot rank, card copy limits) |
| Card model | 6 card types: Weapons, Attacks, Sub-Systems, Skills, Terrain, Extras |
| Export / Import | PDF (smart extras selection), ZIP image pack, JSON, CSV, plain text; import from JSON/URL clone |
| Auth & Accounts | NextAuth credentials/JWT, unique usernames, profile photos |
| Social | Likes, comments, view tracking, activity feed |
| Analytics | Card popularity and deck performance stats |
| Admin | Card/deck management, user management |
| Deploy | Docker → ECS (`publish.yml` builds/pushes the image; precon decks auto-import on boot) |

## Tooling applied (hub/target split)

Bots carries CI, generated graphs, and (since 2026-07-15) its own wiki vault — no vendored plugins.

- **Done (2026-07-14):** `test.yml` CI gate (lint + 482 Jest tests; previously only the Docker build ran, so the tests gated nothing) and `fallow.yml` + `.fallowrc.json` for first-party TS/JS.
- **Done (2026-07-15, knowledge split migration):** `graphify-out/` rebuilt under the narrowed first-party-code scope (see the hub's `docs/agents/scope-spec.md`), obsidian export + `vault-index.json` added, this wiki vault created with auto-commit mirroring the hub's.
- **Deferred (interactive/pipeline):** `CONTEXT.md` + `docs/adr/` via `/grill-with-docs`; issue seeding via `/improve quick --issues`; first `/implement` round-trip.

## Gotchas

- Local installs in the hub container hit a `sharp` native-binary download blocked by the egress proxy (403). Use `npm ci --ignore-scripts` + `npx prisma generate` to run the Jest suite locally; GitHub Actions installs `sharp` normally.
- DB-dependent integration tests are isolated via jest `testPathIgnorePatterns`, so `npm test` runs standalone without a database.
