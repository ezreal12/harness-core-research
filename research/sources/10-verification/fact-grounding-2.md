---
url: https://arxiv.org/abs/2309.15217
title: Ragas: Automated Evaluation of Retrieval Augmented Generation
fetched_at: 2026-08-31
source_type: arxiv
relevance: fact-grounding
authors: Shahul Es, Jithin James, Luis Espinosa-Anke, Steven Schockaert
year: 2023
venue: arXiv preprint (last revised 28 Apr 2025)
---

# Ragas: Automated Evaluation of Retrieval Augmented Generation

## Abstract

We introduce Ragas (Retrieval Augmented Generation Assessment), a framework for reference-free evaluation of Retrieval Augmented Generation (RAG) pipelines. RAG systems are composed of a retrieval and an LLM based generation module, and provide LLMs with knowledge from a reference textual database, which enables them to act as a natural language layer between a user and textual databases, reducing the risk of hallucinations. Evaluating RAG architectures is, however, challenging because there are several dimensions to consider: the ability of the retrieval system to identify relevant and focused context passages, the ability of the LLM to exploit such passages in a faithful way, or the quality of the generation itself. With Ragas, we put forward a suite of metrics which can be used to evaluate these different dimensions without having to rely on ground truth human annotations. We posit that such a framework can crucially contribute to faster evaluation cycles of RAG architectures, which is especially important given the fast adoption of LLMs.

## Comments

Reference-free (not tied to having ground truth available) evaluation framework for retrieval agumented generation

## Subjects

Computation and Language (cs.CL)

## Submission History

- [v1] Tue, 26 Sep 2023 19:23:54 UTC (7,261 KB)
- [v2] Mon, 28 Apr 2025 05:09:12 UTC (7,261 KB)

## DOI

https://doi.org/10.48550/arXiv.2309.15217

## 이 출처가 "사실과 근거 확인"과 관련된 이유
Ragas는 RAG 시스템이 검색한 컨텍스트 문서에 대해 생성한 답변이 얼마나 충실하게(grounded) 근거를 두는지 측정하는 핵심 메트릭(faithfulness, answer relevancy, context precision/recall)을 정의한다. "근거 기반 사실 확인"의 사실상 표준 평가 프레임워크로, 에이전트가 답변-근거 일치를 자동 측정해 hallucination을 검출할 때 직접 사용된다.
