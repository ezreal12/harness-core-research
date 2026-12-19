---
url: https://arxiv.org/abs/2508.17196
title: BudgetThinker: Empowering Budget-aware LLM Reasoning with Control Tokens
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-budget
authors: Hao Wen, Xinrui Wu, Yi Sun, Feifei Zhang, Liye Chen, Jie Wang, Yunxin Liu, Yunhao Liu, Ya-Qin Zhang, Yuanchun Li
year: 2025
venue: arXiv preprint
---

# BudgetThinker: Empowering Budget-aware LLM Reasoning with Control Tokens

[arXiv:2508.17196](https://arxiv.org/abs/2508.17196) (cs.LG)

Submitted on 24 Aug 2025 (v1), last revised 29 Aug 2025 (v2).

## Abstract

Recent advancements in Large Language Models (LLMs) have leveraged increased test-time computation to enhance reasoning capabilities, a strategy that, while effective, incurs significant latency and resource costs, limiting their applicability in real-world time-constrained or cost-sensitive scenarios. This paper introduces BudgetThinker, a novel framework designed to empower LLMs with budget-aware reasoning, enabling precise control over the length of their thought processes. We propose a methodology that periodically inserts special control tokens during inference to continuously inform the model of its remaining token budget. This approach is coupled with a comprehensive two-stage training pipeline, beginning with Supervised Fine-Tuning (SFT) to familiarize the model with budget constraints, followed by a curriculum-based Reinforcement Learning (RL) phase that utilizes a length-aware reward function to optimize for both accuracy and budget adherence. We demonstrate that BudgetThinker significantly surpasses strong baselines in maintaining performance across a variety of reasoning budgets on challenging mathematical benchmarks. Our method provides a scalable and effective solution for developing efficient and controllable LLM reasoning, making advanced models more practical for deployment in resource-constrained and real-time environments.

## 이 출처가 "추론 예산 배분"과 관련된 이유
추론 도중 남은 budget을 알리는 "control token"을 주기적으로 주입하고, SFT + curriculum RL로 예산 준수 능력을 학습시키는 BudgetThinker는 03.02의 "학습 시점에 예산 적응을 내재화"한 대표 기법이다.
