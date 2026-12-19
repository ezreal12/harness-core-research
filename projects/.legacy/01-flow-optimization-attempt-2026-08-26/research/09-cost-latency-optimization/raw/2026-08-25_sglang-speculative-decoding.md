# Raw snapshot — SGLang Speculative Decoding feature docs

- URL: https://docs.sglang.ai/advanced_features/speculative_decoding.html
- fetched_at: 2026-08-25
- source_type: oss-docs
- recency: 2026 (continuous)
- license: Apache 2.0

## Methods supported

- EAGLE-2 (`--speculative-algorithm EAGLE`)
- EAGLE-3 (`--speculative-algorithm EAGLE3`)
- Multi-Token Prediction (MTP)
- DFlash
- Standalone (smaller draft LLM)
- NGRAM (no extra model, CUDA-only)
- NEXTN (alias for EAGLE)
- Speculative Decoding V2 (overlap scheduler, topk=1)

## Recommended

> "Best speed/quality (recommended): Use **EAGLE-3** with `--speculative-algorithm EAGLE3`."

## Published benchmark (LLaMA-Instruct 3.1 8B, MT bench, 1× H100)

| Method | Throughput |
|---|---|
| SGLang (no speculative) | 158.34 tokens/s |
| SGLang + EAGLE-2 | 244.10 tokens/s |
| SGLang + EAGLE-3 | 373.25 tokens/s |

→ **~2.4× throughput uplift** from EAGLE-3 on a single H100 with 8B model.

## EAGLE tuning knobs

| Parameter | Default |
|---|---|
| `--speculative-num-steps` | Auto (5 for Llama/Grok; 3 for many others) |
| `--speculative-eagle-topk` | Auto (4 for Llama/Grok; 1 for many others) |
| `--speculative-num-draft-tokens` | Auto (8 for Llama/Grok; 4 for others) |
| `--speculative-accept-threshold-single` | 1.0 |
| `--speculative-accept-threshold-acc` | 1.0 |
| `--speculative-token-map` | None (FR-Spec) |

## NGRAM parameters

- `--speculative-num-draft-tokens` (default 12)
- `--speculative-ngram-min-bfs-breadth` (1)
- `--speculative-ngram-max-bfs-breadth` (10)
- `--speculative-ngram-match-type` ("BFS" or "PROB")
- `--speculative-ngram-max-trie-depth` (18)
- `--speculative-ngram-capacity` (10,000,000)

## Compatibility notes

- Overlap scheduler requires `--speculative-eagle-topk 1` explicitly
- Pipeline parallelism (pp_size > 1) not composable with speculative decoding
- DFlash / NGRAM disable overlap scheduler + mixed chunked prefill