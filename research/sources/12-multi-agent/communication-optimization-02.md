---
url: https://arxiv.org/abs/2402.05120
title: More Agents Is All You Need
fetched_at: 2026-08-31
source_type: arxiv
relevance: communication-optimization
authors: Junyou Li, Qin Zhang, Yangbin Yu, Qiang Fu, Deheng Ye
year: 2024
venue: Transactions on Machine Learning Research (TMLR), arXiv last revised Oct 2024
---

# More Agents Is All You Need

We find that, simply via a sampling-and-voting method, the performance of large language models (LLMs) scales with the number of agents instantiated. Also, this method, termed as Agent Forest, is orthogonal to existing complicated methods to further enhance LLMs, while the degree of enhancement is correlated to the task difficulty. We conduct comprehensive experiments on a wide range of LLM benchmarks to verify the presence of our finding, and to study the properties that can facilitate its occurrence.

## 이 출처가 "통신량 최적화"와 관련된 이유
Agent Forest는 N개의 독립 에이전트가 서로 통신하지 않고 동일 쿼리에 대한 답만 샘플링한 뒤 다수결로 통합하는 구조다. 즉 "에이전트 간 통신을 완전히 제거"하고 정확도 손실을 다수결 투표로 회복하는 가장 강력한 통신량 절감 사례이며, 통신 오버헤드를 0으로 만든다. 12.03 통신량 최적화에서 "통신을 제거해도 다수결로 정확도가 복구되는가"의 핵심 baseline으로 인용된다.
