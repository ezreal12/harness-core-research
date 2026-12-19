---
url: https://arxiv.org/abs/2406.01574
title: "MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark"
fetched_at: 2026-08-31
source_type: arxiv
relevance: task-difficulty-estimation
authors: Yubo Wang, Xueguang Ma, Ge Zhang, Yuansheng Ni, Abhranil Chandra, Shiguang Guo, Weiming Ren, Aaran Arulraj, Xuan He, Ziyan Jiang, Tianle Li, Max Ku, Kai Wang, Alex Zhuang, Rongqi Fan, Xiang Yue, Wenhu Chen
year: 2024
venue: NeurIPS 2024 Track Datasets and Benchmarks (Spotlight)
---

# MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark

\[Submitted on 3 Jun 2024, last revised 6 Nov 2024 (v6)\]

**arXiv:2406.01574** (cs.CL)

**Authors:** Yubo Wang, Xueguang Ma, Ge Zhang, Yuansheng Ni, Abhranil Chandra, Shiguang Guo, Weiming Ren, Aaran Arulraj, Xuan He, Ziyan Jiang, Tianle Li, Max Ku, Kai Wang, Alex Zhuang, Rongqi Fan, Xiang Yue, Wenhu Chen

## Abstract

In the age of large-scale language models, benchmarks like the Massive Multitask Language Understanding (MMLU) have been pivotal in pushing the boundaries of what AI can achieve in language comprehension and reasoning across diverse domains. However, as models continue to improve, their performance on these benchmarks has begun to plateau, making it increasingly difficult to discern differences in model capabilities. This paper introduces MMLU-Pro, an enhanced dataset designed to extend the mostly knowledge-driven MMLU benchmark by integrating more challenging, reasoning-focused questions and expanding the choice set from four to ten options. Additionally, MMLU-Pro eliminates the trivial and noisy questions in MMLU. Our experimental results show that MMLU-Pro not only raises the challenge, causing a significant drop in accuracy by 16% to 33% compared to MMLU but also demonstrates greater stability under varying prompts. With 24 different prompt styles tested, the sensitivity of model scores to prompt variations decreased from 4-5% in MMLU to just 2% in MMLU-Pro. Additionally, we found that models utilizing Chain of Thought (CoT) reasoning achieved better performance on MMLU-Pro compared to direct answering, which is in stark contrast to the findings on the original MMLU, indicating that MMLU-Pro includes more complex reasoning questions. Our assessments confirm that MMLU-Pro is a more discriminative benchmark to better track progress in the field.

## Subjects

Computation and Language (cs.CL)

## 이 출처가 "작업 난이도 추정"과 관련된 이유

MMLU-Pro는 기존 MMLU에 비해 난이도를 의도적으로 끌어올려 (선택지 4→10, 추론 강조, 사소한 문제 제거) 작업 난이도가 모델 성능에 미치는 영향을 분석한 벤치마크이다. 프롬프트 변동에 따른 정확도 변동(민감도)을 정량적으로 측정해 난이도 표준화의 노이즈까지 함께 보고한다. 작업 난이도를 객관적이고 안정적으로 측정하려는 표준화 시도의 사례다.
