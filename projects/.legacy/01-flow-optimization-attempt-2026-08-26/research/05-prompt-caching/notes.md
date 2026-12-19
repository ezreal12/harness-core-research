# 05 — prompt-caching: notes

## 1. Three core findings

### Finding 1 — Cache keys are content hashes of the rendered prefix, with three orthogonal design axes (where, how, when)

Across all surveyed systems, the cache key is a hash of the rendered prompt prefix (tokens + structural metadata), and the design space breaks into three independent choices:

- **WHERE the cache boundary is placed** (i.e., which blocks are eligible for caching). Choices range from fully implicit (Gemini 2.5 implicit, OpenAI pre-2024 implicit) to fully explicit (up to 4 manual `cache_control` breakpoints on Anthropic, `prompt_cache_breakpoint` on GPT-5.6+ Responses, `cachePoint` on Bedrock). Anthropic now also offers a hybrid "automatic caching" mode that places a breakpoint on the last cacheable block and moves it forward as the conversation grows.
- **HOW the prefix is hashed and matched**. vLLM uses block-level SHA-256 over (parent_hash, block_tokens, extras) where extras include LoRA id, image hash, and `cache_salt`. SGLang stores (token-sequence, KV-tensor) pairs in a radix tree. llama.cpp offers slot-prompt-similarity (0.10 default) and `--cache-reuse` for KV shifting, which is the only system I found that supports non-exact-prefix matching at the engine level. LMCache's CacheBlend extends this further by allowing partial reuse across non-identical prefixes.
- **WHEN the cache is invalidated**. Three independent triggers exist: (a) TTL expiry (5m / 30m / 1h / 24h, depending on vendor and tier), (b) **structural mutation** of the prefix — Anthropic's documentation makes the invalidation matrix explicit (changing `tools` invalidates everything; changing `images` invalidates only messages; etc.), and (c) **machine routing** (OpenAI and Azure surface `prompt_cache_key`; Bedrock/Google do not). vLLM's `cache_salt` adds a fourth axis (per-tenant isolation).

A common mistake that surfaces across multiple docs: placing the cache breakpoint on a block that *changes every request* (e.g., a timestamp or per-request user message). The lookback walks 20 blocks (Anthropic) or checks the last 50 breakpoints (OpenAI), but neither helps if the cache *write* was at a never-stable block. The fix is universal across vendors: put the breakpoint on the last block that stays identical, and put the varying content after it.

### Finding 2 — Prefix boundary design is the lever that determines cache effectiveness; who places it differs by system, and the answer determines counterfactual replay feasibility

The single most important design decision in prompt caching is who chooses the cache boundary. This survey identifies four ownership models:

1. **User-declared, vendor-enforced** (Anthropic explicit, GPT-5.6+ explicit, Bedrock cachePoint). The user places markers in the request, the vendor hashes and matches. This is the most controllable model but also the most error-prone: it makes the cache effectiveness depend on user-side knowledge of internal vendor hashing, and it leaks no provenance to the user beyond `cache_read_input_tokens` and `cache_creation_input_tokens` counts.
2. **Vendor-declared, user-transparent** (Gemini implicit, OpenAI pre-2024 implicit, Mistral `prompt_cache_key`). The user supplies only routing hints (`prompt_cache_key`); the vendor places breakpoints on its own schedule. The user has near-zero visibility into what was cached.
3. **Auto-placed, user-overridable** (Anthropic automatic caching, GPT-5.6+ implicit mode, SGLang's `cache_trie`). The system auto-places breakpoints; the user can override. This is becoming the dominant model in 2026 vendor APIs.
4. **Engine-managed, no user exposure** (vLLM, SGLang, TensorRT-LLM, llama.cpp). The user does not place breakpoints; the engine hashes whatever the user submits and matches against its block store. Breakpoint granularity is set by the engine (e.g., vLLM block size, SGLang page size).

For our project (FlowProbe), the key implication is that the **prefix boundary is observable in the request wire format only for models (1) and (3)**. For models (2) and (4), the cache hit is reported as a token count but the *exact* hashed prefix is not exposed. This means a counterfactual replay (the project goal from axes 01/02) is feasible for the Anthropic and OpenAI explicit cases (the user chose the boundary, the user can reproduce it), and only partially feasible for the others.

### Finding 3 — Benchmarks are dominated by vendor-published numbers; independent measurements of harness-side stabilization are absent

Every quantitative cache-effectiveness claim in the survey is published by the cache vendor (Anthropic, OpenAI) or the engine author (SGLang). The most cited numbers:

- Anthropic (2024 launch blog): 100K-token "chat with a book" prompt — TTFT 11.5s → 2.4s (-79%), cost -90%. 10K-token many-shot — TTFT 1.6s → 1.1s (-31%), cost -86%.
- OpenAI (2024 launch blog, hypothetical): single-turn LLM-as-judge ~70% token cache-hit rate; multi-turn agent >90%.
- SGLang (2024 launch blog): up to 5× throughput over Guidance/vLLM, but on a mix of workloads where cache is one of several optimizations; not isolated to cache effect.

What is **missing**: there is no public benchmark measuring how well a *harness* (Claude Code, Cline, OpenHands, etc.) stabilizes its prefix across consecutive turns of an agentic task. Vendor numbers tell us "if you have a stable prefix, cache works." They do not tell us whether real harnesses produce stable prefixes. This is the empirical gap the project should aim to fill — see "Candidate measurement targets" below.

## 2. Verifiable vs unverified claims

### Verifiable (from primary docs)

- Anthropic: up to 4 cache breakpoints per request, 20-block lookback, 5m/1h TTL, exact-match policy, `cache_creation_input_tokens` / `cache_read_input_tokens` / `input_tokens` accounting. Sources: [1], [2], [3].
- OpenAI: GPT-5.6+ has explicit breakpoints; pre-2024 was implicit-only with 1,024-token minimum and 128-token increments. Sources: [4], [5].
- Gemini: implicit on 2.5, explicit via `caches.create` API, min 1,024 (2.5 Flash) / 4,096 (2.5 Pro). Source: [6] (Wayback 2025-12 snapshot — live URL was unreachable at fetch time, so this is one step removed from the live doc).
- vLLM: hash-based block caching, `cache_salt` for isolation, sha256 default. Sources: [7], [8].
- SGLang: radix tree, LRU eviction, 5× throughput claim. Source: [9].
- TensorRT-LLM: default-on, LRU eviction, `kv_host_cache_bytes` offload. Source: [11].
- Bedrock: 4-checkpoint max, 512–4,096 minimum per model, separate Anthropic/OpenAI paths. Source: [12].
- Azure: `prompt_cache_key` routing, 15 req/min single-key threshold, 24h retention offloads KV to GPU-local storage. Source: [13].
- llama.cpp: `--cache-prompt` default on, `--cache-reuse` KV shifting, `--slot-prompt-similarity 0.10`. Source: [15].

### Unverified or weakly supported (could not be confirmed from primary docs)

- **Mistral prompt caching is implicit-only** (vs explicit). The API spec exposes only `prompt_cache_key`; no explicit-mode docs were located at the time of this survey. Multiple Mistral docs paths returned 404. Recommendation: re-verify in a later pass when Mistral publishes a dedicated caching guide.
- **Mistral 10% cache-read price**. Stated in the API spec text but no separate pricing page snapshot was taken. To be re-verified against Mistral's pricing page.
- **LMSYS Unified Radix Cache (2026-08-11)** blog post. Mentioned in the SGLang index page news feed; the full text was not fetched. This is a 2026 follow-up to the original RadixAttention and likely contains updated numbers for hybrid (linear + full) attention models.
- **LMCache's 3–10× claim on AMD MI300X**. Stated on the LMCache home page (referencing an AMD blog post); the AMD source was not independently fetched. The number is published by LMCache/AMD, not by an independent benchmark.
- **Anthropic's "up to 90% cost reduction" headline number** is published by Anthropic in the launch blog. It is reproducible in their internal benchmarks but is not independently corroborated.
- **"SGLang powers 400k+ GPUs"** claim from the SGLang index page is a marketing figure from LMSYS, not independently audited.

### Known unknowns

- Whether vLLM's `--cache-reuse` KV shifting is byte-identical to SGLang's prefix matching. They have very different mental models (vLLM: per-block hash lookup; SGLang: radix tree traversal) but the end-user behavior may overlap.
- Whether Gemini's implicit caching is the same cache as the explicit cache or a separate, lower-priority cache. The docs are ambiguous.
- The exact hash algorithm Mistral uses for the `prompt_cache_key` routing decision — the docs only describe the routing behavior, not the hashing.
- Whether `cache_salt` in vLLM is used in production by any major framework (LangChain, LlamaIndex, vLLM's own OpenAI server). The docs describe it but adoption is unclear.

## 3. Candidate measurement targets for our project

These are concrete metrics FlowProbe could expose for axis 05, with the cross-axis connection noted.

### Target 1 — Per-turn prefix stability score
- **What**: For each agentic turn in a recorded trace (axis 03), compute the byte-level longest-common-prefix between the current request's rendered prompt and the previous turn's rendered prompt. Report a stability score from 0 to 1.
- **Why**: This is the upstream determinant of cache effectiveness. A harness that reorders tool definitions, re-renders tool JSON keys in non-deterministic order, or injects timestamps into the system prompt will have a low stability score and therefore low cache hit rates.
- **How**: Re-render the request using the same code path the harness uses (per axis 01's harness-implementation notes) and diff at byte level. The Anthropic cache-diagnostics "first point of divergence" concept maps directly here.
- **Connection to axes**: axis 01 (what does the harness actually render?), axis 02 (which parts of context are stable vs dynamic?), axis 06 (do tool spec changes cause prefix churn?).

### Target 2 — Cache-key side-channel audit
- **What**: For each request sent to a vendor that uses `prompt_cache_key` (OpenAI, Azure, Mistral), record the value of the key. Across the trace, classify whether the key is (a) stable across all turns of a session, (b) rotates per turn, (c) rotates per subagent, (d) is per-user/per-tenant. The Anthropic cache-diagnostics `cache_miss_reason` field is a vendor-side analog of this measurement.
- **Why**: A key that rotates per turn defeats the purpose of the key. A key that is per-user means cache effectiveness is bounded by per-user request volume (~15 req/min for OpenAI; lower for others).
- **How**: Span attribute on the LLM call (per axis 03 observability). Compare to the `prompt_cache_key` documentation for the vendor.
- **Connection to axes**: axis 03 (capture), axis 09 (cost).

### Target 3 — Cache hit-rate stratified by prefix stability
- **What**: For each trace, plot the cache hit rate reported in the response (`cached_tokens / total_input_tokens` for OpenAI/Azure/Mistral; `cache_read_input_tokens / total_input_tokens` for Anthropic/Bedrock) against the per-turn prefix stability score.
- **Why**: Establishes the empirical relationship "how much prefix stability → how much cache hit rate" for real harnesses. Vendor docs only show the upper bound (perfectly stable prefix → 90%+ hit rate).
- **How**: Cross-reference target 1 with the response's `usage` fields.
- **Connection to axes**: axis 09 (cost), axis 10 (eval — could be a benchmark category).

### Target 4 — Breakpoint placement audit
- **What**: For Anthropic/Bedrock/OpenAI GPT-5.6+ traces, record where `cache_control` / `cachePoint` / `prompt_cache_breakpoint` markers are placed in the request structure. Classify each as: after system / after tools / after N-th message / etc.
- **Why**: The single most important design choice in prefix caching. A harness that places the breakpoint on a varying block (e.g., after the last user message that contains a timestamp) gets 0 cache benefit.
- **How**: Static analysis of the request payload (axis 03 spans expose the payload).
- **Connection to axes**: axis 01 (harness code), axis 02 (what should be stable?).

### Target 5 — Counterfactual replay: what if the prefix were stable?
- **What**: Given a recorded trace with low prefix stability, replay the trace with a *re-stabilized* prompt (e.g., moving a per-request timestamp from system to last user message) and measure the hypothetical cache hit rate. Compare to the actual hit rate.
- **Why**: This is the project-level differentiator (per the README's "counterfactual replay" goal). The existing infrastructure (LMCache, vLLM) lets us replay a trace against a real engine, so the counterfactual is a real cost number, not a simulation.
- **How**: vLLM with APC enabled + a harness that re-renders the prompt with the stabilization fix. Record the cache hit rate and the wall-clock TTFT.
- **Connection to axes**: axis 01 (how to re-render), axis 02 (which content can be moved where), axis 04 (compaction as an alternative to re-rendering).

## 4. Cross-axis links

### To axis 01 (harness-implementations)

- Every harness that prepends tool definitions to the system message is doing exactly the right thing for prefix caching (Anthropic docs: `tools` should come first; OpenAI docs: keep tool list stable). Claude Code, Cline, and OpenHands are visible candidates; their stability score (target 1) is a direct metric of how well they follow this.
- Sub-agent composition: when a sub-agent result is re-injected into the parent context, the cache prefix is broken at the injection point. This is a recurring harness pattern that can be measured.
- Multi-agent harnesses (MetaGPT, ChatDev) with role-specific system prompts may have either *better* cache locality (if all roles share a system prefix) or *worse* (if they don't).

### To axis 02 (context-engineering)

- "Lost in the middle" / "context rot" literature argues for *less* context. The prefix-caching literature argues for *more* stable context. These are in tension: a compaction (axis 04) that summarizes old turns may produce a more stable prefix (because summaries are deterministic) but loses the verbatim content. FlowProbe should be able to compare the two regimes.
- "Contextual retrieval" (Anthropic, 2024) and "many-shot prompting" (Anthropic launch blog) both rely on a long, stable prefix. The cache effectiveness of these patterns is an open empirical question.

### To axis 04 (compaction)

- Compaction invalidates the cache prefix: the new, compacted prompt is different from the old one. OpenAI's docs explicitly call this out as a gotcha. FlowProbe should be able to quantify the cost of compaction as "lost cache hits in the next N turns."
- MemGPT / Letta's "virtual context" idea can be reinterpreted as a *prefix* of the original messages that is still cacheable, while the *full* messages are not. This is a useful design space for FlowProbe to characterize.

### To axis 03 (observability)

- OpenTelemetry GenAI semantic conventions have a place for `cache_creation_input_tokens` and `cache_read_input_tokens` attributes. FlowProbe should standardize on this and not invent its own field names.

### To axis 09 (cost-latency-optimization)

- The vendor-published "90% cost reduction" headline is the upper bound. Real harness measurements (target 3) will likely show 10–40% for typical agentic workloads. The gap is the optimization opportunity.

### To axis 10 (evaluation-benchmarks)

- A potential benchmark category: "prefix stability score" as a metric for a harness. SWE-bench, AgentBench, and the long-context benchmarks (RULER, NIAH) don't measure this. A benchmark that scores a harness on how stable its prefix is across turns would be novel and directly relevant to this project.

## 5. Notes on sources we could not fetch

For the record, these URLs were attempted and failed. The information in this notes file does not depend on them, but a follow-up pass could fill in these gaps:

- `https://ai.google.dev/gemini-api/docs/caching` (live URL was unreachable from our environment; used Wayback 2025-12-25 snapshot instead)
- `https://docs.mistral.ai/capabilities/inference/prompt_caching/` (404)
- `https://docs.mistral.ai/guides/prompting-capabilities/` (404)
- `https://help.mistral.ai/en/articles/10106654-prompt-caching` (404)
- `https://docs.nvidia.com/tensorrt-llm/latest/advanced/kv-cache-reuse.html` (live URL 404; used `nvidia.github.io` mirror)
- `https://blog.vllm.ai/2024/09/05/prefix-cache.html` (404 — URL guessed)
- `https://help.openai.com/en/articles/10288069-prompt-caching` (404 — URL guessed)
- `https://www.databricks.com/blog/prompt-caching-llm-inference` (404 — URL guessed)
- `https://github.com/ggml-org/llama.cpp/blob/master/docs/infos.md` (404)
- `https://github.com/sgl-project/sglang/blob/main/docs/advanced_features/separate_reasoning.ipynb` (404)
- `https://github.com/sgl-project/sglang/blob/main/docs/kv_cache/cache.md` (404)

## 6. Open questions for the project

1. **Is there a "prefix-cache-aware" subset of the OpenAI Responses API that FlowProbe should target?** GPT-5.6+ added explicit breakpoints, but the original 2024 implicit design is still in production at lower tiers. Which model tier FlowProbe targets determines what is observable.
2. **Can vLLM's `cache_salt` be set from the OpenAI-compatible server, or only from the Python API?** This affects whether FlowProbe can simulate harness behavior end-to-end.
3. **What is the right unit of measurement for "prefix stability"** — bytes, tokens, or content blocks (Anthropic's 20-block lookback is in content blocks)? The choice affects which vendor's caching is best characterized.
4. **Is there a public harness that demonstrably does prefix caching well?** Anthropic Claude Code is the obvious candidate but is closed-source. The most realistic test target is probably Cline or Aider, both of which are open-source and use OpenAI/Anthropic APIs.
