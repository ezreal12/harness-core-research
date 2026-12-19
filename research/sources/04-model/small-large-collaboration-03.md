---
url: https://arxiv.org/abs/2406.16858
title: "EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees"
fetched_at: 2026-08-31
source_type: arxiv
relevance: small-large-collaboration
authors: Yuhui Li, Fangyun Wei, Chao Zhang, Hongyang Zhang
year: 2024
venue: arXiv preprint (last revised Jun 2024)
---

# EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees

**arXiv:2406.16858** (cs.CL), submitted 24 Jun 2024 (v1), last revised 30 Jun 2024 (v2).

## Abstract

Inference with modern Large Language Models (LLMs) is expensive and time-consuming, and speculative sampling has proven to be an effective solution. Most speculative sampling methods such as EAGLE use a static draft tree, implicitly assuming that the acceptance rate of draft tokens depends only on their position. Interestingly, we found that the acceptance rate of draft tokens is also context-dependent. In this paper, building upon EAGLE, we propose EAGLE-2, which introduces a new technique of context-aware dynamic draft tree into drafting modeling. This improvement leverages the fact that the draft model of EAGLE is well-calibrated: the confidence scores from the draft model approximate acceptance rates with small errors. We conducted extensive evaluations on three series of LLMs and six tasks, with EAGLE-2 achieving speedup ratios 3.05x-4.26x, which is 20%-40% faster than EAGLE-1. EAGLE-2 also ensures that the distribution of the generated text remains unchanged, making it a lossless acceleration algorithm.

## Notes

- Speculative decoding extension: EAGLE-2's draft model confidence is well-calibrated against the target model's actual acceptance rate, so the draft tree is expanded greedily along high-confidence branches at each step.
- Dynamic draft tree vs. static draft tree: previous speculative methods (and EAGLE-1) used a fixed-width/top-k draft tree; EAGLE-2 expands more on tokens the draft model is confident about and prunes where it isn't, all decided per-context.
- Lossless: output distribution unchanged.
- Reported speedups: 3.05x–4.26x across LLaMA, Mistral, Qwen-2 series on six tasks, which is 20–40% over EAGLE-1.
- Authors: Li, Wei (Microsoft), Zhang C (Microsoft), Zhang H (University of Waterloo / Vector Institute).

## 이 출처가 "소형·대형 모델 협업"과 관련된 이유

EAGLE-2는 speculative decoding의 한 축을 작은 drafter의 confidence가 실제 acceptance와 일치한다는 점으로 확장해, draft tree를 매 컨텍스트마다 동적으로 만든다. 04.03의 "draft–verify 협업 + 동적 깊이/너비 조정" 사례로 인용되며, 4x 가까운 speedup을 lossless로 달성한 점에서 소형/대형 협업이 단순 cascade나 distillation을 넘어 추론 알고리즘 단계까지 깊어졌음을 보여준다.
