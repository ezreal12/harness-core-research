---
url: https://arxiv.org/abs/2504.13171
title: Sleep-time Compute: Beyond Inference Scaling at Test-time
fetched_at: 2026-08-31
source_type: arxiv
relevance: stopping-criterion
authors: Kevin Lin, Charlie Snell, Yu Wang, Charles Packer, Sarah Wooders, Ion Stoica, Joseph E. Gonzalez
year: 2025
venue: arXiv preprint
---

# Sleep-time Compute: Beyond Inference Scaling at Test-time

[arXiv:2504.13171](https://arxiv.org/abs/2504.13171) (cs.AI)

Submitted on 17 Apr 2025. (03-reasoning/stopping-criterion 본 파일은 03.02 항목과 동일한 출처를 03.05 관점에서 다시 정리한 사본이다.) Code & data: https://github.com/letta-ai/sleep-time-compute

## Abstract

Scaling test-time compute has emerged as a key ingredient for enabling large language models (LLMs) to solve difficult problems, but comes with high latency and inference cost. We introduce sleep-time compute, which allows models to "think" offline about contexts before queries are presented: by anticipating what queries users might ask and pre-computing useful quantities, we can significantly reduce the compute requirements at test-time. To demonstrate the efficacy of our method, we create modified versions of two reasoning tasks — Stateful GSM-Symbolic and Stateful AIME. We find that sleep-time compute can reduce the amount of test-time compute needed to achieve the same accuracy by ~5x on Stateful GSM-Symbolic and Stateful AIME and that by scaling sleep-time compute we can further increase accuracy by up to 13% on Stateful GSM-Symbolic and 18% on Stateful AIME. Furthermore, we introduce Multi-Query GSM-Symbolic, which extends GSM-Symbolic by including multiple related queries per context. By amortizing sleep-time compute across related queries about the same context using Multi-Query GSM-Symbolic, we can decrease the average cost per query by 2.5x. We then conduct additional analysis to understand when sleep-time compute is most effective, finding the predictability of the user query to be well correlated with the efficacy of sleep-time compute. Finally, we conduct a case-study of applying sleep-time compute to a realistic agentic SWE task.

## 이 출처가 "중단·완료 시점 판단"과 관련된 이유
쿼리가 도착하기 전 단계(sleep-time)에서 사고를 미리 끝내 두는 sleep-time compute는, 사용자 쿼리가 예측 가능할 때 테스트 시점 추론을 거의 중단해도 같은 정확도를 얻을 수 있음을 보인다. 03.05 관점에서 "추론 자체를 어디서 끊을지"의 시점을 테스트 시점이 아니라 사전 단계로 옮기는 극단적 종료 시점 결정 사례로 분류된다.
