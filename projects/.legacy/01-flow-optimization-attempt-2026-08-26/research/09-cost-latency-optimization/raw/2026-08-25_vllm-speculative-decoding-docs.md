# Raw snapshot — vLLM Speculative Decoding feature docs

- URL: https://docs.vllm.ai/en/latest/features/speculative_decoding/
- fetched_at: 2026-08-25
- source_type: oss-docs
- recency: 2026-08-20 (last updated)
- license: Apache 2.0

## Headline

"This document shows how to use Speculative Decoding with vLLM to reduce inter-token latency under medium-to-low QPS (queries per second), memory-bound workloads."

## Methods supported (vLLM V1)

| Method | Low QPS | High QPS | Notes |
|---|---|---|---|
| EAGLE | High gain | Medium-high | Strong general-purpose model-based |
| MTP | High gain | Medium-high | Best when target has native MTP |
| Draft model | High gain | Medium | Needs separate draft model |
| Parallel Draft Model | High gain | Medium-high | Low draft latency |
| MLP speculator | Medium-high | Medium | Needs compatible MLP |
| N-gram | Low-medium | Medium | Lightweight |
| Suffix decoding | Low-medium | Medium | No extra model; dynamic depth |
| Custom Proposer | Varies | Varies | Experimental |
| Dynamic Speculative Decoding | High gain | Higher than base | Useful for RL/fluctuating QPS |
| Adaptive Verification | High gain | Higher than base | Per-request confidence scheduling (DSpark) |

## Key flags

```
--speculative-config '{"method": "draft_model", "model": "<draft>", "num_speculative_tokens": 5}'
```

Common keys: `method`, `model`, `num_speculative_tokens`, `draft_tensor_parallel_size`, `max_model_len`, `parallel_drafting`, `rejection_sample_method` (standard/synthetic/block), `use_heterogeneous_vocab` (TLI algorithm for cross-vocab draft models).

## Lossless guarantees

> "vLLM's implementation of speculative decoding is algorithmically validated to be lossless."
- Rejection sampler convergence tests
- Greedy sampling equality tests (`tests/spec_decode/e2e`)

Caveats:
- Floating-point precision differences → slight output variations possible
- Batch size and numerical stability → non-deterministic in batched ops
- vLLM does not currently guarantee stable token logprobs across runs

## Known incompatibility

1. Pipeline parallelism not composable with speculative decoding in vLLM ≤ 0.15.0
2. Speculative decoding with draft models not supported in vLLM ≤ 0.10.0

## Cross-vocabulary draft models (TLI)

> "By default, vLLM requires the draft and target models to share the same vocabulary. Setting `use_heterogeneous_vocab: true` enables the **Token-Level Intersection (TLI)** algorithm, which allows draft models from a different model family with a different tokenizer."

→ Removes the Leviathan 2022 paper's main restriction. Useful for pairing e.g., Qwen3-8B target with SmolLM2-135M draft.

## Benchmark integration

Reproducible benchmarks via:
- `examples/features/speculative_decoding/spec_decode_offline.py`
- benchmark CLI guide (`docs/benchmarking/cli/`)