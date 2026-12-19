---
url: https://arxiv.org/abs/2211.17192
title: "Fast Inference from Transformers via Speculative Decoding"
fetched_at: 2026-08-31
source_type: arxiv
relevance: small-large-collaboration
authors: Yaniv Leviathan, Matan Kalman, Yossi Matias
year: 2022
venue: ICML 2023 (Oral)
---

# Fast Inference from Transformers via Speculative Decoding

**arXiv:2211.17192** (cs.LG), submitted 30 Nov 2022 (v1), last revised 18 May 2023 (v2). ICML 2023 Oral.

## Abstract

Inference from large autoregressive models like Transformers is slow — decoding K tokens takes K serial runs of the model. In this work we introduce speculative decoding — an algorithm to sample from autoregressive models faster without any changes to the outputs, by computing several tokens in parallel. At the heart of our approach lie the observations that (1) hard language-modeling tasks often include easier subtasks that can be approximated well by more efficient models, and (2) using speculative execution and a novel sampling method, we can make exact decoding from the large models faster, by running them in parallel on the outputs of the approximation models, potentially generating several tokens concurrently, and without changing the distribution. Our method can accelerate existing off-the-shelf models without retraining or architecture changes. We demonstrate it on T5-XXL and show a 2X-3X acceleration compared to the standard T5X implementation, with identical outputs.

## Notes

- Two-model design: a small "drafter" model proposes K tokens autoregressively; the large "target" model scores them in parallel in a single forward pass; accepted prefix becomes the new context.
- Sampling scheme ensures the output distribution is identical to the target model's own sampling distribution (exact, not approximate).
- Reported 2x-3x speedup on T5-XXL with no quality change.
- Authors: Google Research (Leviathan, Kalman, Matias).
- Concurrent work: Chen et al., "Accelerating Large Language Model Decoding with Speculative Sampling" (DeepMind) introduced an equivalent algorithm in parallel.

## 이 출처가 "소형·대형 모델 협업"과 관련된 이유

Speculative decoding은 "작은 drafter 모델 + 큰 verifier 모델"이 한 forward pass 안에서 동시에 협업해 출력 분포를 보존하면서 2-3배 빠르게 만드는 표준 기법이다. 04.03 소형·대형 모델 협업의 가장 대표적인 "내부 추론 단계 협업" 사례로 인용되며, 이후 EAGLE, Medusa, Lookahead Decoding 등 후속 연구의 기반이 된다.
