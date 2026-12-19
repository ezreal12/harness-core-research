---
url: https://arxiv.org/abs/2203.11171
title: "Self-Consistency Improves Chain of Thought Reasoning in Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: model-comparison-consensus
authors: Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed Chi, Sharan Narang, Aakanksha Chowdhery, Denny Zhou
year: 2022
venue: ICLR 2023
---

# Self-Consistency Improves Chain of Thought Reasoning in Language Models

**arXiv:2203.11171** (cs.CL), submitted 21 Mar 2022 (v1), last revised 7 Mar 2023 (v4). Published at ICLR 2023.

## Abstract

Chain-of-thought prompting combined with pre-trained large language models has achieved encouraging results on complex reasoning tasks. In this paper we propose a new decoding strategy, self-consistency, to replace the naive greedy decoding used in chain-of-thought prompting. It first samples a diverse set of reasoning paths instead of only taking the greedy one, and then selects the most consistent answer by marginalizing out the sampled reasoning paths. Self-consistency leverages the intuition that a complex reasoning problem typically admits multiple different ways of thinking leading to its unique correct answer. Our extensive empirical evaluation shows that self-consistency boosts the performance of chain-of-thought prompting with a striking margin on a range of popular arithmetic and commonsense reasoning benchmarks, including GSM8K (+17.9%), SVAMP (+11.0%), AQuA (+12.2%), StrategyQA (+6.4%) and ARC-challenge (+3.9%).

## Notes

- v2 added PaLM results; v3 added UL2 results; v4 is the camera-ready ICLR 2023 version.
- Decoding strategy: sample N diverse chain-of-thought reasoning paths from one model (temperature sampling), then aggregate by majority vote on the final answer.
- Reported gains (with PaLM-540B and prior models): GSM8K +17.9%, SVAMP +11.0%, AQuA +12.2%, StrategyQA +6.4%, ARC-Challenge +3.9%.
- Authors at Google Research / Google Brain.

## 이 출처가 "모델 간 결과 비교·합의"과 관련된 이유

Self-Consistency는 "같은 모델이 여러 sampling으로 낸 결과를 majority vote로 합의한다"는 single-model consensus의 표준 baseline이다. 다중 모델 합의는 아니지만, 같은 모델 내부의 stochasticity를 합의 메커니즘으로 줄이는 가장 영향력 있는 사례이며, 04.04의 "다수결 voting 합의" reference로 인용된다. (이후 Universal Self-Consistency, DiVeRSe 등은 여러 모델의 출력을 직접 비교·합의로 확장한다.)
