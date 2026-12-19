---
url: https://arxiv.org/abs/2203.11171
title: Self-Consistency Improves Chain of Thought Reasoning in Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed Chi, Sharan Narang, Aakanksha Chowdhery, Denny Zhou
year: 2022
venue: ICLR 2023
---

# Self-Consistency Improves Chain of Thought Reasoning in Language Models

[arXiv:2203.11171](https://arxiv.org/abs/2203.11171) (cs.CL)

Submitted on 21 Mar 2022 (v1), last revised 7 Mar 2023 (v4). Published at ICLR 2023.

## Abstract

Chain-of-thought prompting combined with pre-trained large language models has achieved encouraging results on complex reasoning tasks. In this paper, we propose a new decoding strategy, self-consistency, to replace the naive greedy decoding used in chain-of-thought prompting. It first samples a diverse set of reasoning paths instead of only taking the greedy one, and then selects the most consistent answer by marginalizing out the sampled reasoning paths. Self-consistency leverages the intuition that a complex reasoning problem typically admits multiple different ways of thinking leading to its unique correct answer. Our extensive empirical evaluation shows that self-consistency boosts the performance of chain-of-thought prompting with a striking margin on a range of popular arithmetic and commonsense reasoning benchmarks, including GSM8K (+17.9%), SVAMP (+11.0%), AQuA (+12.2%), StrategyQA (+6.4%) and ARC-challenge (+3.9%).

## 이 출처가 "추론 방식 선택"과 관련된 이유
Self-Consistency는 단일 greedy 경로 대신 N개의 추론 경로를 샘플링해 다수결로 답을 고르는 디코딩 전략이다. 동일 정확도 달성에 필요한 "추론 방식(샘플링 수)" 선택이 정확도–비용 곡선에서 어떻게 움직이는지를 보여주며, 후속 budget-aware 평가(예: Token Economies, s9)의 핵심 baseline으로 작동한다.
