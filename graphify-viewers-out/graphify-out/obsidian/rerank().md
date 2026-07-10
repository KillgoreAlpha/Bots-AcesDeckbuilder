---
source_file: "claude-obsidian/scripts/rerank.py"
type: "code"
community: "test_retrieve.py"
location: "L198"
tags:
  - graphify/code
  - graphify/EXTRACTED
  - community/test_retrievepy
---

# rerank()

## Connections
- [[Returns candidates list, possibly truncated to top_k, with rerank_score added.]] - `rationale_for` [EXTRACTED]
- [[cosine()]] - `calls` [EXTRACTED]
- [[embed_one()]] - `calls` [EXTRACTED]
- [[load_cache()]] - `calls` [EXTRACTED]
- [[load_chunk()]] - `calls` [EXTRACTED]
- [[log()_4]] - `calls` [EXTRACTED]
- [[main()_5]] - `calls` [EXTRACTED]
- [[ollama_alive()]] - `calls` [EXTRACTED]
- [[ollama_url()]] - `calls` [EXTRACTED]
- [[rerank.py]] - `contains` [EXTRACTED]
- [[save_cache()]] - `calls` [EXTRACTED]
- [[test_rerank_noop_when_model_missing()]] - `indirect_call` [INFERRED]
- [[test_rerank_noop_when_ollama_unreachable()]] - `indirect_call` [INFERRED]
- [[test_rerank_truncates_to_top_k()]] - `indirect_call` [INFERRED]

#graphify/code #graphify/EXTRACTED #community/test_retrievepy