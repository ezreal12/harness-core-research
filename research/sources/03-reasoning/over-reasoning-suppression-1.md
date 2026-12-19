---
url: https://arxiv.org/abs/2412.21187
title: Do NOT Think That Much for 2+3=? On the Overthinking of o1-Like LLMs
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-reasoning-suppression
authors: Xingyu Chen, Jiahao Xu, Tian Liang, Zhiwei He, Jianhui Pang, Dian Yu, Linfeng Song, Qiuzhi Liu, Mengfei Zhou, Zhuosheng Zhang, Rui Wang, Zhaopeng Tu, Haitao Mi, Dong Yu
year: 2024
venue: arXiv preprint (v2: Feb 2025)
---

# Do NOT Think That Much for 2+3=? On the Overthinking of o1-Like LLMs

[arXiv:2412.21187](https://arxiv.org/abs/2412.21187) (cs.CL)

Submitted on 30 Dec 2024 (v1), last revised 1 Feb 2025 (v2). Notes: Updated with DeepSeek-R1 results; all conclusions still hold.

## Abstract

The remarkable performance of models like the OpenAI o1 can be attributed to their ability to emulate human-like long-time thinking during inference. These models employ extended chain-of-thought (CoT) processes, exploring multiple strategies to enhance problem-solving capabilities. However, a critical question remains: How to intelligently and efficiently scale computational resources during testing. This paper presents the first comprehensive study on the prevalent issue of overthinking in these models, where excessive computational resources are allocated for simple problems with minimal benefit. We introduce novel efficiency metrics from both outcome and process perspectives to evaluate the rational use of computational resources by o1-like models. Using a self-training paradigm, we propose strategies to mitigate overthinking, streamlining reasoning processes without compromising accuracy. Experimental results show that our approach successfully reduces computational overhead while preserving model performance across a range of testsets with varying difficulty levels, such as GSM8K, MATH500, GPQA, and AIME.

## 이 출처가 "과추론·반복 억제"과 관련된 이유
"2+3=?" 같은 단순 문제에도 o1 계열 모델이 수천 토큰을 쓰며 정확도는 그대로인 overthinking 현상을 GSM8K·MATH500·GPQA·AIME에서 체계적으로 측정했다. 결과/과정 양면의 효율 지표와 self-training 기반 억제 기법을 제시해 03.04의 기준 논문으로 자리잡았다.
