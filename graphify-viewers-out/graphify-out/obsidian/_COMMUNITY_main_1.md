---
type: community
cohesion: 0.29
members: 10
---

# main

**Cohesion:** 0.29 - loosely connected
**Members:** 10 nodes

## Members
- [[Parse the  id blocks into a list of query dicts.]] - rationale - claude-obsidian/scripts/benchmark-runner.py
- [[Returns (top1_success, top5_success) per the scoring rules.]] - rationale - claude-obsidian/scripts/benchmark-runner.py
- [[Returns ordered list of page_paths from v1.6 baseline-v16.py.]] - rationale - claude-obsidian/scripts/benchmark-runner.py
- [[Returns ordered list of page_paths from v1.7 retrieve.py.]] - rationale - claude-obsidian/scripts/benchmark-runner.py
- [[benchmark-runner.py]] - code - claude-obsidian/scripts/benchmark-runner.py
- [[main()_1]] - code - claude-obsidian/scripts/benchmark-runner.py
- [[parse_corpus()]] - code - claude-obsidian/scripts/benchmark-runner.py
- [[run_v16()]] - code - claude-obsidian/scripts/benchmark-runner.py
- [[run_v17()]] - code - claude-obsidian/scripts/benchmark-runner.py
- [[score_query()]] - code - claude-obsidian/scripts/benchmark-runner.py

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/main
SORT file.name ASC
```
