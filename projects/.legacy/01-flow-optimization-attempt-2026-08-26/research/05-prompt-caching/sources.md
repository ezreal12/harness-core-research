# 05 — prompt-caching: sources

Minimum 15 entries below. Each entry follows BACKUP_CONVENTION.md §3.

## [1] Anthropic — Prompt Caching (official docs)
- URL: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- source_type: vendor-docs
- recency: 2026 (auto-updated)
- license: unknown (vendor proprietary)
- axis: 05-prompt-caching
- one_line: Anthropic's main prompt-caching reference: automatic vs explicit `cache_control` breakpoints, 4-breakpoint max, 5m/1h TTL, exact-match policy, 20-block lookback, tools→system→messages hierarchy.
- raw: ./raw/2026-08-25_anthropic-prompt-caching-docs.md
- quote_for_axis: "Prompt caching references the entire prompt - `tools`, `system`, and `messages` (in that order) up to and including the block designated with `cache_control`." — The lookback is 20 blocks per breakpoint; cache writes happen only at the breakpoint itself.

## [2] Anthropic — Cache Diagnostics (beta)
- URL: https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics
- source_type: vendor-docs
- recency: 2026 (beta header cache-diagnosis-2026-04-07)
- license: unknown (vendor proprietary)
- axis: 05-prompt-caching
- one_line: Anthropic's beta API that compares two consecutive requests and reports the first point of prefix divergence (`model_changed`, `system_changed`, `tools_changed`, `messages_changed`).
- raw: ./raw/2026-08-25_anthropic-cache-diagnostics.md
- quote_for_axis: "`diagnostics` answers 'did my request change?' while `usage.cache_read_input_tokens` answers 'did the cache hit?'." This is the closest vendor-provided debugging tool for prefix-cache misses.

## [3] Anthropic — "Prompt caching with Claude" launch blog
- URL: https://www.anthropic.com/news/prompt-caching
- source_type: blog
- recency: 2024-08-14 (initial), updated 2024-12-17 GA
- license: unknown (vendor proprietary)
- axis: 05-prompt-caching
- one_line: Anthropic's product announcement with published latency/cost numbers — 100K-token "chat with a book" cache hit cuts TTFT 11.5s→2.4s (-79%) and cost -90%.
- raw: ./raw/2026-08-25_anthropic-prompt-caching-launch.md
- quote_for_axis: "Writing to the cache costs 25% more than our base input token price for any given model, while using cached content is significantly cheaper, costing only 10% of the base input token price."

## [4] OpenAI — Prompt Caching (official docs)
- URL: https://platform.openai.com/docs/guides/prompt-caching
- source_type: vendor-docs
- recency: 2026
- license: unknown (vendor proprietary)
- axis: 05-prompt-caching
- one_line: OpenAI's reference for `prompt_cache_options.mode` (implicit/explicit), `prompt_cache_key` for routing, 30m TTL on GPT-5.6+, 1.25× write / 0.1× read pricing, settings that affect prefix matching.
- raw: ./raw/2026-08-25_openai-prompt-caching-docs.md
- quote_for_axis: "A request can reuse a cached prefix only if it reaches a machine holding a matching entry that has not expired. Routing requests to the right machine is therefore important for cache reuse." — This is the explicit machine-routing story that Anthropic and Google don't surface.

## [5] OpenAI — "Prompt Caching in the API" launch blog
- URL: https://openai.com/index/api-prompt-caching/
- source_type: blog
- recency: 2024-10-01
- license: unknown (vendor proprietary)
- axis: 05-prompt-caching
- one_line: Original 2024 OpenAI prompt-caching launch — implicit-only, 1,024-token minimum, 128-token increments, 50% discount, no explicit breakpoints.
- raw: ./raw/2026-08-25_openai-prompt-caching-launch.md
- quote_for_axis: "The API caches the longest prefix of a prompt that has been previously computed, starting at 1,024 tokens and increasing in 128-token increments." This is the design from before GPT-5.6+ introduced explicit breakpoints; the two docs combined show OpenAI's evolution from implicit-only to explicit.

## [6] Google Gemini — Context Caching
- URL: https://ai.google.dev/gemini-api/docs/caching (via Wayback 2025-12-25; live URL was unreachable at fetch time)
- source_type: vendor-docs
- recency: 2025-12
- license: CC BY 4.0
- axis: 05-prompt-caching
- one_line: Google's two-mode design — implicit (automatic on Gemini 2.5) and explicit (`caches.create` / `cached_content`). Minimum 1,024 tokens (2.5 Flash), 4,096 (2.5 Pro). Cached content is a prefix; model treats it identically to fresh tokens.
- raw: ./raw/2026-08-25_gemini-context-caching-wayback.md
- quote_for_axis: "The model doesn't make any distinction between cached tokens and regular input tokens. Cached content is a prefix to the prompt." This is a stronger statement than the Anthropic/OpenAI docs make — the prefix is transparent to the model.

## [7] vLLM — Automatic Prefix Caching (feature docs)
- URL: https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html
- source_type: oss-docs
- recency: 2026-04-28
- license: Apache 2.0
- axis: 05-prompt-caching
- one_line: vLLM's user-facing APC doc — `enable_prefix_caching=True` toggle, prefilling-only benefit, two example workloads (long doc query, multi-round chat).
- raw: ./raw/2026-08-25_vllm-automatic-prefix-caching.md
- quote_for_axis: "APC only reduces the time of processing the queries (the prefilling phase) and does not reduce the time of generating new tokens (the decoding phase)."

## [8] vLLM — Automatic Prefix Caching (design doc, technical)
- URL: https://docs.vllm.ai/en/latest/design/prefix_caching/
- source_type: oss-docs
- recency: 2026-06-23
- license: Apache 2.0
- axis: 05-prompt-caching
- one_line: vLLM v1 technical design — block hashing (parent hash + tokens + extras), `cache_salt` for multi-tenant isolation, sha256/cbor/xxhash options, image placeholder hash, LRU eviction via free queue.
- raw: ./raw/2026-08-25_vllm-design-prefix-caching.md
- quote_for_axis: "We hash each kv-cache block by the tokens in the block and the tokens in the prefix before the block." — Three-component hash: parent_hash, block_tokens, extra_hashes (LoRA id, mm hash, cache_salt).

## [9] SGLang / LMSYS — RadixAttention launch blog
- URL: https://lmsys.org/blog/2024-01-17-sglang/
- source_type: blog (paper companion, arXiv 2312.07104)
- recency: 2024-01-17
- license: Apache 2.0
- axis: 05-prompt-caching
- one_line: SGLang introduces RadixAttention — KV cache stored in a radix tree for automatic prefix matching, LRU eviction, 5× throughput over Guidance/vLLM on common LLM workloads.
- raw: ./raw/2026-08-25_sglang-radixattention-lmsys-blog.md
- quote_for_axis: "Instead of discarding the KV cache after finishing a generation request, our approach retains the KV cache for both prompts and generation results in a radix tree."

## [10] SGLang — Welcome page (current state of project)
- URL: https://docs.sglang.ai/index.html
- source_type: oss-docs
- recency: 2026
- license: Apache 2.0
- axis: 05-prompt-caching
- one_line: Current SGLang home — confirms RadixAttention and prefix caching as the runtime's core differentiator; links to "Unified Radix Cache" (2026-08) for hybrid models.
- raw: none (web page fetch confirmed the existence of RadixAttention as a first-class feature; full page is JS-rendered)
- quote_for_axis: "Designed for low-latency, high-throughput inference with RadixAttention, prefix caching, and multi-GPU parallelism."

## [11] NVIDIA TensorRT-LLM — KV Cache Reuse
- URL: https://nvidia.github.io/TensorRT-LLM/advanced/kv-cache-reuse.html
- source_type: vendor-docs
- recency: 2025-09-15
- license: unknown (NVIDIA proprietary)
- axis: 05-prompt-caching
- one_line: TensorRT-LLM's KV cache reuse — paged-context FMHA requirement, default-on in KVCacheManager, LRU eviction, host-memory offloading via `kv_host_cache_bytes`, p-tuning extra-ids workaround.
- raw: ./raw/2026-08-25_tensorrt-llm-kv-cache-reuse.md
- quote_for_axis: "KV cache state only becomes reusable after the request that computed it terminates. If you have a shared system prompt, the first request will compute kv cache state for the system prompt, the second request will reuse it, but only if the second request launches after the first request completed."

## [12] AWS Bedrock — Prompt Caching
- URL: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- source_type: vendor-docs
- recency: 2026
- license: unknown (AWS proprietary)
- axis: 05-prompt-caching
- one_line: Bedrock's unified prompt-caching surface — per-model minimums (512–4,096 tokens), 4-checkpoint max, tools→system→messages order, separate paths for Anthropic (simplified cache management) and OpenAI (explicit breakpoints on Responses API).
- raw: ./raw/2026-08-25_aws-bedrock-prompt-caching.md
- quote_for_axis: "Cache checkpoints are processed in this order: `tools` → `system` → `messages`. The minimum cache size is evaluated against the cumulative tokens across all three sections combined, not each section individually. Because the sections are chained, changing content in an earlier section invalidates the cache for later sections."

## [13] Azure OpenAI — Prompt Caching
- URL: https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching
- source_type: vendor-docs
- recency: 2026-08-11
- license: unknown (Microsoft proprietary)
- axis: 05-prompt-caching
- one_line: Azure OpenAI's prompt-caching surface — `prompt_cache_key` for routing, explicit vs implicit mode, in-memory vs 24h retention (with ZDR dependency), PTU-M vs Standard differences, data residency constraints.
- raw: ./raw/2026-08-25_azure-openai-prompt-caching.md
- quote_for_axis: "If requests for the same prefix and `prompt_cache_key` combination exceed approximately 15 requests per minute, some requests might miss the cache. For higher-volume workloads, distribute requests across multiple keys while keeping a stable mapping between each key and its shared prompt prefixes."

## [14] Mistral — Chat Completion API spec
- URL: https://docs.mistral.ai/api/endpoint/chat
- source_type: vendor-docs
- recency: 2026
- license: unknown (Mistral proprietary)
- axis: 05-prompt-caching
- one_line: Mistral's API spec exposes `prompt_cache_key` on chat completion requests — "use the same key for requests with shared prompt prefixes ... cached tokens are billed at 10% of the standard input token price." No explicit-mode/TTL docs surface.
- raw: ./raw/2026-08-25_mistral-api-prompt-cache-key.md
- quote_for_axis: "A cache key for prompt caching. Use the same key for requests with shared prompt prefixes, such as multi-turn conversations or repeated system prompts, to increase cache hits. Cached tokens are billed at 10% of the standard input token price." — This is the only prompt-cache surface Mistral exposes in their public docs.

## [15] llama.cpp — HTTP server README (KV/prompt cache flags)
- URL: https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
- source_type: oss-docs
- recency: 2026 (master branch)
- license: MIT
- axis: 05-prompt-caching
- one_line: llama.cpp's prompt-cache surface — `--cache-prompt` (default on), `--cache-reuse N` (KV shifting for partial matches), `--cache-ram N` (cache size), `--slot-prompt-similarity 0.10` (fuzzy matching), unified KV buffer, slot save/load.
- raw: ./raw/2026-08-25_llamacpp-server-prompt-cache-flags.md
- quote_for_axis: "`--cache-reuse N` — min chunk size to attempt reusing from the cache via KV shifting, requires prompt caching to be enabled (default: 0)." llama.cpp is the only project that offers **KV shifting** — partial prefix matches via positional shifting, not exact-prefix only.

## [16] LMCache — KV cache infrastructure (project home)
- URL: https://lmcache.ai/
- source_type: vendor-docs (open-source project home)
- recency: 2026
- license: Apache 2.0
- axis: 05-prompt-caching
- one_line: LMCache — a cross-engine KV cache layer (vLLM, etc.) with storage (CPU/disk/external), reuse, CacheBlend search (non-exact-prefix matching), compression, migration, observability.
- raw: ./raw/2026-08-25_lmcache-overview.md
- quote_for_axis: "Search: through CacheBlend to look up reusable KV cache fragments, breaking the exact-prefix-match limit." — Notable because every other system in this list requires exact prefix matching; CacheBlend is the only one that breaks that assumption.

## [17] LMSYS — "Unified Radix Cache: One Tree for Hybrid Model Prefix Caching" (2026-08-11)
- URL: https://lmsys.org/blog/2026-08-11-unified-radix-cache/
- source_type: blog
- recency: 2026-08-11
- license: unknown (LMSYS)
- axis: 05-prompt-caching
- one_line: LMSYS follow-up to the original RadixAttention blog — extends the radix tree approach to hybrid (full + linear) attention models like Qwen3-8B with MTP heads.
- raw: none (mentioned in SGLang index page news feed; not fetched in detail to limit scope)
- quote_for_axis: Title only. "Unified Radix Cache: One Tree for Hybrid Model Prefix Caching" — signals that prefix caching for hybrid attention is an active 2026 research direction. Worth a deeper read in a later pass.

---

## Additional items noted but not added as primary entries

The following were fetched and reviewed but did not add new primary material beyond what the 17 entries above already cover; they are listed here for completeness.

- LMCache paper "CacheBlend" (arXiv 2405.16444) — referenced via the LMCache home page snapshot; not fetched directly
- LMCache paper "CacheGen" (arXiv 2310.07240) — referenced via the LMCache home page snapshot; not fetched directly
- vLLM blog post `2024-09-05/prefix-cache.html` — returned 404 (URL guessed)
- OpenAI help-center article 10288069 — returned 404 (URL guessed)
- Databricks blog `prompt-caching-llm-inference` — returned 404 (URL guessed)
- SGLang docs page `docs/advanced_features/separate_reasoning` — 404 on the original path; reasoning-parser page was found separately but does not cover prompt caching
- `repo/sgl-project/sglang` index file — provides project structure but no new cache content
