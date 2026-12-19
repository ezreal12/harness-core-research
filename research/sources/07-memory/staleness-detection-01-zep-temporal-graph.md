---
url: https://arxiv.org/abs/2501.13956
title: "Zep: A Temporal Knowledge Graph Architecture for Agent Memory"
fetched_at: 2026-08-31
source_type: arxiv
relevance: staleness-detection
authors: ["Preston Rasmussen", "Pavlo Paliychuk", "Travis Beauvais", "Jack Ryan", "Daniel Chalef"]
year: 2025
venue: arXiv preprint (2025-01-20)
---

# Zep: A Temporal Knowledge Graph Architecture for Agent Memory

**arXiv:2501.13956 (cs.CL, cs.AI, cs.IR)**

## Abstract (verbatim)
"We introduce Zep, a novel memory layer service for AI agents that outperforms the current state-of-the-art system, MemGPT, in the Deep Memory Retrieval (DMR) benchmark. Additionally, Zep excels in more comprehensive and challenging evaluations than DMR that better reflect real-world enterprise use cases. While existing retrieval-augmented generation (RAG) frameworks for large language model (LLM)-based agents are limited to static document retrieval, enterprise applications demand dynamic knowledge integration from diverse sources including ongoing conversations and business data. Zep addresses this fundamental limitation through its core component **Graphiti** — a temporally-aware knowledge graph engine that dynamically synthesizes both unstructured conversational data and structured business data while maintaining historical relationships. In the DMR benchmark, which the MemGPT team established as their primary evaluation metric, Zep demonstrates superior performance (94.8% vs 93.4%). Beyond DMR, Zep's capabilities are further validated through the more challenging LongMemEval benchmark, which better reflects enterprise use cases through complex temporal reasoning tasks. In this evaluation, Zep achieves substantial results with accuracy improvements of up to 18.5% while simultaneously reducing response latency by 90% compared to baseline implementations. These results are particularly pronounced in enterprise-critical tasks such as cross-session information synthesis and long-term context maintenance, demonstrating Zep's effectiveness for deployment in real-world applications."

## 핵심 구성 요소
- **Graphiti**: time-aware knowledge graph engine. unstructured 대화 + structured 비즈니스 데이터를 합성해 historical relationship 유지.
- **Temporal reasoning**: enterprise 사용 사례의 cross-session information synthesis·장기 컨텍스트 유지에서 baseline 대비 정확도 최대 +18.5%, latency -90%.

## 벤치마크 결과
- DMR: 94.8% (MemGPT 93.4%).
- LongMemEval: +18.5% 정확도, -90% latency.

## 이 출처가 "오래된 기억의 판별"과 관련된 이유
Graphiti는 각 fact를 "시간 윈도우"와 함께 저장하고, 새로운 정보가 들어오면 자동으로 기존 fact를 무효화(invalidate)하면서 historical record는 보존한다. 즉 "이 사실이 아직 유효한가, superseded 되었는가"를 그래프 쿼리로 즉시 판별할 수 있다. "오래된 기억"의 핵심 정의는 "유효 기간이 지난 사실"이며, Graphiti가 이를 시간 인지로 모델링한 가장 대표적인 OSS 구현이다.
