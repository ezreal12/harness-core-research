---
url: https://arxiv.org/abs/2604.01413
title: Adaptive Stopping for Multi-Turn LLM Reasoning
fetched_at: 2026-08-31
source_type: arxiv
relevance: stopping-criterion
authors: Xiaofan Zhou, Huy Nguyen, Bo Yu, Chenxi Liu, Lu Cheng
year: 2026
venue: arXiv preprint (v3: Aug 2026)
---

# Adaptive Stopping for Multi-Turn LLM Reasoning

[arXiv:2604.01413](https://arxiv.org/abs/2604.01413) (cs.CL)

Submitted on 1 Apr 2026 (v1), last revised 14 Aug 2026 (v3).

## Abstract

Large Language Models (LLMs) increasingly rely on multi-turn reasoning and interaction, such as adaptive retrieval-augmented generation (RAG) and ReAct-style agents, to answer difficult questions. These methods improve accuracy by iteratively retrieving information, reasoning, or acting, but introduce a key challenge: When should the model stop? Existing approaches rely on heuristic stopping rules or fixed turn budgets and provide no formal guarantees that the final prediction still contains the correct answer. This limitation is particularly problematic in high-stakes domains such as finance and healthcare, where unnecessary turns increase cost and latency, while stopping too early risks incorrect decisions. Conformal prediction (CP) provides formal coverage guarantees, but existing LLM-CP methods only apply to a single model output and cannot handle multi-turn pipelines with adaptive stopping. To address this gap, we propose Multi-Turn Language Models with Conformal Prediction (MiCP), the first CP framework for multi-turn reasoning. MiCP allocates different error budgets across turns, enabling the model to stop early while maintaining an overall coverage guarantee. We demonstrate MiCP on adaptive RAG and ReAct, where it achieves the target coverage on both single-hop and multi-hop question answering benchmarks while reducing the number of turns, inference cost, and prediction set size.

## 이 출처가 "중단·완료 시점 판단"과 관련된 이유
ReAct·adaptive RAG처럼 매 턴이 도구 호출/추론을 끼고 돌아오는 multi-turn 파이프라인에서 "언제 멈출지"를 턴별 error budget을 분배하는 conformal prediction(MiCP)으로 정형 보장한다. heuristic 종료 규칙이나 고정 턴 budget이 갖는 보장 부재 문제를 직접 다룬 03.05의 핵심 사례다.
