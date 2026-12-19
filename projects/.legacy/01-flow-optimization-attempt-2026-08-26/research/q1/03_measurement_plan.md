# 03 — Q1 Measurement Plan

> PoC scope: prove that 4 context-composition variants produce **measurable differences** that are **counterfactually replayable**, without burning real LLM API budget.

---

## 1. Metric Catalog

All metrics below are defined *per trace* (a trace = one task instance × one variant). Where a metric is per-turn or per-event, the aggregation function is noted in `how_to_compute`.

| metric_name | definition | unit | how_to_compute | tool / library (URL) | proxy_if_no_real_LLM |
|---|---|---|---|---|---|
| `input_tokens` | sum of tokens charged as `input` to the model | tokens / turn | `tiktoken.count(encoding_for(model), rendered_messages_text)` summed over system + user + tool_spec + tool_result + memory_read blocks | tiktoken — https://github.com/openai/tiktoken | yes |
| `output_tokens` | tokens the model emits | tokens / turn | `tiktoken.count(encoding, assistant_text)` | tiktoken — https://github.com/openai/tiktoken | yes |
| `cache_creation_tokens` | tokens written into the cache this turn (vendor `cache_creation_input_tokens`) | tokens / turn | `mock_provider.report_cache_write()` for proxy; on real vendor, read `usage.cache_creation_input_tokens` | OpenTelemetry GenAI semconv — https://opentelemetry.io/docs/specs/semconv/gen-ai/ | yes (mock reports based on prefix-hash miss) |
| `cache_read_tokens` | tokens served from cache this turn (`cache_read_input_tokens`) | tokens / turn | mock: prefix-hash lookup; real: `usage.cache_read_input_tokens` | OTel GenAI — https://opentelemetry.io/docs/specs/semconv/gen-ai/ | yes |
| `cache_hit_rate` | `cache_read_tokens / (cache_read + cache_creation + uncached_input)` per turn; aggregated = weighted mean | ratio (0–1) | derived from above | derived | yes |
| `stable_prefix_length` | chars in the longest byte-stable prefix across turns | chars / turn | render full request body; diff vs previous turn; measure LCP at byte level | standard `difflib.SequenceMatcher` (Python stdlib) — https://docs.python.org/3/library/difflib.html | yes |
| `stable_prefix_hash` | sha256 of the stable prefix string | hex string / turn | `hashlib.sha256(stable_prefix.encode("utf-8")).hexdigest()` | hashlib — https://docs.python.org/3/library/hashlib.html | yes |
| `cache_breakpoint_positions` | list of token offsets at which the harness places cache boundaries (empty list if no breakpoints) | list[int] / turn | static parse of request body for `cache_control` / `prompt_cache_breakpoint` / `cachePoint` markers; offset = cumulative token count up to that block | custom parser (~50 LOC); reference: Anthropic docs https://platform.claude.com/docs/en/build-with-claude/prompt-caching | yes |
| `answer_quality` | task-specific quality of final answer | unitless 0–1 | NIAH-style: exact-string-match / F1 against planted fact. SWE-bench-style: pass-rate of hidden tests. Otherwise: LLM-as-judge with bias disclosure | NIAH v2 schema — https://github.com/gkamradt/needle-in-a-haystack; AlpacaEval 2.0 LC — https://github.com/tatsu-lab/alpaca_eval | yes (for NIAH-style tasks with known ground truth); partial for free-form tasks |
| `context_utilization` | see Section 4 | unitless 0–1 | derived from trace events | custom (Section 4) | yes |
| `wall_clock_latency` | end-to-end time per LLM call | ms | `time.perf_counter()` deltas around the mock provider call | Python stdlib `time` — https://docs.python.org/3/library/time.html | yes |
| `time_to_first_token` | time from request send to first response chunk | ms | mock provider emits a synthetic "first token" event after a configurable delay | Python stdlib `time` | yes |
| `tokens_per_second` | decode throughput | tokens/s | `output_tokens / (wall_clock_latency - ttft_ms) * 1000` | derived | yes |
| `compaction_event_count` | # of times the harness invoked a summarization / truncation-and-summarize transform | count / trace | counter incremented in harness code at the compaction hook | custom counter | yes |
| `memory_read_event_count` | # of memory-tool reads issued to the long-term store | count / trace | counter incremented on each `memory_read` tool call | custom counter | yes |
| `tool_call_count` | # of tool invocations across all turns | count / trace | span attribute on the tool dispatcher | OTel GenAI semconv `gen_ai.tool.*` — https://opentelemetry.io/docs/specs/semconv/gen-ai/ | yes |
| `sub_agent_invocation_count` | # of sub-agent calls the parent harness made | count / trace | span attribute on the sub-agent dispatcher | custom; reference AutoGen `AgentTool` — https://github.com/microsoft/autogen | yes |
| `tool_result_truncation_rate` | fraction of tool-result tokens dropped by the harness's truncation policy | ratio (0–1) | `(tokens_in_full_result - tokens_in_kept_result) / tokens_in_full_result`, summed over all tool calls | derived | yes |

---

## 2. Proxy Mode (No Real LLM)

Q1 PoC will NOT call real vendor APIs. Rationale: (a) cost — Anthropic Sonnet 5 at $3/MTok input × multi-turn sweeps = unaffordable in PoC; (b) reproducibility — vendor APIs are non-deterministic even at temperature=0 (per Aider's discipline test, cross-axis 10), so the 6-evaluation-criterion "reproducibility" is harder to satisfy when results vary per call. The proxy stack below is what stands in:

| concern | proxy | rationale |
|---|---|---|
| token counting | `tiktoken` with `cl100k_base` (or `o200k_base` for newer models) — https://github.com/openai/tiktoken | identical hashing to OpenAI runtime; close-enough for Anthropic in PoC |
| cache hit detection | `stable_prefix_hash` equality across turns — if previous-turn and current-turn hashes match up to `min(len)`, count matched tokens as `cache_read_tokens`; else count as `cache_creation_tokens` | matches vLLM's `parent_hash + block_tokens` design (https://docs.vllm.ai/en/latest/design/prefix_caching/); Anthropic's `cache_read_input_tokens` is the empirical signal we are imitating |
| cache miss reason | synthetic: classify miss by *first-divergent block* — system / tools / messages. Maps directly to Anthropic cache diagnostics (https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics) | enables the `*_changed` taxonomy from axis 05 without API access |
| latency | mock provider that adds a configurable ms-per-token delay (e.g., 30 ms/tok prefill + 15 ms/tok decode) | enough to surface ordering differences between variants; not enough to validate TTFT claims (see Section 6 risk) |
| answer quality (NIAH-style) | exact-string-match against planted needle string | NIAH v2 schema supports this directly — https://github.com/gkamradt/needle-in-a-haystack |
| answer quality (free-form) | deferred to Q2 — for Q1, restrict tasks to NIAH-style retrieval + F1 tasks with deterministic ground truth | keeps "reproducibility" criterion intact |
| context utilization | custom formula; no LLM needed (see Section 4) | separability from answer quality is a hard requirement |

The proxy stack keeps all 6 evaluation criteria intact: (1) reproducibility is *higher* without vendor non-determinism; (2) measurable — every metric above is a number; (3) counterfactual-friendly — proxy is fully deterministic; (4) vendor-neutral — proxy uses no vendor API; (5) answer quality ≠ context quality — `context_utilization` is independent; (6) smallest viable — tiktoken + hashlib + difflib are stdlib/near-stdlib.

---

## 3. Per-Variant Expected Measurements

Four variants (per the Q1 brief):

- `context_full` — no compaction, no tool-result truncation. Context grows monotonically.
- `compaction_on` — Anthropic-style auto-compaction at token threshold (~30–40K, per https://platform.claude.com/cookbook/tool-use-memory-cookbook); turns after threshold have older turns replaced by a summary.
- `no_compression` — no compaction; but tool results are kept verbatim; long but untruncated.
- `tool_result_truncated` — full message history retained; tool results truncated to a configurable byte budget.

Notation in the table: `↑` = expected to increase vs `context_full`, `↓` = decrease, `→` = unchanged, `↑↑` = strongly increase. *All directional claims are hypotheses to be falsified, not assumptions.*

| metric | `context_full` (baseline) | `compaction_on` | `no_compression` | `tool_result_truncated` |
|---|---|---|---|---|
| `input_tokens` | baseline | ↓ after threshold turn | ↑↑ (grows unbounded) | ↓ for tool-heavy turns |
| `output_tokens` | baseline | → | → | → |
| `cache_creation_tokens` | baseline (write-once for stable prefix) | ↑↑ at each compaction event (prefix breaks) | → | → |
| `cache_read_tokens` | baseline (high after first turn) | ↓ after compaction | ↑ (more turns = more re-use) | ↑ |
| `cache_hit_rate` | baseline | ↓ after compaction | → | → |
| `stable_prefix_length` | baseline (high if harness is well-behaved) | ↓ (compacted summary ≠ old history bytewise) | → | → (tool result truncation happens at message level, not prefix level) |
| `cache_breakpoint_positions` | baseline | → (positions unchanged; content shifts) | → | → |
| `answer_quality` (NIAH) | baseline | ↓ on long-context NIAH cells (post-compaction) | ↓ on long-context NIAH cells (lost-in-the-middle) | ↓ for needle embedded in truncated tool result |
| `context_utilization` | baseline | ↓ (compaction removes recoverable tokens) | ↓ (over-context → context rot) | ↑ (distillation of relevant signal) |
| `wall_clock_latency` | baseline | ↓ (smaller prompts) | ↑↑ (larger prompts) | ↓ |
| `time_to_first_token` | baseline | ↓ after cache re-warm | ↑↑ | ↓ |
| `tokens_per_second` | baseline | → | ↓ (memory pressure on mock provider) | → |
| `compaction_event_count` | 0 | ≥ 1 per task | 0 | 0 |
| `memory_read_event_count` | baseline (depends on harness) | ↑ (compacted agent reads more from memory to compensate) | ↓ | → |
| `tool_call_count` | baseline | → | → | → (same calls, shorter results) |
| `sub_agent_invocation_count` | baseline | → | → | → |
| `tool_result_truncation_rate` | 0 | 0 | 0 | > 0 (set by variant config) |

The hypothesis set: each variant should differ from `context_full` on at least 3 metrics in the table, and the *direction* of those differences should be monotonic across `cache_creation_tokens`, `input_tokens`, and `stable_prefix_length`. If a variant does NOT differ, the measurement stack is broken (see Section 6 risk).

---

## 4. Context Utilization Metric (Custom)

### Definition

For a trace `T` consisting of `n` turns `t_1 … t_n`, define

```
context_utilization(T) = Σᵢ recalled(i) × signal(i) / Σᵢ total(i)
```

where, for turn `i`:

- `total(i)` = number of *information-bearing tokens* available to the model at the input of turn `i` (system + tools + visible messages + tool results + memory reads).
- `recalled(i)` ∈ {0, 1} = whether turn `i`'s answer demonstrably depends on any token from a specific earlier context block `b` (see "block identification" below).
- `signal(i)` = fraction of block `b` that was *load-bearing* for the answer, estimated as the Jaccard overlap between block `b`'s token set and the set of tokens in the model's answer that are not in the model's parametric prior.

### Block identification (Jiang et al. 2023 / NIAH-style)

For evaluation tasks where ground truth is available (NIAH, structured QA), each `b` is the planted needle or gold passage, identifiable by exact-string match. For free-form tasks, `b` is approximated by:

1. Run the same task twice — once with the full context, once with the block removed.
2. `recalled(i) = 1` iff the two answers differ on a task-specific success criterion (F1 drop ≥ 0.1).
3. `signal(i)` = Jaccard overlap of answer tokens between the two runs.

This "remove-and-compare" trick (cf. LongBench v2's `--no_context` ablation — https://github.com/THUDM/LongBench) is the only known way to attribute context contribution without an LLM judge, satisfying criterion (5) — separability from answer quality.

### Pseudocode

```python
def context_utilization(trace, blocks, judge):
    num = 0.0
    den = 0.0
    for turn in trace.turns:
        for block in blocks:
            den += len(block.tokens)
            counterfactual = trace.run_without(block, seed=trace.seed)
            if judge.answers_differ(turn.answer, counterfactual.answer):
                num += len(block.tokens) * jaccard(turn.answer, counterfactual.answer)
    return num / den if den else 0.0
```

### Rationale (1 paragraph)

A reusable, trace-derived context-quality score must (a) be separable from the model's answer quality (criterion 5), (b) compute from already-recorded events without post-hoc LLM calls (criterion 2), and (c) apply across NIAH-style retrieval, structured QA, and agentic tool use. The remove-and-compare formulation above satisfies all three: it attributes marginal contribution of each context block to the observed answer, isolates the harness's context-engineering effect from the model's parametric knowledge (because the *same model* is evaluated under two contexts), and works with any block granularity the harness exposes (system segment, message, tool result, memory read). The metric is bounded in [0, 1]; a value of 1 means every retained context token was load-bearing (perfect distillation); 0 means none of the retained context contributed beyond parametric memory (over-context). This is the axis-10 `target 4 --no_context / --context_full ablation` (cross-axis 10) instantiated as a single number per trace.

---

## 5. Vendor-Neutrality Check

For every metric in Section 1, the table below notes which vendor APIs expose it natively and what proxy we use in Q1 PoC.

| metric | Anthropic native | OpenAI native | Gemini native | Mistral native | vLLM (engine) | Q1 proxy |
|---|---|---|---|---|---|---|
| `input_tokens` | yes (`usage.input_tokens`) | yes (`usage.prompt_tokens`) | yes | yes | yes (engine logs) | tiktoken |
| `output_tokens` | yes | yes | yes | yes | yes | tiktoken |
| `cache_creation_tokens` | yes (`cache_creation_input_tokens`) | yes (gpt-5.6+, `cache_write_tokens`) | partial (implicit only) | no (not exposed in API) | yes (engine hash misses) | prefix-hash diff |
| `cache_read_tokens` | yes (`cache_read_input_tokens`) | yes (`cached_tokens`) | yes | yes (`cached_tokens`) | yes (engine hash hits) | prefix-hash match |
| `stable_prefix_length` | inferred via cache diagnostics beta (https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics) | NOT exposed (implicit hashing) | NOT exposed | NOT exposed | yes (engine hash lookup) | byte-level LCP via difflib |
| `stable_prefix_hash` | NOT exposed (only `*_changed` reason) | NOT exposed | NOT exposed | NOT exposed | yes (sha256 per block — https://docs.vllm.ai/en/latest/design/prefix_caching/) | sha256 of stable prefix |
| `cache_breakpoint_positions` | yes (`cache_control` blocks) | yes (gpt-5.6+ explicit) | partial | no | n/a (engine-managed) | parse from request body |
| `answer_quality` | n/a (model-agnostic) | n/a | n/a | n/a | n/a | task-specific (NIAH exact-match, F1) |
| `context_utilization` | n/a | n/a | n/a | n/a | n/a | custom (Section 4) — vendor-neutral by design |
| `wall_clock_latency` | measurable via SSE timing | measurable via streaming events | yes | yes | yes (engine logs) | mock provider wall-clock |
| `time_to_first_token` | SSE `message_start` | SSE `response.created` | yes | yes | engine log | mock first-token event |
| `tokens_per_second` | derivable from streaming + usage | derivable | derivable | derivable | yes (engine log) | derived |
| `compaction_event_count` | n/a (harness-side) | n/a | n/a | n/a | n/a | harness counter |
| `memory_read_event_count` | n/a (harness-side) | n/a | n/a | n/a | n/a | harness counter |
| `tool_call_count` | OTel `gen_ai.tool.*` | OTel `gen_ai.tool.*` | OTel `gen_ai.tool.*` | OTel `gen_ai.tool.*` | engine log | harness counter |
| `sub_agent_invocation_count` | n/a | n/a | n/a | n/a | n/a | harness counter |
| `tool_result_truncation_rate` | n/a | n/a | n/a | n/a | n/a | harness counter |

**Vendor-locked flags:**

- `stable_prefix_hash` — only **vLLM** (and similar engines) expose the actual hash. Anthropic, OpenAI, Gemini, Mistral expose only the *symptom* (`cache_read`/`cache_creation` counts) and the *category* (`*_changed` reason). Q1 proxy simulates vLLM's hashing; the metric is vendor-locked at the *real-API* level but vendor-neutral at the *PoC-proxy* level. This is acceptable for Q1 (criterion 4) because the project's PoC does not call vendor APIs.
- `cache_breakpoint_positions` — only **Anthropic / OpenAI explicit** / **Bedrock** expose the breakpoint as a user-visible field. vLLM and Gemini-implicit do not. Q1 proxy parses the request body, which is symmetric across explicit-mode vendors.
- `cache_creation_tokens` — **Mistral does not surface a cache-write fee** (cross-axis 09 notes), making this metric *unattributable* on Mistral even when a real API call is made. Flag: the metric is measurable on Anthropic/OpenAI/vLLM but NOT vendor-neutral end-to-end.

**Metrics that are NOT vendor-locked at all** (i.e., work identically across every API and engine): `input_tokens`, `output_tokens`, `answer_quality`, `context_utilization`, `wall_clock_latency`, `ttft`, `tokens_per_second`, all four `*_count` metrics, `tool_result_truncation_rate`. These 11 metrics fully satisfy criterion (4) on their own.

---

## 6. Reproducibility Checklist

Concrete steps to make every Q1 trace byte-reproducible.

1. **Seed setting**
   - Python `random` seed: `random.seed(42)` at module top of every variant harness.
   - NumPy seed (if any array ops): `numpy.random.seed(42)` — https://numpy.org/doc/stable/reference/random/generated/numpy.random.seed.html
   - `PYTHONHASHSEED=42` set in the run environment so dict iteration order is deterministic (affects tool-spec JSON serialization).
   - Mock provider delay table: deterministic; no `time.sleep` calls with non-fixed values.
   - `temperature=0` in mock provider's emitted completions (irrelevant for exact-match tasks but documented for completeness).

2. **Environment capture**
   - Record Python version (`python --version`), OS (`platform.platform()`), pip freeze (`pip freeze > env.txt`), and tiktoken version (`tiktoken.__version__`).
   - Store `env.txt` alongside every trace JSONL.
   - Use a lock file (`requirements.txt` or `uv.lock`) committed to the repo; no floating versions.

3. **Input / task capture**
   - Every trace stores: the rendered prompt bytes per turn, the tool spec JSON, the planted needle(s) (for NIAH), the expected answer, and the seed used.
   - Format: JSONL, one record per turn, matching NIAH v2's recipe schema — https://github.com/gkamradt/needle-in-a-haystack.
   - Counterfactual replay: `flowprobe replay --recipe trace.jsonl` re-runs the *same* variant on the *same* seed and produces a byte-identical rendered prompt per turn. (Verified by sha256 of the per-turn prompt string.)

4. **Mock provider determinism**
   - All completions for NIAH-style tasks are pre-scripted: the mock provider returns the planted needle verbatim when asked, or a fixed deterministic paraphrase otherwise.
   - Latency: `delay_ms = prefill_ms_per_token × input_tokens + decode_ms_per_token × output_tokens + jitter_ms`, where `jitter_ms = 0` for reproducible mode (and `jitter_ms = uniform(0, 5)` only when explicitly running the "variance" check from Aider's discipline test — cross-axis 10 target T8).
   - The mock provider exposes a `--deterministic` flag; Q1 traces are recorded with it ON.

5. **Variance reporting**
   - Each reported metric in Q1 reports `mean ± stddev` over 10 re-runs of the same recipe with the same seed. (Aider discipline test, cross-axis 10.)
   - If stddev > 0 on a metric that should be deterministic (input_tokens, stable_prefix_hash), the harness has a non-determinism bug — fail the run.

6. **Cache prefix hash invariance**
   - The `stable_prefix_hash` field of turn `i` must equal `stable_prefix_hash` of turn `i-1` if and only if the harness's `stable_prefix_length > 0`. If the harness claims stability but the hash changes, the test fails. (This catches tool-spec JSON-key-order bugs that vendors explicitly warn about — cross-axis 05.)

7. **Cost replayability**
   - Per-turn cost is computed from a frozen pricing table (`pricing_2026-08-25.json`); the table is committed to the repo so cost comparisons across runs are not subject to vendor price changes.

---

## Final Report

### 3 most important measurement decisions

1. **All Q1 metrics are computed by the harness and the mock provider, not by vendor APIs.** This is the single decision that makes the PoC reproducible (criterion 1) and vendor-neutral (criterion 4) at the same time. The trade-off is that cache-effectiveness numbers are *predictions* of what a real vendor cache would do, given the harness's prefix-stability profile. Validation against a real vendor cache is deferred to Q2.

2. **`context_utilization` is defined as a remove-and-compare metric (Section 4), not an LLM-judge metric.** Rationale: LLM-judge ceilings are 65–70% human agreement (AlpacaEval cross-annotation, https://arxiv.org/abs/2404.04475), and an LLM-judge for context quality would be contaminated by the judge's own context preferences (criterion 5). The remove-and-compare formulation is the only way to attribute marginal context contribution while keeping the metric computable from already-recorded trace events (criterion 2).

3. **The 4 variants are differentiated on the cache-prefix axis primarily, not the answer-quality axis.** Per the LANDSCAPE_FINDINGS, the project's differentiator is "counterfactual replay for KV-cache effectiveness" — variants that differ only on answer quality but produce the same prefix will look identical in cache metrics. The variant design forces divergence on `stable_prefix_length`, `cache_creation_tokens`, and `compaction_event_count` simultaneously, so even a partial replay (subset of metrics) is sufficient to falsify the "variants differ" hypothesis.

### 1 risk that could invalidate measurements

**Mock provider is not realistic enough at the cache layer.** The proxy stack simulates cache hits via prefix-hash equality, which matches vLLM's design (https://docs.vllm.ai/en/latest/design/prefix_caching/) but does not match Anthropic's 20-block lookback window or OpenAI's 50-breakpoint lookback or any TTL behavior. If Q2 validation against a real vendor cache shows that the proxy's hit/miss decisions disagree with the real cache by >5%, every cache-effectiveness number in Q1 needs to be re-stated as a *prediction* rather than a measurement, weakening the "counterfactual replay 가능성" claim for cache specifically. Mitigation: instrument the proxy with a "lookback depth" config and report hit rate as a function of lookback; this bounds the disagreement.

### Estimated effort to wire each metric into the PoC

| effort tier | metrics |
|---|---|
| **Low** (≤ 1 day each, mostly stdlib) | `input_tokens`, `output_tokens`, `stable_prefix_hash`, `cache_breakpoint_positions` (parser), `compaction_event_count`, `memory_read_event_count`, `tool_call_count`, `sub_agent_invocation_count`, `tool_result_truncation_rate`, `wall_clock_latency`, `time_to_first_token`, `tokens_per_second` |
| **Medium** (2–3 days each) | `stable_prefix_length` (needs difflib wiring into the rendered-prompt pipeline), `cache_creation_tokens` / `cache_read_tokens` (needs the prefix-hash simulator + per-vendor mapping), `cache_hit_rate` (derived; needs aggregation across turns), `answer_quality` for NIAH (needs task harness + ground truth injection) |
| **High** (1 week+) | `context_utilization` (remove-and-compare runner + Jaccard implementation + integration with the harness's `run_without()` hook for each block type), `answer_quality` for free-form tasks (deferred to Q2 per Section 2 — explicitly NOT a Q1 deliverable) |

Total PoC wiring estimate: ~3 weeks for Low + Medium stack; the High-effort `context_utilization` is the project's flagship deliverable and warrants its own schedule slot.