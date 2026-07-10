---
type: community
cohesion: 0.10
members: 46
---

# test_retrieve.py

**Cohesion:** 0.10 - loosely connected
**Members:** 46 nodes

## Members
- [[Build a minimal vault with 2 chunks, index it, run retrieve, verify output.]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[End-to-end CLI test with no .vault-metabm25index.json, retrieve.py must exit]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[Fail_3]] - code - claude-obsidian/tests/test_retrieve.py
- [[Long chunks should be truncated with an ellipsis.]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[Mismatched vector lengths should return 0.0 (defensive, not crash).]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[Persist the embed cache atomically.      v1.7.2  closes audit M7 previously us]] - rationale - claude-obsidian/scripts/rerank.py
- [[Returns candidates list, possibly truncated to top_k, with rerank_score added.]] - rationale - claude-obsidian/scripts/rerank.py
- [[Short chunks should pass through unchanged.]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[SystemExit_3]] - code
- [[When ollama is not reachable, rerank should pass candidates through with     rer]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[When ollama is up but model isn't pulled, rerank should still no-op.]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[assert_close()_2]] - code - claude-obsidian/tests/test_retrieve.py
- [[assert_eq()_5]] - code - claude-obsidian/tests/test_retrieve.py
- [[assert_true()_3]] - code - claude-obsidian/tests/test_retrieve.py
- [[cosine()]] - code - claude-obsidian/scripts/rerank.py
- [[embed_one()]] - code - claude-obsidian/scripts/rerank.py
- [[import_script()]] - code - claude-obsidian/tests/test_retrieve.py
- [[load_cache()]] - code - claude-obsidian/scripts/rerank.py
- [[load_chunk()]] - code - claude-obsidian/scripts/rerank.py
- [[log()_4]] - code - claude-obsidian/scripts/rerank.py
- [[main()_5]] - code - claude-obsidian/scripts/rerank.py
- [[main()_11]] - code - claude-obsidian/tests/test_retrieve.py
- [[ollama_alive()]] - code - claude-obsidian/scripts/rerank.py
- [[ollama_url()]] - code - claude-obsidian/scripts/rerank.py
- [[rerank()]] - code - claude-obsidian/scripts/rerank.py
- [[rerank.py]] - code - claude-obsidian/scripts/rerank.py
- [[retrieve.import_sibling('bm25_index', 'bm25-index.py') must succeed.]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[save_cache()]] - code - claude-obsidian/scripts/rerank.py
- [[test_chunk_snippet_short()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_chunk_snippet_truncates_with_ellipsis()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_cosine_anti_parallel()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_cosine_identical()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_cosine_length_mismatch()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_cosine_orthogonal()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_cosine_zero_vector()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_end_to_end_with_synthetic_chunks()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_explain_flag_adds_diagnostics_block()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_import_sibling_resolves_hyphenated_names()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_no_rerank_flag_strategy_bm25_only()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_rerank_noop_when_model_missing()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_rerank_noop_when_ollama_unreachable()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_rerank_truncates_to_top_k()]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_retrieve.py]] - code - claude-obsidian/tests/test_retrieve.py
- [[test_retrieve_exits_10_without_index()]] - code - claude-obsidian/tests/test_retrieve.py
- [[v1.7.2  closes audit M8 --explain must include an 'explain' diagnostics block.]] - rationale - claude-obsidian/tests/test_retrieve.py
- [[v1.7.2  closes audit M8 --no-rerank must produce strategy='bm25-only'.]] - rationale - claude-obsidian/tests/test_retrieve.py

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/test_retrievepy
SORT file.name ASC
```
