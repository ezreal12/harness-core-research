# Raw snapshot — vLLM Design Doc: Automatic Prefix Caching (technical)

- URL: https://docs.vllm.ai/en/latest/design/prefix_caching/
- fetched_at: 2026-08-25
- source_type: oss-docs
- recency: 2026-06-23 (page timestamp)
- license: Apache 2.0 (vLLM)

## Core idea

Cache the KV-cache blocks of processed requests; reuse blocks when a new request shares the same prefix.

## Hash-based approach

Each block is hashed by:
- Parent hash value (hash of previous block)
- Block tokens (a tuple of tokens in this block; reduces collision risk)
- Extra hashes (LoRA IDs, multi-modality input hashes, cache salts for multi-tenant isolation)

`Block 1: |<--- block tokens ---->|` → hash(block_tokens + parent_hash + extras)
`Block 2: |<------- prefix ------>| |<--- block tokens --->|` → hash includes prefix
`Block 3: |<------------------ prefix -------------------->| |<--- block tokens ---->|`

## Multi-modal handling

Image placeholders (`<P>`) get a hash from the frontend image processor, included as `extra_hash` in all blocks containing the image. Without this, two requests with the same text but different images would erroneously share blocks.

## Cache isolation for security

`cache_salt` request field. Injected into the hash of the first block. Only requests with the same salt can reuse cached blocks. Prevents timing-based attacks (adversary inferring content from latency).

```json
{
  "messages": [...],
  "cache_salt": "your-cache-salt"
}
```

## KVCacheBlock data class (simplified)

```python
class KVCacheBlock:
    block_id: int           # immutable
    block_hash: BlockHash   # set when block full, reset on eviction
    ref_cnt: int            # number of requests using this block
    prev_free_block: "KVCacheBlock | None"
    next_free_block: "KVCacheBlock | None"
```

## Components in v1 KV cache manager

- Block Pool: list of all KVCacheBlocks
- Free Block Queue: head + tail pointers, doubly-linked list, O(1) move-to-tail
- Cache blocks: hash → block_id map
- Request blocks: request_id → block_ids map

## Operations

### Block allocation (new request)
1. `get_computed_blocks()`: hash prompt tokens, look up cache blocks
2. `allocate_slots()`: compute new required blocks; touch computed blocks (ref_cnt++, remove from free queue); allocate new from head of free queue (evicts cached head); add full blocks to cache map immediately

### Block allocation (running request)
1. Same allocate_slots, no prefix lookup
2. Append token IDs to existing + new blocks
3. Add to cache map when block fills

### Free
- When ref_cnt = 0, freed blocks added to free queue tail in REVERSE order (last block of request = least likely to be reused → evicted first)

### Eviction (LRU)
- Pop head of free queue (LRU block)
- Remove from cache block map
- Remove hash

## Example walkthrough (block size = 4, 10 blocks total)

Time 1: New request, 3 full blocks cached, 4th partial.
Time 2: Block 3 fills → cached, block 4 allocated.
Time 3: New request with 14 tokens, first 10 match → 2 blocks hit.
Time 4: Request 0 freed, blocks added to free queue in reverse, blocks 0+1 stay (still in use by request 1).
Time 5: Request 1 freed.
Time 6: New request with 29 tokens, first 12 match → 3 blocks hit, blocks 7,8,9,4,3 (evicted) allocated.

## Notes

- vLLM v0 deduplicated blocks (replaced block 3 with block 1)
- vLLM v1 has append-only block tables → duplicated blocks possible until request is freed
- Only FULL blocks cached (a 5-token prefix in a 4-token block size is NOT cached)
