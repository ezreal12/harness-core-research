---
url: https://arxiv.org/abs/2504.13171
title: Sleep-time Compute: Beyond Inference Scaling at Test-time
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-budget
authors: Kevin Lin, Charlie Snell, Yu Wang, Charles Packer, Sarah Wooders, Ion Stoica, Joseph E. Gonzalez
year: 2025
venue: arXiv preprint
---

# Sleep-time Compute: Beyond Inference Scaling at Test-time

[arXiv:2504.13171](https://arxiv.org/abs/2504.13171) (cs.AI)

Submitted on 17 Apr 2025. Code & data: https://github.com/letta-ai/sleep-time-compute

## Abstract

Scaling test-time compute has emerged as a key ingredient for enabling large language models (LLMs) to solve difficult problems, but comes with high latency and inference cost. We introduce sleep-time compute, which allows models to "think" offline about contexts before queries are presented: by anticipating what queries users might ask and pre-computing useful quantities, we can significantly reduce the compute requirements at test-time. To demonstrate the efficacy of our method, we create modified versions of two reasoning tasks — Stateful GSM-Symbolic and Stateful AIME. We find that sleep-time compute can reduce the amount of test-time compute needed to achieve the same accuracy by ~5x on Stateful GSM-Symbolic and Stateful AIME and that by scaling sleep-time compute we can further increase accuracy by up to 13% on Stateful GSM-Symbolic and 18% on Stateful AIME. Furthermore, we introduce Multi-Query GSM-Symbolic, which extends GSM-Symbolic by including multiple related queries per context. By amortizing sleep-time compute across related queries about the same context using Multi-Query GSM-Symbolic, we can decrease the average cost per query by 2.5x. We then conduct additional analysis to understand when sleep-time compute is most effective, finding the predictability of the user query to be well correlated with the efficacy of sleep-time compute. Finally, we conduct a case-study of applying sleep-time compute to a realistic agentic SWE task.

## 이 출처가 "추론 예산 배분"과 관련된 이유
쿼리 도착 전에 context에 대해 "자는 동안" 미리 사고를 끝내 두는 sleep-time compute는 추론 budget을 테스트 시점이 아니라 사전 처리 단계로 옮기는 새 축을 제시한다. 03.02의 "언제 budget을 쓰느냐(online vs precomputation)" 분기를 직접 다룬다.
