# Raw snapshot — SGLang RadixAttention launch blog

- URL: https://lmsys.org/blog/2024-01-17-sglang/
- fetched_at: 2026-08-25
- source_type: blog (paper companion, arXiv 2312.07104)
- recency: 2024-01-17
- license: Apache 2.0 (SGLang)

## Headline

"On the backend, we propose **RadixAttention**, a technique for automatic and efficient KV cache reuse across multiple LLM generation calls."

## Benchmark results (Llama-7B on A10G, FP16, TP=1)

Tested workloads: MMLU (5-shot), HellaSwag (20-shot), ReAct Agent, Tree-of-Thought, JSON Decode, Chat (short), Chat (long), DSPy RAG, LLaVA Bench.

Result: **up to 5× higher throughput** vs Guidance and vLLM (vllm v0.2.5, guidance v0.1.8, TGI v1.3.0).

## RadixAttention mechanics

"Instead of discarding the KV cache after finishing a generation request, our approach retains the KV cache for both prompts and generation results in a radix tree. This data structure enables efficient prefix search, insertion, and eviction."

- Tree edges labeled with token sequences of varying length (radix tree, not trie)
- LRU eviction policy, cache-aware scheduling
- KV cache stored in paged layout (page size = 1 token)
- Tree stored on CPU; GPU holds the tensors
- "RadixAttention is compatible with existing techniques like continuous batching and paged attention"

## Step-by-step example (Figure 4)

Shows 9 sequential steps of mixed chat + few-shot + self-consistency prompts. Tree splits (e.g., shared system prompt across two chat sessions) and evictions (LRU) are illustrated.

## Frontend SGLang

SGLang = "Structured Generation Language" — Python DSL with `fork`, `gen`, `[variable_name]`, `choices`, `run`. Interpreter mode (eager) or compiler mode (dataflow graph).

## Adoption

LLaVA online demo, DSPy backend integration.

## Tech report

arXiv:2312.07104