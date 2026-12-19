# 09 — cost-latency-optimization: notes

This axis surveys how token cost, latency, cache effects, and inference optimizations are measured in 2024–2026 across the four major vendor APIs and the open-source inference stack. The goal is to extract a small set of measurement targets and decision rules that the FlowProbe project can act on.

## 1. Three core findings

### Finding 1 — Token cost is now standardized enough to attribute per-message, but the unit of attribution is contested (input vs cached input vs cache write vs batch vs output)

Across the four vendors surveyed, the per-token price column structure is now consistent enough that a project can compute cost from a recorded `usage` block:

- **OpenAI** (sources [1], [5]) breaks down `prompt_tokens` into Standard / Batch / Flex / Fast tiers and additionally exposes `cached_input_tokens` and (for newer models like gpt-5.6) `cache_write_tokens`. Cache read is **10% of input**, cache write is **1.25× input** for gpt-5.6 lines. Batch is **50% of standard** for input + output; cached input also halves. Web-search calls are billed per-call **plus** content tokens at model rates (a frequently forgotten line item for agent harnesses that browse).
- **Anthropic** (sources [2], [6], [7]) uses `cache_creation_input_tokens`, `cache_read_input_tokens`, `input_tokens`, `output_tokens`. Cache read is **10% of base input**; cache write is **+25% over base input** (the launch blog's "25% more than base" number) — the same approximate multiplier OpenAI uses for cache write. Batch is **50%**; importantly, **batch + cache stacking is supported and 30–98% cache hit rates are reported in production** ([6]). The cache write cost is the most commonly missed line: every tool-spec change or growing system prompt pays it once.
- **Google Gemini** (source [4]) has a separate tier for ≤200K and >200K input contexts, plus a separate **non-global / regional** tier at +10%, plus a `cached_input_tokens` field at **10% of input** for most models. The single non-obvious rule is "you're charged only for requests that return a 200 response code" — failed requests are free — and "Starting with Gemini 3.5, function declarations are included in the input token count." The latter means tool-heavy Gemini agents pay a hidden tax proportional to the number of distinct tools registered per turn.
- **Mistral** (source [3]) shows a `-90% on input token` cached-input modifier but **does not surface a separate cache-write line item on the public pricing page** — likely priced into the input rate or per-call, which makes cache-write attribution impossible without inspecting the API response (contrast with OpenAI / Anthropic where `cache_creation_input_tokens` is explicit).

Implication for FlowProbe: for a per-message cost attribution span (axis 03 observability), the canonical unit on each vendor is `usage.prompt_tokens`, `usage.cached_tokens` (or equivalent), `usage.completion_tokens`, and (when applicable) `usage.cache_creation_input_tokens`. **The "contested" piece is the unit of attribution** — should a cost metric in FlowProbe report per-message cost, per-turn cost, per-task cost, or per-tool-call cost? Each has different actionability for a harness author.

### Finding 2 — Cache effectiveness is dominated by prefix stability, but vendor numbers don't tell you how well any *harness* produces stable prefixes

The headline vendor cost claims are all "if your prefix is stable, you save a lot" (sources [3] axis 05, [9], [21]):

- **Anthropic (launch blog, cross-axis 05)**: 100K-token cached prompt cuts TTFT 11.5s → 2.4s (-79%) and cost -90%. Many-shot 10K-token: TTFT 1.6s → 1.1s (-31%), cost -86%.
- **SGLang (RadixAttention, [9])**: up to 5× throughput over Guidance/vLLM on common workloads.
- **Anthropic batch + cache ([6])**: cache hit rates 30–98% reported in production batch traffic.
- **vLLM Semantic Router ([21])**: explicit "prefix-cache-aware switch pricing" — model switches mid-session that break the prefix cache are MORE expensive than switches that preserve it.

What the published numbers don't tell us — and what no surveyed source measures directly — is **how well any specific agent harness (Claude Code, Cline, OpenHands, Aider, Roo Code, etc.) stabilizes its prefix across consecutive turns**. The cache benefit is an upper bound given a perfectly stable prefix; in practice, harness choices about (a) tool-spec ordering, (b) timestamp injection into system prompt, (c) JSON key ordering in serialized tool defs, (d) compaction timing, (e) subagent result re-injection all create prefix churn that reduces hit rate. **This is the empirical gap that the project can fill.** See "Candidate measurement targets" below — Target 1 (per-turn prefix stability score) and Target 3 (cache hit-rate stratified by prefix stability) directly attack this.

A further subtlety from [6]: in batch mode, cache hit rates are lower than in real-time (30–98% vs the implied >90% for interactive traffic) because requests in a batch arrive asynchronously and may not find their prefix entry still warm. So **batch is not just "50% off" — it's "50% off but with possibly lower cache effectiveness."**

### Finding 3 — Speculative decoding is now lossless and 1.4–6.5× faster; batching is 50% off; streaming is latency-only — and these three levers compose with the cache lever in non-obvious ways

The three orthogonal inference optimizations surveyed have very different cost/latency profiles:

- **Speculative decoding** (sources [10], [11], [12], [13], [21]): **lossless** (theoretically and algorithmically validated) — output distribution unchanged. **Latency reduced 1.4–6.5×** (EAGLE-3 best at 6.5× in paper, 1.4× over EAGLE-2; SGLang MT-bench benchmark 2.4×; vLLM + EAGLE-3 on Kimi-K2.5 2.0×). **Cost effect is nil or marginal**: same number of target-model tokens are generated (verified tokens). Draft-model compute is cheap (small draft model or n-gram lookup). Wall-clock reduction is the primary gain. The newer EAGLE-3 / DFlash / P-EAGLE methods integrate into vLLM V1, SGLang, and the Speculators library.
- **Batch API** (sources [5], [6]): **50% cost discount** on input + output; **separate rate-limit pool** (does not consume standard rate limits); 24-hour SLA. Cost reduction is real but trades off latency (hours, not seconds). **Cache + batch stacking is documented and beneficial** with the 1-hour cache TTL.
- **Streaming** (sources [7], [8]): **latency only** — same total cost (tokens × per-token price); only time-to-first-token improves. The hidden cost is **moderation difficulty**: OpenAI's docs explicitly warn that moderation scores arrive only on completion, not in partial deltas. For agentic harnesses that combine streaming with safety filters, the moderation delay can offset the TTFT gain.

These compose non-trivially. For an agentic harness:

- **Streaming + cache hit**: TTFT drops further because cache lookup is much faster than prefill. Best case for user-perceived latency.
- **Batch + speculative decoding**: NOT directly composable in current vendor APIs (speculative decoding is an engine feature; vendor APIs don't expose it).
- **Cache + speculative decoding**: yes, SGLang and vLLM both support APC and speculative decoding in the same engine. Cache eliminates redundant prefill; speculative decoding reduces decode latency. The two multiply at the latency level.
- **Streaming + speculative decoding**: trivially compatible on the engine side (tokens stream as they verify); the user sees the same TTFT advantage.

The **practical ordering for a harness optimizing for cost vs. latency** is: enable prompt caching → enable speculative decoding on self-hosted engines → batch non-interactive workloads → stream only interactive ones. This is implicit in the docs but not stated as a rule anywhere surveyed.

Additional latency levers worth recording:

- **Parallel tool calls** ([16], [18]): Anthropic and Sonnet 4.5 customer reports cite "multiple bash commands at once" and 3–5 parallel subagents as the primary wall-clock savers. ReAct-style sequential tool loops are now the anti-pattern.
- **Session-aware routing** ([21]): vLLM Semantic Router can route within a session without breaking the prefix cache. Cross-session routing can break it (and incur a re-prefill cost).
- **Compute-optimal test-time compute** ([19]): Snell et al. show that per-prompt compute-optimal allocation beats best-of-N by 4×; for difficult prompts, test-time compute can substitute for model scale.

## 2. Verifiable vs unverified claims

### Verifiable (from primary vendor / engine docs in this survey)

- **OpenAI cached input is 10% of base input**; **cache write is 1.25× base input** for gpt-5.6 line ([1]).
- **OpenAI Batch = 50% discount** on input+output; cached input is also halved in batch ([5]).
- **Anthropic cache read is 10% of base input**; **cache write is +25%** ([2] cross-axis 05 [3]).
- **Anthropic Batch = 50% discount**; **batches typically take <1 hour**; **cache + batch stacking is supported**; **1-hour cache TTL recommended for batch workloads** ([6]).
- **Gemini cached input is 10% of input** for most models ([4]).
- **Gemini failed requests (non-200) are not billed** ([4]).
- **Gemini function declarations count as input tokens starting from Gemini 3.5** ([4]).
- **Mistral cached input is -90% on input**; no surface for cache-write cost on the public pricing page ([3]).
- **Mistral Pro plan ($14.99/mo) includes $30/mo API credits** ([3]).
- **Speculative decoding is theoretically lossless** (Leviathan 2022, CC BY 4.0, ICML 2023 Oral); **vLLM algorithmically validates losslessness** via rejection-sampler convergence + greedy-equality tests ([12], [11]).
- **Speculative decoding was originally constrained to same-vocab draft and target**; **vLLM 2026 supports cross-vocab via Token-Level Intersection** ([11]).
- **EAGLE-3 achieves up to 6.5× speedup, 1.4× over EAGLE-2, 1.38× throughput gain in SGLang at batch size 64** ([13]).
- **SGLang MT-bench on Llama-3.1-8B / 1× H100**: 158.34 → 244.10 → 373.25 tok/s (no spec / EAGLE-2 / EAGLE-3) ([10]).
- **Anthropic multi-agent research uses 4× chat tokens; multi-agent uses 15× chat tokens; token usage alone explains 80% of BrowseComp variance** ([16]).
- **Anthropic multi-agent parallel tool calling + parallel subagents cuts research time up to 90%** ([16]).
- **Snell et al. 2024: compute-optimal test-time compute is >4× more efficient than best-of-N** ([19]).
- **OpenAI moderation scores arrive only on completion, not in partial deltas** ([8]).
- **Anthropic streaming `usage` token counts are cumulative in `message_delta`**; clients must accumulate ([7]).

### Unverified or weakly supported (could not be confirmed from primary docs)

- **The exact OpenAI cache write multiplier before gpt-5.6 line** — earlier models like gpt-4.1 / gpt-4o show "—" in the cache write column ([1]). Whether they charge cache writes at all is not surfaced. To be verified against the prompt-caching docs.
- **The exact Mistral cache-write fee** — not surfaced in the public pricing UI ([3]). May exist in the API response or in older docs that have since been removed. Recommendation: re-verify in a follow-up pass.
- **Anthropic's "30–98% cache hit rate in batch"** — published by Anthropic ([6]) without a reproducible methodology. The range is wide; the upper bound is plausible but the lower bound should be expected for cold prefixes.
- **Anthropic's "90% cost reduction" launch headline** — published by Anthropic ([cross-axis 05]). Reproducible in their internal benchmarks but not independently corroborated for real harness workloads.
- **SGLang RadixAttention "5× throughput over vLLM"** ([9]) — measured on SGLang's own benchmark suite against vLLM v0.2.5 (2024-01). As of 2026, vLLM is at v1.x and has substantially closed the gap (e.g., the vLLM v0.6.0 "2.7× throughput" update from later 2024 alone). The 5× figure should be re-measured against current vLLM V1.
- **The vLLM blog claim of "EAGLE-3 up to 2.00× for Kimi-K2.5 on AMD Instinct"** ([21]) — published by vLLM / AMD in a joint blog. The number is plausible but not independently audited.
- **Anthropic's claim that "agents use ~4× more tokens than chat interactions"** ([16]) — published by Anthropic without methodology detail. The number is order-of-magnitude plausible but the exact ratio depends heavily on task type and harness.
- **Cognition's "fine-tuning a smaller compression model"** ([17]) — stated as something Cognition has done internally; no public artifact.

### Known unknowns

- How does OpenAI's `cache_creation_input_tokens` accounting interact with `prompt_cache_key` routing? If two requests share a prefix but have different `prompt_cache_key` values, the write fee is paid twice — but this is not documented explicitly.
- Whether Mistral's cache-write fee is 0, hidden in the input rate, or charged as a separate usage field — unclear from public docs.
- Whether Gemini's "implicit" caching (automatic) and "explicit" caching (`caches.create`) share the same hash space or use separate caches.
- Whether Anthropic's 1-hour cache TTL is available on all model tiers (Sonnet 5, Opus 5) or only on older ones.
- The exact vendor-published cache hit rate for *real agent harnesses* (Claude Code, Cline, etc.) — none found in this survey.

## 3. Candidate measurement targets for our project

The following are concrete metrics FlowProbe could expose for axis 09, with cross-axis connections noted. They are listed in priority order — Targets 1–3 are essential; 4–6 are secondary.

### Target 1 — Per-message cost attribution (essential)
- **What**: For each LLM call recorded in a trace (axis 03), compute cost = `usage.input_tokens × input_rate + usage.cached_tokens × cached_rate + usage.cache_creation_input_tokens × cache_write_rate + usage.output_tokens × output_rate` using the vendor's current pricing table.
- **Why**: Without per-message cost, a harness cannot decide which messages are most expensive or which compaction strategy is paying off. The cost is the optimization target.
- **How**: Embed the per-vendor pricing table (sources [1]–[4]) into FlowProbe; match on the `usage` field names exposed by each vendor's response.
- **Connection to axes**: axis 03 (capture `usage` per call), axis 01 (which messages does the harness send?), axis 04 (compaction cost vs savings), axis 06 (subagent cost attribution).

### Target 2 — Per-task cost aggregation with subagent break-down (essential)
- **What**: For each completed task in a trace, aggregate total cost = Σ per-message cost (Target 1). Break down by: lead-agent cost vs subagent cost vs tool-result cost vs cache-write cost vs output cost.
- **Why**: Anthropic's "multi-agent uses 15× chat tokens" ([16]) and Cognition's critique ([17]) show that the *cost structure* of multi-agent vs single-threaded is the right metric for the architecture decision. Per-task cost is the unit a harness author can act on.
- **How**: Span attribute on the agent tree (per axis 03). Tag each subagent's calls with a subagent-id; aggregate.
- **Connection to axes**: axis 06 (subagent loops), axis 09 (cost), axis 10 (per-task benchmarks).

### Target 3 — Per-turn prefix stability score (essential; cross-axis to 05)
- **What**: For each agentic turn in a recorded trace, compute the byte-level longest-common-prefix between the current request's rendered prompt and the previous turn's rendered prompt. Report a stability score 0–1.
- **Why**: Cache effectiveness is bounded by prefix stability. A harness that reorders tool definitions, re-renders tool JSON keys in non-deterministic order, or injects timestamps into the system prompt will have low stability and therefore low cache hit rate.
- **How**: Re-render the request using the same code path the harness uses (per axis 01) and diff at byte level. The Anthropic cache-diagnostics "first point of divergence" concept maps directly.
- **Connection to axes**: axis 01 (what does the harness actually render?), axis 02 (which parts of context are stable vs dynamic?), axis 05 (cache effectiveness upstream determinant), axis 06 (do tool-spec changes cause prefix churn?).

### Target 4 — Cache hit-rate stratified by prefix stability (essential; cross-axis to 05)
- **What**: For each trace, plot the cache hit rate reported in the response (`cached_tokens / total_input_tokens` for OpenAI / Mistral; `cache_read_input_tokens / total_input_tokens` for Anthropic) against the per-turn prefix stability score (Target 3).
- **Why**: Establishes the empirical relationship "how much prefix stability → how much cache hit rate" for real harnesses. Vendor docs only show the upper bound (perfectly stable prefix → 90%+ hit rate).
- **How**: Cross-reference Target 3 with the response's `usage` fields.
- **Connection to axes**: axis 05 (cache), axis 09 (cost), axis 10 (eval category candidate).

### Target 5 — Time-to-first-token (TTFT) per request and per engine (latency)
- **What**: For each LLM call, record wall-clock time from request start to first response token (or `message_start` SSE event for Anthropic / `response.created` for OpenAI). Separate from total request latency.
- **Why**: Streaming's primary benefit is TTFT. Batch's primary cost is high TTFT (hours). Speculative decoding's primary benefit is inter-token latency (ITL). These three optimization targets must be measured separately to be optimized.
- **How**: Span attribute on the LLM call; for streamed responses, measure first-event time.
- **Connection to axes**: axis 03 (capture), axis 09 (latency), axis 11 (MCP/skill streaming effects).

### Target 6 — Cost-adjusted quality = accuracy / $ (cross-axis to 10)
- **What**: For a benchmark task with known ground truth, report `accuracy_per_dollar = success_rate / mean_cost_per_attempt`.
- **Why**: Anthropic's multi-agent Research system achieved +90.2% accuracy at +15× cost ([16]) — i.e., cost-adjusted accuracy improvement of (1.902 − 1) / 15 ≈ +6% per dollar. Snell et al. ([19]) show compute-optimal allocation can beat best-of-N by 4× on FLOPs; the API-cost analog (which differs due to batching) is unknown. This metric is the *real* economic question.
- **How**: Aggregate Targets 1–2 across benchmark runs.
- **Connection to axes**: axis 10 (evaluation), axis 02 (context engineering), axis 04 (compaction economics).

### Target 7 (optional) — Streaming vs non-streaming latency comparison
- **What**: For the same prompt, record TTFT and total latency under streaming and non-streaming modes.
- **Why**: Establishes the actual streaming benefit for the harness's workload, rather than assuming the vendor's TTFT claim.
- **How**: Run each prompt twice (stream / no-stream); compare.
- **Connection to axes**: axis 09 (latency), axis 11 (MCP/skill call latency).

## 4. Cross-axis links

### To axis 05 (prompt-caching)

This is the strongest cross-axis tie. Every Target in this axis (especially 1, 3, 4) depends on axis 05's classification of cache ownership models (user-declared / vendor-declared / auto-placed / engine-managed). The cache write multiplier (1.25× input for OpenAI / Anthropic) is a non-trivial cost that is invisible unless Target 1 attributes it per-message. Anthropic's batch + cache stacking claim ([6]) is directly testable with Target 4.

### To axis 06 (tool-and-subagent-loops)

Cost attribution for subagent calls is impossible without knowing which subagent each LLM call belongs to (axis 06's subagent tree). Anthropic's "multi-agent uses 15× chat tokens" ([16]) and Cognition's "compression sub-agent" pattern ([17]) are the two competing architectures that Target 2 would distinguish. Parallel tool calling ([18]) is the single biggest wall-clock latency optimization for agents and should be measured separately.

### To axis 10 (evaluation-benchmarks)

A potential benchmark category for axis 10: "prefix stability score" (Target 3) as a metric for a harness. SWE-bench, AgentBench, and the long-context benchmarks (RULER, NIAH) don't measure this. A benchmark that scores a harness on how stable its prefix is across turns, or on cost-adjusted accuracy (Target 6), would be novel and directly relevant.

### To axis 02 (context-engineering)

LangChain's claim ([20]) that "most agent failures are communication failures" maps to: under-context → wasted tool-call tokens; over-context → wasted context window → forced compaction → wasted compaction tokens. Cost attribution (Target 1) is the natural way to verify this claim.

### To axis 04 (compaction)

Compaction invalidates the cache prefix. The cost is "lost cache hits in the next N turns." FlowProbe should be able to compute this delta as a counterfactual: what would the cache hit rate have been without compaction? OpenAI's compaction guide (cross-axis 04) and Anthropic's `cache_creation_input_tokens` make this measurable. The compaction's own cost (input + output tokens for the summarization model) is part of Target 1.

### To axis 03 (observability)

Every Target here depends on axis 03 capturing (a) per-call `usage` blocks with all fields, (b) wall-clock TTFT/total latency, (c) the rendered request body (for prefix-stability diff), (d) the subagent tree (for cost attribution), and (e) task boundaries (for per-task aggregation). OpenTelemetry GenAI semantic conventions have specific fields for `cache_creation_input_tokens` and `cache_read_input_tokens`; FlowProbe should standardize on them.

### To axis 01 (harness-implementations)

The biggest open empirical question for the project is: do the major agent harnesses (Claude Code, Cline, OpenHands, Aider, Roo Code, Goose, etc.) actually produce stable prefixes across turns? Axis 01's research tells us *what they render*; Target 3 measures *how stable that rendering is*. The combination produces a "cache-effectiveness score" per harness, which is the headline metric the project could publish.

## 5. Notes on sources we could not fetch

For the record, these URLs were attempted and failed. The information in this notes file does not depend on them, but a follow-up pass could fill these gaps.

- `https://openai.com/api/pricing/` — 403; used `platform.openai.com/docs/pricing` instead.
- `https://ai.google.dev/gemini-api/docs/pricing` — timed out; used Vertex AI pricing.
- `https://blog.langchain.com/how-much-does-it-cost-to-build-a-long-running-agent/` — 404 (URL guessed).
- `https://blog.langchain.com/langchain-1dot0/` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/09/05/prefix-cache.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/09/05-perf-update.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/10/17-spec-decode.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/10/23-vllm-serving-amd.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2024/11/04-vllm-serving-throughput.html` — 404 (URL guessed).
- `https://blog.vllm.ai/2025/01/10-vllm-vs-routing.html` — 404.
- `https://blog.vllm.ai/2025/01/10-vllm-vs-routing-1.html` — 404.
- `https://blog.vllm.ai/2025/09/05-anatomy-of-vllm.html` — 404; correct slug appears to be `/blog/2025-09-05-anatomy-of-vllm`.
- `https://arxiv.org/abs/2404.19182` — returned an unrelated paper; the speculative-decoding companion by Chen et al. is at arXiv 2302.01318 but not fetched in detail.
- `https://huggingface.co/docs/transformers/tokenizers_summary` — version-mismatch 404; the doc lives in `main` not `v5.15.1`.
- `https://docs.vllm.ai/en/latest/features/spec_decode.html` — redirects to `features/speculative_decoding/`; used the redirect target.

## 6. Open questions for the project

1. **Should per-task cost include "wasted" tokens** (i.e., tokens paid for but not contributing to the final answer)? Anthropic's "subagent compression" ([16]) and Cognition's "compression model" ([17]) both explicitly trade compute for compactness. The "wasted" metric is hard to define but would surface the true cost of multi-agent architectures.
2. **What is the right unit for cost comparison** — per-message, per-task, per-tool-call, per-token-output-quality? Each is defensible. The benchmark / dashboard decision matters.
3. **How does the cost picture change when we self-host** with vLLM + speculative decoding? The vendor-API cost is dominated by per-token fees; the self-hosted cost is dominated by GPU-hours and draft-model overhead. FlowProbe might need two parallel cost models.
4. **Is there a public benchmark of "cache-aware harness" score** (i.e., how stable is the prefix across turns for harness X)? No surveyed source provides this; could be a research contribution.
5. **Can FlowProbe realistically measure TTFT under streaming** without instrumentation at the HTTP layer? The vendor SDKs hide the SSE timing inside the response object. May need a custom HTTP client wrapper.
6. **What is the cost-adjusted quality baseline** for SWE-bench / AgentBench / MT-Bench for current frontier models? Snell et al. ([19]) is the closest, but FLOPs ≠ API dollars. A re-analysis with current API prices would be a useful artifact.