# Raw snapshot — SGLang RadixAttention (LMSYS blog)

- URL: https://lmsys.org/blog/2024-01-17-sglang/
- fetched_at: 2026-08-25
- source_type: blog (paper companion)
- recency: 2024-01-17
- license: Apache 2.0 (SGLang) / paper arXiv 2312.07104

## Headline

SGLang co-designs a backend runtime with a frontend language. Backend: RadixAttention. Frontend: Python DSL.

Throughput: up to 5× higher than Guidance and vLLM on common LLM workloads (Llama-7B, Mixtral-8x7B on A10G).

## RadixAttention

- Retains KV cache for both prompts and generation results
- Stores the mapping in a **radix tree** (sequences of tokens → KV cache tensors)
- KV tensors stored on GPU in paged layout, page size = one token
- LRU eviction policy (recursive leaf-node eviction)
- Cache-aware scheduling
- Compatible with continuous batching and paged attention
- Multi-modal: easily extends to image tokens

## KV cache sharing examples (Figure 3)

- Few-shot learning examples (shared prompt)
- Self-consistency questions (shared prompt)
- Chat history in multi-turn chat
- Search history in tree-of-thought

## Radix tree dynamics (Figure 4)

Tree operations: prefix matching, reuse, caching, eviction.
- (1) Empty tree
- (2) New prompt "Hello" → caches system prompt + "Hello" + "Hi"
- (3) New chat turn with same prefix → reuses system prompt + first turn
- (4) Second chat session starts → node split to allow two sessions to share system prompt
- (5) LRU evicts "c" node (memory limit)
- (6) Few-shot query → root split (new prefix)
- (7) More few-shot queries → split node to enable sharing
- (8) Message from first session → evicts second session (LRU)
- (9) Self-consistency sampling → evicts to make space

## Frontend (SGLang DSL)

- `fork` — creates multiple parallel copies of a prompt
- `gen` — invokes a non-blocking LLM generation
- `[variable_name]` — retrieves the result
- `choices` — imposes constraints
- `run` — executes a function with arguments
- Interpreter mode (eager) or compiler mode (dataflow graph, optimizations)

## Benchmarks

Workloads: MMLU, HellaSwag, ReAct Agent, Tree-of-Thought, JSON Decode, Chat (short/long), DSPy RAG, LLaVA Bench.
First-token latency benefits from prefix cache hit.

## Adoption

- Powers LLaVA online demo
- Integrated as DSPy backend
- Co-designs runtime and frontend
