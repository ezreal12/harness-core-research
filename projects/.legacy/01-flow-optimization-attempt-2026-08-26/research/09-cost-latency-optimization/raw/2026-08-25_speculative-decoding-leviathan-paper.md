# Raw snapshot — Speculative Decoding paper (Leviathan, Kalman, Matias 2022)

- URL: https://arxiv.org/abs/2211.17192
- fetched_at: 2026-08-25
- source_type: paper (arXiv preprint, ICML 2023 Oral)
- recency: 2022-11 (v1), 2023-05-18 (v2)
- license: CC BY 4.0

## Headline

"In this work we introduce **speculative decoding** — an algorithm to sample from autoregressive models faster without any changes to the outputs, by computing several tokens in parallel."

## Key insight

> "(1) hard language-modeling tasks often include easier subtasks that can be approximated well by more efficient models, and (2) using speculative execution and a novel sampling method, we can make exact decoding from the large models faster, by running them in parallel on the outputs of approximation models, potentially generating several tokens concurrently, and without changing the distribution."

## Results

T5-XXL: **2×–3× acceleration** vs the standard T5X implementation, with **identical outputs**.

## Why it matters for the project

- Speculative decoding preserves the output distribution exactly (lossless sampling). This is critical for evaluators that compare token-level outputs across runs.
- Latency reduction without cost reduction: same number of target-model calls (verified tokens), but each call validates multiple draft tokens, so wall-clock latency drops while total cost (in target-model tokens generated) is unchanged.
- Cost can drop if the draft model is cheaper than the target AND the draft model is verified by a more expensive model (e.g., a small LLM verified by a large LLM). In that case, total cost = draft-cost × K + verify-cost × 1 per accepted token.
- Subsequent work (Medusa, EAGLE, EAGLE-2, EAGLE-3, Lookahead) extends the draft-model approach.

## Companion paper

The same day, Chen et al. posted "Accelerating Large Language Model Decoding with Speculative Sampling" (arXiv 2302.01318). Leviathan's paper is generally credited as the independent parallel discovery of the same idea.

## Notable design constraint

Draft model and target model must share the same tokenizer (same vocabulary). EAGLE and recent vLLM extensions (Token-Level Intersection) relax this constraint.