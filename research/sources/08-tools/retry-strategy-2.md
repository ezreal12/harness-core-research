---
url: https://arxiv.org/abs/2303.17651
title: Self-Refine: Iterative Refinement with Self-Feedback
fetched_at: 2026-08-31
source_type: arxiv
relevance: retry-strategy
authors: Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe, Uri Alon, Nouha Dziri, Shrimai Prabhumoye, Yiming Yang, Shashank Gupta, Bodhisattwa Prasad Majumder, Katherine Hermann, Sean Welleck, Amir Yazdanbakhsh, Peter Clark
year: 2023
venue: NeurIPS 2023
---

# Self-Refine: Iterative Refinement with Self-Feedback

Like humans, large language models (LLMs) do not always generate the best output on their first try. Motivated by how humans refine their written text, we introduce **Self-Refine**, an approach for improving initial outputs from LLMs through **iterative feedback and refinement**. The main idea is to generate an initial output using an LLM; then, the same LLM provides feedback for its output and uses it to refine itself, iteratively.

Self-Refine does not require any supervised training data, additional training, or reinforcement learning, and instead uses a single LLM as the **generator, refiner, and feedback provider**. We evaluate Self-Refine across 7 diverse tasks, ranging from dialog response generation to mathematical reasoning, using state-of-the-art (GPT-3.5, ChatGPT, and GPT-4) LLMs. Across all evaluated tasks, outputs generated with Self-Refine are preferred by humans and automatic metrics over those generated with the same LLM using conventional one-step generation, **improving by ~20% absolute on average in task performance**. Our work demonstrates that even state-of-the-art LLMs like GPT-4 can be further improved at test time using our simple, standalone approach.

Comments: Code, data, and demo at https://selfrefine.info/

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

Submitted 30 Mar 2023 (v1), last revised 25 May 2023 (v2). arXiv:2303.17651. DOI: 10.48550/arXiv.2303.17651

## 이 출처가 "실패 원인별 재시도 전략"과 관련된 이유

Self-Refine은 **동일 LLM이 generator → feedback provider → refiner의 3역할을 번갈아 수행하는 단일 모델 자기교정 루프**다. 핵심은 "실패 원인을 별도 모델 없이 LLM의 자기 평가로 식별 → 그에 맞는 refinement prompt로 재생성"하는 패턴이다. 7개 태스크 평균 20% 절대 성능 향상을 보였고, "test-time에서 추가 학습 없이 retry만으로 품질을 끌어올릴 수 있음"을 입증했다. 이는 **"실패의 원인이 자기 출력의 결함일 때"의 retry 전략** — 즉 외부 검증자가 없는 환경에서 LLM 자체 비판만으로 재시도하는 대표 기법이다. Reflexion이 외부 환경 피드백에 의존하는 것과 대비된다.
