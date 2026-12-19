# Raw snapshot — vLLM blog index (key entries relevant to axis 09)

- URL: https://blog.vllm.ai/
- fetched_at: 2026-08-25
- source_type: blog index (vLLM / LMSYS community)
- recency: 2026 (continuous, weekly posts)
- license: Apache 2.0 (most entries)

## Key entries relevant to axis 09

### Spec decode (2024-10-17)

"How Speculative Decoding Boosts vLLM Performance by up to 2.8x" — covers EAGLE, Medusa, n-gram proposers; up to **2.8× speedup** (numeric figure from the post's title, which I could not load directly but is widely cited).

### vLLM v0.6.0 perf update (2024-09-05)

"vLLM v0.6.0: **2.7× Throughput Improvement and 5× Latency Reduction**" — covers API server isolation, reduced CPU overhead, multi-step scheduling, async execution. (This is the throughput gain from internal improvements, separate from speculative decoding.)

### vLLM V1 (2025-01-27)

"vLLM V1: A Major Upgrade to vLLM's Core Architecture" — re-architected engine with simpler scheduler, "near-zero-overhead prefix caching," cleaner tensor parallelism, multiprocessing API server.

### EAGLE3 on AMD Instinct (2026-07-13)

"EAGLE3 Speculative Decoding on AMD Instinct GPUs: ...delivering up to **2.00× throughput gains for Kimi-K2.5** and **1.79× for MiniMax-M2.5**" — concrete EAGLE-3 throughput numbers in vLLM production.

### DeepSeek-V3.2 on GB300 (2026-02-13)

NVFP4 quantization, TP and EP deployment, throughput results on Blackwell.

### Serving agentic workloads at scale (2026-05-06)

"vLLM x Mooncake Store" — distributed KV cache for agentic workloads, "reusing shared prefixes across turns and instances to improve throughput, TTFT, end-to-end latency, and multi-GPU scaling." Direct connection to axis 09 latency and axis 05 cache reuse.

### Session-aware agentic routing (2026-06-02)

"How Session-Aware Agentic Routing in vLLM Semantic Router preserves long-horizon agent continuity with session memory, safe model-switch boundaries, **prefix-cache-aware switch pricing**, and replayable traces."

→ "prefix-cache-aware switch pricing" is the explicit connection between cost and cache: model switches mid-session that break the prefix cache are MORE expensive than model switches that preserve it.

### DCP (2026-08-07)

Decode Context Parallelism with vLLM — "shards KV cache across GPUs by sequence dimension, enabling **3× higher throughput** on long-context agentic workloads."

### Streaming Requests & Realtime API (2026-01-31)

vLLM's streamable inputs / Realtime WebSocket API.

### Unified Radix Cache (2026-08-11) — cross-axis to 05

"Hybrid (full + linear) attention models like Qwen3-8B with MTP heads" — signals that prefix caching for hybrid attention is an active 2026 research direction.

### Large-Scale Serving (2025-12-17)

"vLLM reaches **2.2k tokens per second per H200** for DeepSeek-style MoE serving with Wide-EP."