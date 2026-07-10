---
type: community
cohesion: 0.11
members: 27
---

# PluginRegistry

**Cohesion:** 0.11 - loosely connected
**Members:** 27 nodes

## Members
- [[.analyzeFile()_12]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.constructor()_32]] - code - understand-anything-plugin/packages/core/src/analyzer/graph-builder.ts
- [[.constructor()_34]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.createDefault()_1]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[.extractCallGraph()_13]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.getAllLanguages()]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[.getByExtension()]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[.getById()_1]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[.getForFile()]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[.getLanguageForFile()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.getPluginForFile()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.getPluginForLanguage()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.getPlugins()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.getSupportedLanguages()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.register()_1]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[.resolveImports()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[.unregister()]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[LanguageRegistry]] - code - understand-anything-plugin/packages/core/src/languages/language-registry.ts
- [[PluginRegistry]] - code - understand-anything-plugin/packages/core/src/plugins/registry.ts
- [[__dirname_2]] - code - understand-anything-plugin/skills/understand/extract-structure.mjs
- [[buildResult()]] - code - understand-anything-plugin/skills/understand/extract-structure-result.mjs
- [[extract-structure-result.mjs]] - code - understand-anything-plugin/skills/understand/extract-structure-result.mjs
- [[extract-structure.mjs]] - code - understand-anything-plugin/skills/understand/extract-structure.mjs
- [[isCliEntry()_2]] - code - understand-anything-plugin/skills/understand/extract-structure.mjs
- [[main()_19]] - code - understand-anything-plugin/skills/understand/extract-structure.mjs
- [[pluginRoot_2]] - code - understand-anything-plugin/skills/understand/extract-structure.mjs
- [[require_16]] - code - understand-anything-plugin/skills/understand/extract-structure.mjs

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/PluginRegistry
SORT file.name ASC
```

## Connections to other communities
- 13 edges to [[_COMMUNITY_types.ts]]
- 5 edges to [[_COMMUNITY_types.ts_1]]
- 4 edges to [[_COMMUNITY_index.ts_3]]
- 4 edges to [[_COMMUNITY_index.ts_2]]
- 3 edges to [[_COMMUNITY_GraphNode]]
- 1 edge to [[_COMMUNITY_StructuralAnalysis]]
- 1 edge to [[_COMMUNITY_index.ts_1]]
- 1 edge to [[_COMMUNITY_compute-batches.mjs]]

## Top bridge nodes
- [[LanguageRegistry]] - degree 15, connects to 3 communities
- [[PluginRegistry]] - degree 19, connects to 2 communities
- [[.getForFile()]] - degree 6, connects to 2 communities
- [[.analyzeFile()_12]] - degree 6, connects to 2 communities
- [[main()_19]] - degree 6, connects to 2 communities