---
url: https://arxiv.org/abs/2404.14618
title: "Hybrid LLM: Cost-Efficient and Quality-Aware Query Routing"
fetched_at: 2026-08-31
source_type: arxiv
relevance: dynamic-model-routing
authors: Dujian Ding, Ankur Mallick, Chi Wang, Robert Sim, Subhabrata Mukherjee, Victor Ruhle, Laks V.S. Lakshmanan, Ahmed Hassan Awadallah
year: 2024
venue: ICLR 2024 (main conference)
---

# Hybrid LLM: Cost-Efficient and Quality-Aware Query Routing

**arXiv:2404.14618** (cs.LG), submitted 22 Apr 2024. Accepted to ICLR 2024 (main conference).

## Abstract

Large language models (LLMs) excel in most NLP tasks but also require expensive cloud servers for deployment due to their size, while smaller models that can be deployed on lower cost (e.g., edge) devices, tend to lag behind in terms of response quality. Therefore in this work we propose a hybrid inference approach which combines their respective strengths to save cost and maintain quality. Our approach uses a router that assigns queries to the small or large model based on the predicted query difficulty and the desired quality level. The desired quality level can be tuned dynamically at test time to seamlessly trade quality for cost as per the scenario requirements. In experiments our approach allows us to make up to 40% fewer calls to the large model, with no drop in response quality.

## Notes

- Authors are at Microsoft Research (Ding, Mallick, Wang, Sim, Mukherjee, Ruhle, Lakshmanan, Awadallah).
- Router = small regression model over query embeddings that predicts (a) difficulty and (b) confidence; combined with a tunable quality threshold it makes the small-vs-large decision per query.
- Quality threshold is a single dial that the operator can move at test time without retraining.
- Reported: up to 40% reduction in calls to the large model at no measurable quality drop on a suite of benchmarks.

## 이 출처가 "동적 모델 라우팅"과 관련된 이유

Hybrid LLM은 "라우터가 매 쿼리마다 작은 모델과 큰 모델 중 어디로 보낼지" 결정하며, 라우팅 결정이 test-time의 quality threshold 한 줄로 즉시 조정된다. 이는 04.02 동적 모델 라우팅의 canonical 사례로, "라우터 = 난이도 분류 + quality budget"이라는 두 축을 분리해 다룬 점이 특징이다.
