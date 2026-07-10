---
type: community
cohesion: 0.09
members: 43
---

# merge-batch-graphs.py

**Cohesion:** 0.09 - loosely connected
**Members:** 43 nodes

## Members
- [[Any_1]] - code
- [[Append tested to `nodetags`, coercing malformed `tags` to a     fresh list]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Append `path` to `out` unless it is empty or already present.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Build sibling candidates for a JSTS family base stem.      `dir_path` is the pa]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Canonicalize `tested_by` edges and link unmatched test files.      Two passes (s]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Canonicalize an edge `direction` value to one of the schema enum members.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Coerce a value to float for safe comparison (handles string weights).]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Flip an inverted `tested_by` edge so source becomes production and     target be]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[For a JSTS-family stem like `foo.test` or `foo.spec`, strip the     trailing `.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[For a test file path, return ordered candidate production paths.      The return]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Join a (possibly empty) directory path to a basename with a single     slash, dr]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Load a batch JSON file, tolerating malformed files.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Merge batch results and normalize. Returns (assembled_graph, report_lines).]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Normalize a complexity value. Returns (normalized, status).      status is one o]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Normalize a node ID, returning the corrected version.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Path_5]] - code
- [[Re-emit any `imports` edges that exist in `scan-result.jsonimportMap`     but n]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Return True if `path` looks like a test file by basename convention.      Files]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Return a human-readable pattern label for an ID correction.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Return the relative project path for a `file`-prefixed node, else None.]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[Split a relative POSIX-style path into segments (ignoring empties).]] - rationale - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_add_unique()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_basename()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_ensure_tested_tag()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_file_node_path()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_join()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_js_ts_sibling_candidates()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_num()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_path_segments()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_strip_test_infix()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[_swap_tested_by_in_place()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[classify_id_fix()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[is_test_path()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[link_tests()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[load_batch()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[main()_20]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[merge-batch-graphs.py]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[merge_and_normalize()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[normalize_complexity()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[normalize_direction()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[normalize_node_id()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[production_candidates()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py
- [[recover_imports_from_scan()]] - code - understand-anything-plugin/skills/understand/merge-batch-graphs.py

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/merge-batch-graphspy
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Community 109]]

## Top bridge nodes
- [[normalize_node_id()]] - degree 5, connects to 1 community