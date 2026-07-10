---
type: community
cohesion: 0.19
members: 23
---

# test_bm25_index.py

**Cohesion:** 0.19 - loosely connected
**Members:** 23 nodes

## Members
- [[A query term appearing TWICE in a chunk should score higher than appearing ONCE.]] - rationale - claude-obsidian/tests/test_bm25_index.py
- [[Build a chunk JSON record matching the contextual-prefix.py schema.]] - rationale - claude-obsidian/tests/test_bm25_index.py
- [[End-to-end write synthetic chunks, build index, query, verify rankings.]] - rationale - claude-obsidian/tests/test_bm25_index.py
- [[Fail]] - code - claude-obsidian/tests/test_bm25_index.py
- [[IDF should be positive and finite for any df in 1, N.]] - rationale - claude-obsidian/tests/test_bm25_index.py
- [[SystemExit]] - code
- [[The CLI should exit 3 (EXIT_INDEX_MISSING) when no index exists.]] - rationale - claude-obsidian/tests/test_bm25_index.py
- [[assert_close()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[assert_eq()_1]] - code - claude-obsidian/tests/test_bm25_index.py
- [[assert_true()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[main()_9]] - code - claude-obsidian/tests/test_bm25_index.py
- [[synthetic_chunk()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_bm25_index.py]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_build_and_query()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_cli_stats_on_missing_index()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_idf_smoothing()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_query_score_monotonicity()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_tokenize_basic()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_tokenize_punctuation_and_apostrophe()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_tokenize_short_tokens_dropped()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_tokenize_stopwords()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[test_tokenize_unicode_multilingual()]] - code - claude-obsidian/tests/test_bm25_index.py
- [[v1.7.2  closes audit M2 tokenizer must preserve non-ASCII content.]] - rationale - claude-obsidian/tests/test_bm25_index.py

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/test_bm25_indexpy
SORT file.name ASC
```
