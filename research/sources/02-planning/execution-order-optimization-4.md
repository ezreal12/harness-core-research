---
url: https://arxiv.org/abs/2203.11171
title: "Self-Consistency Improves Chain of Thought Reasoning in Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: execution-order-optimization
authors: Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed Chi, Sharan Narang, Aakanksha Chowdhery, Denny Zhou
year: 2022
venue: ICLR 2023
---

# Self-Consistency Improves Chain of Thought Reasoning in Language Models

\[Submitted on 21 Mar 2022, last revised 7 Mar 2023 (v4)\]

**arXiv:2203.11171** (cs.CL)

**Authors:** Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed Chi, Sharan Narang, Aakanksha Chowdhery, Denny Zhou

## Abstract

Chain-of-thought prompting combined with pre-trained large language models has achieved encouraging results on complex reasoning tasks. In this paper, we propose a new decoding strategy, self-consistency, to replace the naive greedy decoding used in chain-of-thought prompting. It first samples a diverse set of reasoning paths instead of only taking the greedy one, and then selects the most consistent answer by marginalizing out the sampled reasoning paths. Self-consistency leverages the intuition that a complex reasoning problem typically admits multiple different ways of thinking leading to its unique correct answer. Our extensive empirical evaluation shows that self-consistency boosts the performance of chain-of-thought prompting with a striking margin on a range of popular arithmetic and commonsense reasoning benchmarks, including GSM8K (+17.9%), SVAMP (+11.0%), AQuA (+12.2%), StrategyQA (+6.4%) and ARC-challenge (+3.9%).

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## 이 출처가 "실행 순서 최적화"과 관련된 이유

Self-Consistency는 다양한 추론 경로를 다수 샘플링해 가장 일관된 답을 다수결로 선택한다. 이는 단일 greedy 경로에 의존하지 않고 여러 후보 실행 순서를 동시에 평가해 더 안정적인 답을 얻는 기법이며, GSM8K에서 +17.9% 성능 향상을 기록했다.
