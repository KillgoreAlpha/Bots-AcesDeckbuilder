---
type: community
title: "requireAdmin"
cohesion: 0.21
members: 25
timestamp: "2026-07-15T00:29:13.111879+00:00"
---

# requireAdmin

**Cohesion:** 0.21 - loosely connected
**Members:** 25 nodes

## Members
- [[id.ts]] - code - pages/api/admin/bugs/[id].ts
- [[id.ts_1]] - code - pages/api/admin/comments/[id].ts
- [[id.ts_2]] - code - pages/api/admin/decks/[id].ts
- [[adminUtils.ts]] - code - lib/adminUtils.ts
- [[ban.ts]] - code - pages/api/admin/users/[id]/ban.ts
- [[demote.ts]] - code - pages/api/admin/users/[id]/demote.ts
- [[handler()_4]] - code - pages/api/admin/bugs/[id].ts
- [[handler()_5]] - code - pages/api/admin/bugs/index.ts
- [[handler()_6]] - code - pages/api/admin/comments/[id].ts
- [[handler()_7]] - code - pages/api/admin/decks/[id].ts
- [[handler()_8]] - code - pages/api/admin/logs/index.ts
- [[handler()_9]] - code - pages/api/admin/users/[id]/ban.ts
- [[handler()_10]] - code - pages/api/admin/users/[id]/demote.ts
- [[handler()_11]] - code - pages/api/admin/users/[id]/index.ts
- [[handler()_12]] - code - pages/api/admin/users/[id]/promote.ts
- [[handler()_13]] - code - pages/api/admin/users/[id]/unban.ts
- [[handler()_14]] - code - pages/api/admin/users/index.ts
- [[index.ts]] - code - pages/api/admin/bugs/index.ts
- [[index.ts_1]] - code - pages/api/admin/logs/index.ts
- [[index.ts_2]] - code - pages/api/admin/users/[id]/index.ts
- [[index.ts_3]] - code - pages/api/admin/users/index.ts
- [[promote.ts]] - code - pages/api/admin/users/[id]/promote.ts
- [[requireAdmin()]] - code - lib/adminUtils.ts
- [[unban.ts]] - code - pages/api/admin/users/[id]/unban.ts
- [[writeAdminLog()]] - code - lib/adminUtils.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/requireAdmin
SORT file.name ASC
```

## Connections to other communities
- 12 edges to [[_COMMUNITY_prisma.ts]]
- 3 edges to [[_COMMUNITY_admin-utils.test.js]]

## Top bridge nodes
- [[adminUtils.ts]] - degree 15, connects to 2 communities
- [[requireAdmin()]] - degree 24, connects to 1 community
- [[writeAdminLog()]] - degree 18, connects to 1 community
- [[id.ts]] - degree 5, connects to 1 community
- [[id.ts_1]] - degree 5, connects to 1 community