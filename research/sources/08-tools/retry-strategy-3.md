---
url: https://gorilla.cs.berkeley.edu/blogs/3_retriever_aware_training.html
title: RAT (Retrieval Aware Training): Are LLMs memorizing or understanding?
fetched_at: 2026-08-31
source_type: blog
relevance: retry-strategy
authors: Qijing Huang (UC Berkeley Gorilla Project)
year: 2023
venue: Gorilla Project Blog (2023-10-04)
---

# RAT (Retrieval Aware Training): Are LLMs memorizing or understanding?

Pretrained Language Models (LLMs) need instruction tuning to better align with human incentives. However, traditional instruction tuning has limitations regarding **adaptability, dependency on the in-context examples, and the potential to hallucinate**.

## Drawbacks of Traditional Instruction Tuning

- **Limited Adaptability**: Traditional LLMs may struggle when faced with real-time changes or updates in the information (e.g., API documentation).
- **Dependence on In-Context Learning**: Without ability to pivot based on fresh or updated data, the model might produce outdated or inaccurate outputs.
- **Potential for Hallucination**: Traditional tuning methods have been known to exacerbate hallucination.

## Embracing Retriever-Aware Training

RAT appends additional supporting documentation to the user's prompt: "Use this API documentation for reference: <doc>". The goal is to teach the LLM to utilize supporting documents to generate a more informed answer.

## Retry-with-Retrieval 패턴

Gorilla는 zero-shot 또는 retrieval 모드로 동작한다:
- **Zero-shot**: 사용자 프롬프트를 그대로 Gorilla에 전달 → API 호출 반환
- **Retrieval**: retriever가 APIZoo에서 최신 API doc을 검색 → "Use this API documentation for reference:" 프리픽스와 함께 Gorilla에 전달

AWS API만 하루에 **31번 수정**된다. 즉 호출 결과가 stale이거나 실패했을 때, **retriever로 최신 문서를 다시 가져와 동일 호출을 재생성**하는 retry 패턴이 자연스럽게 발생한다.

## A Free Lunch for RAT?

> "the accuracy of the retriever is not good enough. In other words, the recall for the retriever has become a bottleneck"

balancing between the recall of the retriever and the frequency of updating LLMs is a choice to make. 잘못된 doc이 retrieve되면 모델이 혼란에 빠진다 — **retry의 품질이 retriever 품질에 종속**됨을 명시.

## 이 출처가 "실패 원인별 재시도 전략"과 관련된 이유

RAT는 **"호출 결과가 기대와 다를 때 / API doc이 바뀌었을 때"의 retry 전략**으로, "retriever로 최신 doc을 다시 가져와 재생성"하는 패턴을 제시한다. AWS API가 하루 31번 바뀌는 사례는 **retry의 trigger가 단순 실패뿐 아니라 doc staleness일 수 있음**을 보여준다. 또한 retriever recall이 retry 품질의 bottleneck임을 명시적으로 분석해, **retry 전략의 한계와 그것이 다음 단계(retriever 품질 개선)에 미치는 영향**을 함께 다룬다. 이 글은 "문서 변화가 빠른 도구 환경에서의 retry"라는 구체적 시나리오에 대한 답이다.
