---
type: community
title: "analytics-trends.test.js"
cohesion: 0.25
members: 8
timestamp: "2026-07-15T00:29:13.111879+00:00"
---

# analytics-trends.test.js

**Cohesion:** 0.25 - loosely connected
**Members:** 8 nodes

## Members
- [[VALID_DECK_1]] - code - __tests__/analytics-trends.test.js
- [[analytics-trends.test.js]] - code - __tests__/analytics-trends.test.js
- [[handler()_17]] - code - pages/api/analytics/trends.ts
- [[handler()_18]] - code - pages/api/analytics/update-stats.ts
- [[mockPrisma_6]] - code - __tests__/analytics-trends.test.js
- [[trends.ts]] - code - pages/api/analytics/trends.ts
- [[update-stats.ts]] - code - pages/api/analytics/update-stats.ts
- [[{ createMocks }_6]] - code - __tests__/analytics-trends.test.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/analytics-trendstestjs
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_prisma.ts]]

## Top bridge nodes
- [[trends.ts]] - degree 3, connects to 1 community
- [[update-stats.ts]] - degree 3, connects to 1 community