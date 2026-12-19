---
url: https://arxiv.org/abs/2406.16008
title: Found in the Middle: Calibrating Positional Attention Bias Improves Long Context Utilization
fetched_at: 2026-08-31
source_type: arxiv
relevance: info-ordering
authors: Cheng-Yu Hsieh, Yung-Sung Chuang, Chun-Liang Li, Zifeng Wang, Long T. Le, Abhishek Kumar, James Glass, Alexander Ratner, Chen-Yu Lee, Ranjay Krishna, Tomas Pfister
year: 2024
venue: ACL Findings 2024
---

# Found in the Middle: Calibrating Positional Attention Bias Improves Long Context Utilization

Large language models (LLMs), even when specifically trained to process long input contexts, struggle to capture relevant information located in the middle of their input. This phenomenon has been known as the lost-in-the-middle problem. In this work, we make three contributions. First, we set out to understand the factors that cause this phenomenon. In doing so, we establish a connection between lost-in-the-middle to LLMs' intrinsic attention bias: LLMs exhibit a U-shaped attention bias where the tokens at the beginning and at the end of its input receive higher attention, regardless of their relevance. Second, we mitigate this positional bias through a calibration mechanism, found-in-the-middle, that allows the model to attend to contexts faithfully according to their relevance, even though when they are in the middle. Third, we show found-in-the-middle not only achieves better performance in locating relevant information within a long context, but also eventually leads to improved retrieval-augmented generation (RAG) performance across various tasks, outperforming existing methods by up to 15 percentage points. These findings open up future directions in understanding LLM attention bias and its potential consequences.

Comments: ACL Findings 2024

## 이 출처가 "정보 배치 순서"와 관련된 이유
이 논문은 lost-in-the-middle 원인을 LLM의 U자형 intrinsic attention bias로 진단하고, calibration 단계로 positional bias를 보정해 중간 위치 정보를 정확히 활용하도록 한다. "정보 배치 순서" 문제에 대한 직접적 해결책을 제시.
