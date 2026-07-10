---
type: community
cohesion: 0.21
members: 17
---

# boundary-score.py

**Cohesion:** 0.21 - loosely connected
**Members:** 17 nodes

## Members
- [[Extract unique link targets (without alias or heading suffix) from the body.]] - rationale - claude-obsidian/scripts/boundary-score.py
- [[Path]] - code
- [[Return (out_edges, in_edges) where each maps title_key - set(title_key).      O]] - rationale - claude-obsidian/scripts/boundary-score.py
- [[Return days since the given YYYY-MM-DD string, or a large sentinel if missing.]] - rationale - claude-obsidian/scripts/boundary-score.py
- [[Scan wiki, return {title_key {path, title, body, fm}} for scoreable pages.]] - rationale - claude-obsidian/scripts/boundary-score.py
- [[boundary-score.py]] - code - claude-obsidian/scripts/boundary-score.py
- [[build_graph()]] - code - claude-obsidian/scripts/boundary-score.py
- [[collect_pages()]] - code - claude-obsidian/scripts/boundary-score.py
- [[days_since()]] - code - claude-obsidian/scripts/boundary-score.py
- [[extract_wikilinks()]] - code - claude-obsidian/scripts/boundary-score.py
- [[included()]] - code - claude-obsidian/scripts/boundary-score.py
- [[log()_1]] - code - claude-obsidian/scripts/boundary-score.py
- [[main()_3]] - code - claude-obsidian/scripts/boundary-score.py
- [[parse_frontmatter()]] - code - claude-obsidian/scripts/boundary-score.py
- [[recency_weight()]] - code - claude-obsidian/scripts/boundary-score.py
- [[run()_2]] - code - claude-obsidian/scripts/boundary-score.py
- [[score_page()_1]] - code - claude-obsidian/scripts/boundary-score.py

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/boundary-scorepy
SORT file.name ASC
```
