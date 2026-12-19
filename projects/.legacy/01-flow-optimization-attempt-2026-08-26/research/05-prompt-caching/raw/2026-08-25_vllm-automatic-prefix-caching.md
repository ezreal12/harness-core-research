# Raw snapshot — vLLM Automatic Prefix Caching

- URL: https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html
- fetched_at: 2026-08-25
- source_type: oss-docs
- recency: 2026-04-28 (page timestamp)
- license: Apache 2.0 (vLLM)

## Overview

Automatic Prefix Caching (APC) caches the KV cache of existing queries. A new query reuses the KV cache if it shares the same prefix with an existing query, skipping the computation of the shared part.

Enable: `enable_prefix_caching=True` in vLLM engine.

## Example workloads

- Long document query — user repeatedly queries the same long document (e.g. software manual)
- Multi-round conversation — user chats with the same application across multiple rounds

## Limits

- APC reduces time in the **prefilling phase** only (not decoding)
- No benefit when generation dominates or when prefixes don't match

## Design (v1 engine) — hash-based

Block hash = `hash(tuple[components])` where components are:
- Parent hash value
- Block tokens (a tuple of tokens in the block; reduces hash collision risk)
- Extra hashes: LoRA IDs, multi-modality input hashes, **cache salts** (multi-tenant isolation)

Default hashing: `sha256` (collision-resistant). Options via `--prefix-caching-hash-algo`:
- `sha256` — Python pickle serialization (default)
- `sha256_cbor` — CBOR2, reproducible cross-language
- `xxhash` — non-cryptographic, faster (with `xxhash` pkg)
- `xxhash_cbor` — CBOR + xxHash

Only full blocks are cached.

## Multi-modality support

Image placeholders (`<P>`) get an image hash from the frontend image processor, included in the block's `extra_hash`. This distinguishes requests with different images at the same text prefix.

## Cache isolation (security)

Per-request `cache_salt` injected into the first block's hash. Only requests with the same salt can reuse cached KV blocks, preventing timing-based attacks in shared environments.

```json
{
  "messages": [...],
  "cache_salt": "your-cache-salt"
}
```

## Data structure

- `KVCacheBlock`: block_id, block_hash, ref_cnt, doubly-linked-list pointers for the free queue
- Block pool (all blocks allocated up front)
- Free block queue: head/tail pointers, O(1) move-to-tail
- Cache blocks: hash → block_id map
- Request blocks: request_id → block_ids map

## Operations

- **Block allocation (new request)**: get computed blocks via hash lookup; touch them (ref_cnt++); allocate new blocks from head of free queue; cached head blocks get evicted
- **Block allocation (running request)**: similar, no prefix lookup
- **Free**: blocks added to tail of free queue in reverse order
- **Eviction (LRU)**: pop head of free queue; remove from cache blocks map; remove hash

## Duplicated blocks caveat

In vLLM v1, block table is append-only, so a duplicated block (same hash as an existing block) is not deduplicated until the request is freed.
