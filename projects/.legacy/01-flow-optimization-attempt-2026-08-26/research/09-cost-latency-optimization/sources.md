# 09 — cost-latency-optimization: sources

Minimum 17 entries below (covers vendor pricing, batch APIs, streaming, tokenizers, speculative decoding, agent cost analysis). Each entry follows BACKUP_CONVENTION.md §3.

## [1] OpenAI Pricing — official docs
- URL: https://platform.openai.com/docs/pricing
- source_type: vendor-docs
- recency: 2026 (gpt-5.6 line; regional processing uplift effective 2026-03-05; Fast mode renamed from Priority 2026-07-30)
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Authoritative per-token prices for the entire OpenAI catalog (gpt-5.6-sol/terra/luna, o-series, image/video/realtime/embedding/fine-tuning/web-search), across five service tiers (Standard/Batch/Flex/Fast/Cyber) and including cached input & cache write line items.
- raw: ./raw/2026-08-25_openai-pricing.md
- quote_for_axis: "GPT-5.6 Sol's promotional pricing is available at least through November 21, 2026." — table also lists cached input and cache write columns separately for every model, making cost attribution per-call directly computable.

## [2] Anthropic Pricing — official public page
- URL: https://www.anthropic.com/pricing
- source_type: vendor-docs
- recency: 2026 (Fable 5 / Opus 5 / Sonnet 5 / Haiku 4.5 lines)
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Current per-token price list for the Anthropic catalog including Fable 5 ($10/$50), Opus 5 ($5/$25), Sonnet 5 ($2/$10), Haiku 4.5 ($1/$5) plus cache-write and cache-read line items (5-min TTL; 1-hour cache documented separately).
- raw: ./raw/2026-08-25_anthropic-pricing.md
- quote_for_axis: "Get up to 2.5x faster speeds with fast mode for Opus 5 at 2x standard pricing" — explicit latency-for-cost lever documented.

## [3] Mistral API Pricing — official page
- URL: https://mistral.ai/pricing/api/
- source_type: vendor-docs
- recency: 2026 (Medium 3.5, Small 4, Large 3, GLM 5.2, Ministral 3 3B/8B/14B, Voxtral)
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Mistral's per-token pricing for all served models plus tool/API pricing (web search $30/1k calls, OCR $3/1k pages, image gen $100/1k images), with toggles for Standard/Batch/Priority tiers and Regional/Cached input modifiers.
- raw: ./raw/2026-08-25_mistral-api-pricing.md
- quote_for_axis: "Cached input tokens: -90% on input token" — Mistral's only on-page cache-discount surface; no separate cache-write fee is surfaced.

## [4] Google Gemini (Vertex AI / Agent Platform) Pricing
- URL: https://cloud.google.com/vertex-ai/generative-ai/pricing
- source_type: vendor-docs
- recency: 2026 (Gemini 3 / 3.5 / 3.6 / 3.7 / 2.5 family)
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Per-token prices for the entire Gemini catalog across three service tiers (Standard, Priority≈1.8×, Flex/Batch=½), with cached input prices ~10% of input, separate ≤200K and >200K context rates, and grounding add-on costs.
- raw: ./raw/2026-08-25_gemini-vertex-pricing.md
- quote_for_axis: "You're charged only for requests that return a 200 response code. ... Starting with Gemini 3.5, function declarations are included in the input token count." — both facts are non-obvious and material for agent cost attribution.

## [5] OpenAI Batch API guide
- URL: https://platform.openai.com/docs/guides/batch
- source_type: vendor-docs
- recency: 2026
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: OpenAI's async batch endpoint with 50% cost discount, 24-hour SLA, separate rate-limit pool, 50k requests / 200 MB per batch, and end-to-end lifecycle (validating → in_progress → finalizing → completed).
- raw: ./raw/2026-08-25_openai-batch-api.md
- quote_for_axis: "Better cost efficiency: 50% cost discount compared to synchronous APIs ... using the Batch API will not consume tokens from your standard per-model rate limits" — two independent levers: discount + dedicated rate pool.

## [6] Anthropic Message Batches API guide
- URL: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- source_type: vendor-docs
- recency: 2026
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Anthropic's batch endpoint (≤100k requests / 256 MB / 24h window), 50% discount on input+output, explicit cache-stacking guidance (1-hour cache recommended for batches, hit rates "30–98%" reported), and per-model batch prices across the full Claude catalog.
- raw: ./raw/2026-08-25_anthropic-batch-processing.md
- quote_for_axis: "Consider using the 1-hour cache duration with prompt caching for better cache hit rates when processing batches with shared context." — concrete guidance for combining cache + batch.

## [7] Anthropic Streaming Messages guide
- URL: https://platform.claude.com/docs/en/build-with-claude/streaming
- source_type: vendor-docs
- recency: 2026
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Anthropic SSE streaming protocol (message_start → content_block_* → message_delta → message_stop), explicit caveat that `usage.token_counts` are cumulative in the deltas, fine-grained tool streaming via `eager_input_streaming`, and two distinct error-recovery recipes for Claude 4.5 vs 4.6+.
- raw: ./raw/2026-08-25_anthropic-streaming.md
- quote_for_axis: "The token counts shown in the `usage` field of the `message_delta` event are *cumulative*." — clients must accumulate tokens themselves to compute streaming cost.

## [8] OpenAI Streaming API guide
- URL: https://platform.openai.com/docs/guides/streaming
- source_type: vendor-docs
- recency: 2026
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: OpenAI SSE streaming transport (typed events for text, function calls, file search, code interpreter), moderation caveat (scores arrive only on completion, not in partial deltas), and the WebSocket-mode alternative.
- raw: ./raw/2026-08-25_openai-streaming.md
- quote_for_axis: "Note that streaming the model's output in a production application makes it more difficult to moderate the content of the completions, as partial completions may be more difficult to evaluate." — streaming is a latency optimization, not a cost optimization; same final token cost.

## [9] SGLang RadixAttention launch blog (LMSYS)
- URL: https://lmsys.org/blog/2024-01-17-sglang/
- source_type: blog (paper companion, arXiv 2312.07104)
- recency: 2024-01-17
- license: Apache 2.0
- axis: 09-cost-latency-optimization
- one_line: SGLang introduces RadixAttention — KV cache in a radix tree for automatic prefix matching, LRU eviction, paged layout, and up to **5× throughput** over Guidance and vLLM on common LLM workloads.
- raw: ./raw/2026-08-25_sglang-radixattention-lmsys-blog.md
- quote_for_axis: "Instead of discarding the KV cache after finishing a generation request, our approach retains the KV cache for both prompts and generation results in a radix tree." — the foundational prefix-reuse design that makes TTFT reduction possible for harnesses with stable prefixes.

## [10] SGLang Speculative Decoding feature docs
- URL: https://docs.sglang.ai/advanced_features/speculative_decoding.html
- source_type: oss-docs
- recency: 2026
- license: Apache 2.0
- axis: 09-cost-latency-optimization
- one_line: SGLang's full speculative-decoding surface (EAGLE-2, EAGLE-3, MTP, DFlash, STANDALONE, NGRAM, NEXTN, V2 overlap scheduler) with a published MT-bench benchmark showing **373.25 tok/s on Llama-3.1-8B / 1× H100 with EAGLE-3** vs 158.34 tok/s without (≈ 2.4×).
- raw: ./raw/2026-08-25_sglang-speculative-decoding.md
- quote_for_axis: "Best speed/quality (recommended): Use EAGLE-3 with --speculative-algorithm EAGLE3." — SGLang's official recommendation as of 2026.

## [11] vLLM Speculative Decoding feature docs
- URL: https://docs.vllm.ai/en/latest/features/speculative_decoding/
- source_type: oss-docs
- recency: 2026-08-20
- license: Apache 2.0
- axis: 09-cost-latency-optimization
- one_line: vLLM V1's speculative-decoding surface: EAGLE, MTP, draft model, PARD, MLP speculator, n-gram, suffix, custom proposer, dynamic SD, and adaptive verification (DSpark); spec-config JSON schema; explicit lossless-guarantee tests; cross-vocabulary draft via Token-Level Intersection (TLI).
- raw: ./raw/2026-08-25_vllm-speculative-decoding-docs.md
- quote_for_axis: "Use `use_heterogeneous_vocab: true` to enable the Token-Level Intersection (TLI) algorithm, which allows draft models from a different model family with a different tokenizer." — removes the main constraint of Leviathan 2022.

## [12] Leviathan, Kalman, Matias — Speculative Decoding paper
- URL: https://arxiv.org/abs/2211.17192
- source_type: paper (ICML 2023 Oral)
- recency: 2022-11 (v1), 2023-05-18 (v2)
- license: CC BY 4.0
- axis: 09-cost-latency-optimization
- one_line: The original speculative-decoding paper — exact-output-distribution decoding with a small draft model verified by a large target model; **2×–3× acceleration** on T5-XXL with identical outputs.
- raw: ./raw/2026-08-25_speculative-decoding-leviathan-paper.md
- quote_for_axis: "Using speculative execution and a novel sampling method, we can make exact decoding from the large models faster ... without changing the distribution." — speculative decoding is lossless; only wall-clock latency changes.

## [13] Li et al. — EAGLE-3 paper
- URL: https://arxiv.org/abs/2503.01840
- source_type: paper
- recency: 2025-03-03 (v1), 2025-04-23 (v3)
- license: unknown (EAGLE repo Apache 2.0)
- axis: 09-cost-latency-optimization
- one_line: EAGLE-3 abandons feature prediction in favor of direct token prediction + multi-layer feature fusion ("training-time test"); up to **6.5× speedup**, ~1.4× over EAGLE-2, **1.38× throughput gain in SGLang at batch size 64**.
- raw: ./raw/2026-08-25_eagle3-paper.md
- quote_for_axis: "EAGLE-3 achieves a speedup ratio up to 6.5x, with about 1.4x improvement over EAGLE-2." — current SOTA for speculative decoding as of 2026.

## [14] openai/tiktoken — BPE tokenizer library
- URL: https://github.com/openai/tiktoken
- source_type: oss-repo
- recency: 2026 (continuously maintained, 19.1k stars)
- license: MIT
- axis: 09-cost-latency-optimization
- one_line: OpenAI's fast BPE tokenizer library, shipping the `o200k_base` (current gen), `cl100k_base` (GPT-4/3.5), `p50k_base` (Codex), and `r50k_base` (GPT-3) encodings; claimed 3–6× faster than comparable OSS tokenizers.
- raw: ./raw/2026-08-25_tiktoken-repo.md
- quote_for_axis: "tiktoken is between 3-6x faster than a comparable open source tokeniser ... On average, in practice, each token corresponds to about 4 bytes." — needed for client-side cost prediction and per-message cost attribution without an API call.

## [15] huggingface/tokenizers — Rust-based tokenizer library
- URL: https://github.com/huggingface/tokenizers
- source_type: oss-repo
- recency: 2026 (11k stars, 2,012 commits)
- license: Apache 2.0
- axis: 09-cost-latency-optimization
- one_line: HuggingFace's fast Rust-based tokenizer library supporting BPE, WordPiece, and Unigram with training pipeline, alignment tracking, and bindings for Python / Node.js / Ruby / native Rust.
- raw: ./raw/2026-08-25_hf-tokenizers-repo.md
- quote_for_axis: "Takes less than 20 seconds to tokenize a GB of text on a server's CPU." — the OSS counterpart to tiktoken; broader tokenizer-type support but slower per-token than tiktoken for fixed BPE vocabularies.

## [16] Anthropic — "How we built our multi-agent research system" (cost excerpt)
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- source_type: blog
- recency: 2025-06-13
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Anthropic's multi-agent Research system: agents use **~4×** chat-token volume, multi-agent systems **~15×** chat-token volume; **token usage alone explains 80%** of BrowseComp performance variance; **90.2%** accuracy gain on internal eval for multi-agent over single-agent Opus 4.
- raw: ./raw/2026-08-25_anthropic-multi-agent-research-cost-excerpt.md
- quote_for_axis: "In our analysis, three factors explained 95% of the performance variance in the BrowseComp evaluation ... token usage by itself explains 80% of the variance." — the empirical basis for treating token usage as the primary cost lever.

## [17] Cognition — "Don't Build Multi-Agents"
- URL: https://www.cognition.ai/blog/dont-build-multi-agents
- source_type: blog
- recency: 2025-06-12
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Cognition (Devin) argues for single-threaded agents with a separate compression model over multi-agent fan-out; "Actions carry implicit decisions, and conflicting decisions carry bad results."
- raw: ./raw/2026-08-25_cognition-dont-build-multi-agents.md
- quote_for_axis: "It turns out subagent 1 actually mistook your subtask and started building a background that looks like Super Mario Bros ... Now the final agent is left with the undesirable task of combining these two miscommunications." — counter-position: failed multi-agent work still costs tokens.

## [18] Anthropic — Claude Sonnet 4.5 launch (cost-relevant)
- URL: https://www.anthropic.com/news/claude-sonnet-4-5
- source_type: blog
- recency: 2025-09-29
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: Claude Sonnet 4.5 launch blog with retained $3/$15 per MTok pricing, customer-reported cost/quality gains (Figma Make 9%→0% edit errors; Hai security -44% intake time; Devin +18% planning, +12% end-to-end), and 30+ hour single-task focus.
- raw: ./raw/2026-08-25_anthropic-sonnet-4-5-launch.md
- quote_for_axis: "Pricing remains the same as Claude Sonnet 4, at $3/$15 per million tokens." — same price for substantially better quality is a positive price/quality shift.

## [19] Snell et al. — "Scaling LLM Test-Time Compute Optimally" (2024)
- URL: https://arxiv.org/abs/2408.03314
- source_type: paper (arXiv preprint)
- recency: 2024-08-06
- license: CC BY 4.0
- axis: 09-cost-latency-optimization
- one_line: Establishes compute-optimal test-time compute allocation; **>4× more efficient** than best-of-N baseline; can outperform a 14× larger model via FLOPs-matched compute.
- raw: ./raw/2026-08-25_snell-test-time-compute-paper.md
- quote_for_axis: "Using this compute-optimal strategy, we can improve the efficiency of test-time compute scaling by more than 4x compared to a best-of-N baseline. Additionally, in a FLOPs-matched evaluation, we find that on problems where a smaller base model attains somewhat non-trivial success rates, test-time compute can be used to outperform a 14x larger model." — directly relevant to cost/quality optimization.

## [20] LangChain — "The rise of 'context engineering'"
- URL: https://blog.langchain.com/the-rise-of-context-engineering/
- source_type: blog
- recency: 2025-06-23
- license: unknown (vendor proprietary)
- axis: 09-cost-latency-optimization
- one_line: LangChain's canonical statement on context engineering — defines "right information + right tools + right format"; argues most agent failures are communication failures, not capability failures, which directly affects token efficiency.
- raw: ./raw/2026-08-25_langchain-rise-of-context-engineering.md
- quote_for_axis: "Most of the time when an agent is not performing reliably the underlying cause is that the appropriate context, instructions and tools have not been communicated to the model." — under-context forces tool calls (cost), over-context wastes window (cost).

## [21] vLLM blog index (cost/latency entries summarized)
- URL: https://blog.vllm.ai/
- source_type: blog index (vLLM / LMSYS)
- recency: 2026 (continuous weekly cadence)
- license: Apache 2.0 (most entries)
- axis: 09-cost-latency-optimization
- one_line: Aggregated index of vLLM throughput & latency entries — **v0.6.0 2.7× throughput / 5× latency**, **EAGLE-3 up to 2.00× for Kimi-K2.5** on AMD Instinct, **2.2k tok/s/H200 for DeepSeek-WideEP**, **DCP 3× on long-context agentic**, **Mooncake Store** for cross-turn KV reuse, **prefix-cache-aware switch pricing** in Semantic Router.
- raw: ./raw/2026-08-25_vllm-blog-key-entries.md
- quote_for_axis: "How Session-Aware Agentic Routing in vLLM Semantic Router preserves long-horizon agent continuity with session memory, safe model-switch boundaries, prefix-cache-aware switch pricing, and replayable traces." — vLLM explicitly names cache-aware model switching as a cost lever.

---

## Additional items noted but not added as primary entries

The following URLs were attempted but failed or didn't add primary material beyond the 21 entries above; they are listed for completeness.

- `https://openai.com/api/pricing/` — returned 403; used `platform.openai.com/docs/pricing` instead.
- `https://ai.google.dev/gemini-api/docs/pricing` — request timed out; used Vertex AI pricing (`cloud.google.com/vertex-ai/generative-ai/pricing`) which covers the same catalog.
- `https://blog.langchain.com/how-much-does-it-cost-to-build-a-long-running-agent/` — 404 (URL guessed).
- `https://blog.langchain.com/langchain-1dot0/` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/09/05/prefix-cache.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/09/05-perf-update.html` — 404 (URL guessed; title only confirmed via blog index page).
- `https://blog.vllm.ai/2024/10/17-spec-decode.html` — 404 (URL guessed; numeric claim cited from the vLLM blog index page summary).
- `https://blog.vllm.ai/2024/11/04-vllm-serving-throughput.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2025/01/10-vllm-vs-routing.html` and `-1.html` — 404.
- `https://blog.vllm.ai/2025/09/05-anatomy-of-vllm.html` — 404; the anatomy post exists at `/blog/2025-09-05-anatomy-of-vllm` per blog index (slug format without `.html`).
- `https://arxiv.org/abs/2404.19182` — wrong paper returned (Signal Processing); the speculative-decoding companion by Chen et al. is at arXiv 2302.01318 but not fetched in detail.
- `https://docs.vllm.ai/en/latest/features/spec_decode.html` — redirected to `features/speculative_decoding/`; used the redirect target.
- `https://huggingface.co/docs/transformers/tokenizers_summary` — does not exist in v5.15.1 (version mismatch); main version exists but not fetched.