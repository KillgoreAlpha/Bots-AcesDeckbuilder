---
type: community
cohesion: 0.39
members: 8
---

# baseline_query

**Cohesion:** 0.39 - loosely connected
**Members:** 8 nodes

## Members
- [[Return list of {path, score, distinct, total} for top-K pages.]] - rationale - claude-obsidian/scripts/baseline-v16.py
- [[Score by distinct-query-term-presence + boost if cited in hotindex.      Return]] - rationale - claude-obsidian/scripts/baseline-v16.py
- [[baseline-v16.py]] - code - claude-obsidian/scripts/baseline-v16.py
- [[baseline_query()]] - code - claude-obsidian/scripts/baseline-v16.py
- [[main()]] - code - claude-obsidian/scripts/baseline-v16.py
- [[page_paths()]] - code - claude-obsidian/scripts/baseline-v16.py
- [[score_page()]] - code - claude-obsidian/scripts/baseline-v16.py
- [[tokenize()]] - code - claude-obsidian/scripts/baseline-v16.py

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/baseline_query
SORT file.name ASC
```
