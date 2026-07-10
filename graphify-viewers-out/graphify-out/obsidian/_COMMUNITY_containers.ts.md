---
type: community
cohesion: 0.31
members: 11
---

# containers.ts

**Cohesion:** 0.31 - loosely connected
**Members:** 11 nodes

## Members
- [[DeriveResult]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts
- [[commonPrefix()]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts
- [[containers.test.ts]] - code - understand-anything-plugin/packages/dashboard/src/utils/__tests__/containers.test.ts
- [[containers.ts]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts
- [[deriveContainers()]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts
- [[detectCommunities()]] - code - understand-anything-plugin/packages/dashboard/src/utils/louvain.ts
- [[firstSegment()]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts
- [[groupByFolder()]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts
- [[louvain.ts]] - code - understand-anything-plugin/packages/dashboard/src/utils/louvain.ts
- [[node()_1]] - code - understand-anything-plugin/packages/dashboard/src/utils/__tests__/containers.test.ts
- [[shouldFallbackToCommunity()]] - code - understand-anything-plugin/packages/dashboard/src/utils/containers.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/containersts
SORT file.name ASC
```

## Connections to other communities
- 3 edges to [[_COMMUNITY_GraphView.tsx]]
- 1 edge to [[_COMMUNITY_DomainGraphView.tsx]]
- 1 edge to [[_COMMUNITY_search.ts]]

## Top bridge nodes
- [[deriveContainers()]] - degree 7, connects to 2 communities
- [[containers.ts]] - degree 11, connects to 1 community
- [[detectCommunities()]] - degree 4, connects to 1 community