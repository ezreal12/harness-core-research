---
url: https://arxiv.org/abs/2406.11695
title: Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs (MIPROv2)
fetched_at: 2026-08-31
source_type: arxiv
relevance: harness-auto-optimization
authors: Krista Opsahl-Ong, Michael J Ryan, Josh Purtell, David Broman, Christopher Potts, Matei Zaharia, Omar Khattab
year: 2024
venue: EMNLP 2024
---

# Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs (MIPROv2)

arXiv:2406.11695 (cs)

\[Submitted on 17 Jun 2024 (v1), last revised 6 Oct 2024 (this version, v2)\]

EMNLP 2024

Authors: Krista Opsahl-Ong, Michael J Ryan, Josh Purtell, David Broman, Christopher Potts, Matei Zaharia, Omar Khattab

> Abstract:Language Model Programs, i.e. sophisticated pipelines of modular language model (LM) calls, are increasingly advancing NLP tasks, but they require crafting prompts that are jointly effective for all modules. We study prompt optimization for LM programs, i.e. how to update these prompts to maximize a downstream metric without access to module-level labels or gradients. To make this tractable, we factorize our problem into optimizing the free-form instructions and few-shot demonstrations of every module and introduce several strategies to craft task-grounded instructions and navigate credit assignment across modules. Our strategies include (i) program- and data-aware techniques for proposing effective instructions, (ii) a stochastic mini-batch evaluation function for learning a surrogate model of our objective, and (iii) a meta-optimization procedure in which we refine how LMs construct proposals over time. Using these insights we develop MIPRO, a novel algorithm for optimizing LM programs. MIPRO outperforms baseline optimizers on five of seven diverse multi-stage LM programs using a best-in-class open-source model (Llama-3-8B), by as high as 13% accuracy. We have released our new optimizers and benchmark in DSPy at [this http URL](http://dspy.ai).

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "하네스 구성 자동 최적화"과 관련된 이유

MIPROv2는 **모듈러 LM 프로그램에서 각 모듈의 instruction과 few-shot 예시를 동시에 자동 최적화**한다. 모듈 단위 라벨이나 그래디언트 없이 다운스트림 메트릭만으로 학습하며, 제안-평가-메타최적화 루프를 통해 credit assignment를 해결한다. 7개 다단계 LM 프로그램 중 5개에서 베이스라인 대비 최대 13% 정확도 향상을 보였고, DSPy의 표준 optimizer로 채택됐다. 하네스가 모듈러 컴포넌트로 구성될 때 그 구성을 자동으로 튜닝하는 표준 도구다.
