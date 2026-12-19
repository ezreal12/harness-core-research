---
url: https://arxiv.org/abs/2402.05120
title: More Agents Is All You Need
fetched_at: 2026-08-31
source_type: arxiv
relevance: result-aggregation
authors: Junyou Li, Qin Zhang, Yangbin Yu, Qiang Fu, Deheng Ye
year: 2024
venue: Transactions on Machine Learning Research (TMLR), arXiv last revised Oct 2024
---

# More Agents Is All You Need

We find that, simply via a sampling-and-voting method, the performance of large language models (LLMs) scales with the number of agents instantiated. Also, this method, termed as Agent Forest, is orthogonal to existing complicated methods to further enhance LLMs, while the degree of enhancement is correlated to the task difficulty. We conduct comprehensive experiments on a wide range of LLM benchmarks to verify the presence of our finding, and to study the properties that can facilitate its occurrence.

## 이 출처가 "결과 통합"과 관련된 이유
Agent Forest는 N개 독립 에이전트의 샘플링 결과를 다수결(voting)로 통합하는 가장 단순하면서도 강력한 결과 통합 baseline이다. 12.04 결과 통합에서 "샘플링 + 다수결" 방식의 정확도 확장성을 입증한 사례이며, 통신을 없앤 상태에서 통합만으로 정확도가 올라간다는 점에서 통신량 최적화와도 직접 연결된다.
