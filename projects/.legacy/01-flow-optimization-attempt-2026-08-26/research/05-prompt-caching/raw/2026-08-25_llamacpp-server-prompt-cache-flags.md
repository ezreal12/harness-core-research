# Raw snapshot — llama.cpp HTTP server README (KV cache / prompt cache flags)

- URL: https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
- fetched_at: 2026-08-25
- source_type: oss-docs
- recency: 2026 (master branch)
- license: MIT (llama.cpp)

## Prompt caching flags

### `--cache-prompt` / `--no-cache-prompt`
"whether to enable prompt caching (default: enabled)"

### `--cache-reuse N`
"min chunk size to attempt reusing from the cache via KV shifting, requires prompt caching to be enabled (default: 0)"

### `--cache-ram N`
"set the maximum cache size in MiB (default: 8192, -1 - no limit, 0 - disable)"

### `--cache-idle-slots` / `--no-cache-idle-slots`
"save idle slots to the prompt cache on new task, and clear them when using unified KV (default: enabled, requires cache-ram)"

## KV cache configuration

### `-ctk, --cache-type-k TYPE`
KV cache data type for K. Allowed: f32, f16, bf16, q8_0, q4_0, q4_1, iq4_nl, q5_0, q5_1 (default: f16)

### `-ctv, --cache-type-v TYPE`
Same options for V tensor.

### `-kvo, --kv-offload` / `-nkvo, --no-kv-offload`
"whether to enable KV cache offloading (default: enabled)"

### `--slot-prompt-similarity SIMILARITY`
"how much the prompt of a request must match the prompt of a slot in order to use that slot (default: 0.10, 0.0 = disabled)"

### `--slot-save-path PATH`
"path to save slot kv cache (default: disabled)"

### `-ctxcp, --ctx-checkpoints N`
"max number of context checkpoints to create per slot (default: 32)"

### `--kv-unified` / `--no-kv-unified`
"use single unified KV buffer shared across all sequences (default: enabled if number of slots is auto)"

## Notable

- llama.cpp cache is **per-server** (no cross-server routing)
- Default cache is **prefix match** (no advanced radix tree as in SGLang)
- KV shifting via `--cache-reuse` allows partial cache hits (not just exact prefix)
- Slot-prompt-similarity 0.10 = some fuzziness in matching
- Server exposes `/v1/chat/completions` (OpenAI-compatible) and `/v1/messages` (Anthropic Messages API-compatible)

## Source

The wiki (https://github.com/ggml-org/llama.cpp/wiki/Home) does not have a dedicated prompt-caching page; the flag set above comes from the master-branch server README. README.md at the project root links to this server README.
