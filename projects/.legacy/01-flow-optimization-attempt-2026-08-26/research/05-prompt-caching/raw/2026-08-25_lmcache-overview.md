# Raw snapshot — LMCache (KV cache infrastructure)

- URL: https://lmcache.ai/
- fetched_at: 2026-08-25
- source_type: vendor-docs (open-source project home)
- recency: 2026
- license: Apache 2.0 (LMCache)

## What it is

LMCache is a KV cache infrastructure layer for LLM inference, originated from University of Chicago systems research. It treats the KV cache as AI-native memory that can be stored, compressed, retrieved, and reused across the cluster.

## Core capabilities

1. **Storage** — Persist KV cache beyond GPU VRAM (CPU memory, local disk, external backends)
2. **Reuse** — Load previously computed KV cache between requests, reduce duplicate prefill
3. **Search** — CacheBlend: look up reusable fragments, breaking the exact-prefix-match limit
4. **Compression** — Reduce KV cache memory footprint
5. **Migration** — Transfer KV cache across workers, engines, deployment modes
6. **Observability** — Track cache behavior, storage migration, reuse patterns

## Deployment modes

- **In-process mode** — simplest, LMCache runs inside inference engine process
- **Multi-process (MP) mode** — LMCache as separate daemon, engine workers can restart without losing cache
- MP mode is the recommended path

## Ecosystem integrations

- **Nvidia Dynamo** — integrates with vLLM, reduces redundant compute for long-context / high-concurrency
- **Google Cloud GKE** — tiered KV cache storage with node-local storage
- **AMD MI300X** — 3-10× speedup with vLLM for Qwen3, Llama3, Qwen-VL
- **CoreWeave AI Object Storage** — distributed storage for cached KV
- **Redis** — real-time storage and retrieval infrastructure
- **PyTorch Foundation** — project under the PyTorch ecosystem

## Related papers

- LMCache: An Efficient KV Cache Layer for Enterprise-Scale LLM Inference (tech report)
- CacheGen: KV Cache Compression and Streaming for Fast LLM Serving (arXiv 2310.07240)
- CacheBlend: Fast LLM Serving for RAG with Cached Knowledge Fusion (arXiv 2405.16444)

## Notable for this axis

CacheBlend is interesting because it breaks the "exact prefix match" assumption that all other prefix-cache systems rely on. It can splice together cached fragments from different requests, useful for RAG where retrieval changes per query.
