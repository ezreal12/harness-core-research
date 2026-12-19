---
url: https://arxiv.org/abs/2306.05685
title: Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena
fetched_at: 2026-08-31
source_type: arxiv
relevance: verifier-design
authors: Lianmin Zheng, Wei-Lin Chiang, Ying Sheng, Siyuan Zhuang, Zhanghao Wu, Yonghao Zhuang, Zi Lin, Zhuohan Li, Dacheng Li, Eric P. Xing, Hao Zhang, Joseph E. Gonzalez, Ion Stoica
year: 2023
venue: NeurIPS 2023 Datasets and Benchmarks Track
---

# Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena

## Abstract

Evaluating large language model (LLM) based chat assistants is challenging due to their broad capabilities and the inadequacy of existing benchmarks in measuring human preferences. To address this, we explore using strong LLMs as judges to evaluate these models on more open-ended questions. We examine the usage and limitations of LLM-as-a-judge, including position, verbosity, and self-enhancement biases, as well as limited reasoning ability, and propose solutions to mitigate some of them. We then verify the agreement between LLM judges and human preferences by introducing two benchmarks: MT-bench, a multi-turn question set; and Chatbot Arena, a crowdsourced battle platform. Our results reveal that strong LLM judges like GPT-4 can match both controlled and crowdsourced human preferences well, achieving over 80% agreement, the same level of agreement between humans. Hence, LLM-as-a-judge is a scalable and explainable way to approximate human preferences, which are otherwise very expensive to obtain. Additionally, we show our benchmark and traditional benchmarks complement each other by evaluating several variants of LLaMA and Vicuna. The MT-bench questions, 3K expert votes, and 30K conversations with human preferences are publicly available at https://github.com/lm-sys/FastChat/tree/main/fastchat/llm_judge.

## Comments

NeurIPS 2023 Datasets and Benchmarks Track

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## Submission History

- [v1] Fri, 9 Jun 2023 05:55:52 UTC (1,667 KB)
- [v2] Wed, 12 Jul 2023 01:42:45 UTC (1,708 KB)
- [v3] Sun, 15 Oct 2023 06:42:51 UTC (1,914 KB)
- [v4] Sun, 24 Dec 2023 02:01:34 UTC (1,711 KB)

## DOI

https://doi.org/10.48550/arXiv.2306.05685

## 이 출처가 "독립 검증자 설계"와 관련된 이유
MT-Bench과 Chatbot Arena의 표준화 논문으로, 강한 LLM(GPT-4)이 인간 평가자와 80% 이상 일치하면서 LLM-as-a-Judge 패턴이 인간 선호도를 scalable하게 근사함을 보였다. 동시에 position bias, verbosity bias, self-enhancement bias 등 "독립 검증자"를 설계할 때 반드시 보정해야 할 알려진 결함과 그 mitigation 방법(평균 위치 swap, 간결 프롬프트 등)을 정리한다.
