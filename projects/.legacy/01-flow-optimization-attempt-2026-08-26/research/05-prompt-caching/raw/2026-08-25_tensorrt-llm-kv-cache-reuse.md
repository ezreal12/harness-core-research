# Raw snapshot — NVIDIA TensorRT-LLM KV Cache Reuse

- URL: https://nvidia.github.io/TensorRT-LLM/advanced/kv-cache-reuse.html
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-09-15 (page last updated)
- license: vendor proprietary (NVIDIA)

## Overview

KV cache reuse shares and reuses KV cache pages between requests that start with the same prompt, reducing first-token latency.

## How to enable

1. **Model must support it** — built with `trtllm-build --use_paged_context_fmha enable`
2. **KV cache reuse is enabled by default** in KVCacheManager
   - Disable via `gptManagerBenchmark --enable_kv_cache_reuse enable=false`
   - In Triton: parameter `enable_kv_cache_reuse`
   - In Executor API: `enableBlockReuse=true` in `KvCacheConfig` (default)

### P-tuning caveat

When using p-tuning, requests may share fake input ids (values > vocab size). Need an `extra_ids` array of uint64: text tokens → 0, prompt tokens → non-zero (per-embedding-table id). Requests with the same prompt embedding table should use the same extra_ids.

## Performance expectations

- Reuse reduces first-token latency
- Bigger savings when shared prompt is longer relative to total
- Biggest savings when identical requests run back-to-back → first output token approaches subsequent-token latency

## Situations that prevent reuse

- KV cache state only reusable after the request that computed it terminates
- Large batch size: many shared-prefix requests may launch before first request finishes → no reuse until one terminates
- Memory pressure: reusable blocks evicted based on LRU when new requests need space
- Block size trade-off: larger blocks = better kernel efficiency, lower reuse likelihood. Default 128 tokens, configurable via `trtllm-build --tokens_per_block N` (must be power of 2)

## Offloading to host memory

- Increases reuse likelihood — needed blocks are copied to host buffer instead of evicted
- Cost: copy between CPU and GPU
- Negligible on Grace-Hopper, small net benefit on x86+Hopper, unlikely to benefit on older architectures
- Configure via `kv_host_cache_bytes` parameter (pinned memory)
- Setting pinned memory on x86 can take 10s of seconds (one-time cost)
