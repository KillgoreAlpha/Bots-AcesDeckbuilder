---
type: index
title: "Domains Index"
updated: 2026-07-10
tags:
  - index
---

# Domains

Major subsystems of Bots-AcesDeckbuilder, at the level a maintainer needs — not per-symbol detail (that's graphify's job via `graphify query`).

| Domain | Purpose |
|---|---|
| Deckbuilder | Core deck construction, validation, and rules enforcement (build points, pilot rank, card copy limits) |
| Analytics | Card popularity and deck performance stats |
| Auth & Accounts | NextAuth credentials/JWT, username uniqueness, profile management |
| Admin | Card/deck moderation, user management, audit log |
| Docker Deploy | Single-container standalone build with embedded MariaDB, auto-migration/seed on boot |
| Card Images | ~560MB image set, downloaded from a GitHub release during Docker build, not stored in git |
| Knowledge Graphs | Two parallel systems: graphify (`graphify-out/`, code graph + Obsidian vault) and Understand-Anything (`.understand-anything/`) — plus this wiki-vault itself |

No per-domain pages yet — create one (`_templates/domain.md`) the first time there's a real decision or gotcha worth recording for a domain.
