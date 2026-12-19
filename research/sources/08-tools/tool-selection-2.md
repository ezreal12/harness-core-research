---
url: https://arxiv.org/abs/2304.08244
title: API-Bank: A Comprehensive Benchmark for Tool-Augmented LLMs
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-selection
authors: Minghao Li, Yingxiu Zhao, Bowen Yu, Feifan Song, Hangyu Li, Haiyang Yu, Zhoujun Li, Fei Huang, Yongbin Li
year: 2023
venue: EMNLP 2023
---

# API-Bank: A Comprehensive Benchmark for Tool-Augmented LLMs

Recent research has demonstrated that Large Language Models (LLMs) can enhance their capabilities by utilizing external tools. However, three pivotal questions remain unanswered: (1) How effective are current LLMs in utilizing tools? (2) How can we enhance LLMs' ability to utilize tools? (3) What obstacles need to be overcome to leverage tools? To address these questions, we introduce API-Bank, a groundbreaking benchmark, specifically designed for tool-augmented LLMs. For the first question, we develop a runnable evaluation system consisting of 73 API tools. We annotate 314 tool-use dialogues with 753 API calls to assess the existing LLMs' capabilities in planning, retrieving, and calling APIs. For the second question, we construct a comprehensive training set containing 1,888 tool-use dialogues from 2,138 APIs spanning 1,000 distinct domains. Using this dataset, we train Lynx, a tool-augmented LLM initialized from Alpaca. Experimental results demonstrate that GPT-3.5 exhibits improved tool utilization compared to GPT-3, while GPT-4 excels in planning. However, there is still significant potential for further improvement. Moreover, Lynx surpasses Alpaca's tool utilization performance by more than 26 pts and approaches the effectiveness of GPT-3.5. Through error analysis, we highlight the key challenges for future research in this field to answer the third question.

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

Submitted 14 Apr 2023 (v1), last revised 25 Oct 2023 (v2). arXiv:2304.08244. DOI: 10.48550/arXiv.2304.08244

## 이 출처가 "올바른 도구 선택"과 관련된 이유

API-Bank는 73개의 실제 도구를 대상으로 **planning, retrieving, calling** 세 단계로 분해해 평가하며, 특히 API 선택 단계에서의 오류(잘못된 도구 고르기, 도구 호출 순서 오류)를 정량적으로 측정한다. GPT-3.5→GPT-3 대비 개선폭과 GPT-4의 plan 능력 우위, Lynx(Alpaca 기반 파인튜닝 모델)와 GPT-3.5의 격차 등 "도구 선택 정확도" 자체를 비교한 벤치마크다. 1,000개 도메인 2,138개 API 학습셋은 selection 학습 데이터의 규모 상한을 정의했다.
