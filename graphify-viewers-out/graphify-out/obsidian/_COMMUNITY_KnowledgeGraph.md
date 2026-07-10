---
type: community
cohesion: 0.16
members: 19
---

# KnowledgeGraph

**Cohesion:** 0.16 - loosely connected
**Members:** 19 nodes

## Members
- [[.build()]] - code - understand-anything-plugin/packages/core/src/analyzer/graph-builder.ts
- [[KnowledgeGraph]] - code - understand-anything-plugin/packages/core/src/types.ts
- [[StalenessResult]] - code - understand-anything-plugin/packages/core/src/staleness.ts
- [[TourStep]] - code - understand-anything-plugin/packages/core/src/types.ts
- [[buildTourGenerationPrompt()]] - code - understand-anything-plugin/packages/core/src/analyzer/tour-generator.ts
- [[generateHeuristicTour()]] - code - understand-anything-plugin/packages/core/src/analyzer/tour-generator.ts
- [[getChangedFiles()]] - code - understand-anything-plugin/packages/core/src/staleness.ts
- [[isStale()]] - code - understand-anything-plugin/packages/core/src/staleness.ts
- [[makeEdge()]] - code - understand-anything-plugin/packages/core/src/__tests__/staleness.test.ts
- [[makeGraph()_1]] - code - understand-anything-plugin/packages/core/src/__tests__/staleness.test.ts
- [[makeNode()_2]] - code - understand-anything-plugin/packages/core/src/__tests__/staleness.test.ts
- [[mergeGraphUpdate()]] - code - understand-anything-plugin/packages/core/src/staleness.ts
- [[mockedExecFileSync]] - code - understand-anything-plugin/packages/core/src/__tests__/staleness.test.ts
- [[parseTourGenerationResponse()]] - code - understand-anything-plugin/packages/core/src/analyzer/tour-generator.ts
- [[sampleGraph]] - code - understand-anything-plugin/packages/core/src/__tests__/tour-generator.test.ts
- [[staleness.test.ts]] - code - understand-anything-plugin/packages/core/src/__tests__/staleness.test.ts
- [[staleness.ts]] - code - understand-anything-plugin/packages/core/src/staleness.ts
- [[tour-generator.test.ts]] - code - understand-anything-plugin/packages/core/src/__tests__/tour-generator.test.ts
- [[tour-generator.ts]] - code - understand-anything-plugin/packages/core/src/analyzer/tour-generator.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/KnowledgeGraph
SORT file.name ASC
```

## Connections to other communities
- 9 edges to [[_COMMUNITY_index.ts_2]]
- 8 edges to [[_COMMUNITY_types.ts]]
- 3 edges to [[_COMMUNITY_Community 76]]
- 3 edges to [[_COMMUNITY_GraphNode]]
- 2 edges to [[_COMMUNITY_n]]
- 2 edges to [[_COMMUNITY_schema.ts]]
- 2 edges to [[_COMMUNITY_layer-detector.ts]]
- 2 edges to [[_COMMUNITY_language-lesson.ts]]

## Top bridge nodes
- [[KnowledgeGraph]] - degree 15, connects to 4 communities
- [[staleness.ts]] - degree 10, connects to 4 communities
- [[staleness.test.ts]] - degree 12, connects to 3 communities
- [[tour-generator.ts]] - degree 8, connects to 2 communities
- [[generateHeuristicTour()]] - degree 5, connects to 2 communities