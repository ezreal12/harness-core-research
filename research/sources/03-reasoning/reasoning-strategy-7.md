---
url: https://arxiv.org/abs/2410.18982
title: O1 Replication Journey: A Strategic Progress Report -- Part 1
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Yiwei Qin, Xuefeng Li, Haoyang Zou, Yixiu Liu, Shijie Xia, Zhen Huang, Yixin Ye, Weizhe Yuan, Hector Liu, Yuanzhi Li, Pengfei Liu
year: 2024
venue: arXiv preprint
---

# O1 Replication Journey: A Strategic Progress Report -- Part 1

[arXiv:2410.18982](https://arxiv.org/abs/2410.18982) (cs.AI)

Submitted on 8 Oct 2024.

## Abstract

This paper introduces a pioneering approach to artificial intelligence research, embodied in our O1 Replication Journey. In response to the announcement of OpenAI's groundbreaking O1 model, we embark on a transparent, real-time exploration to replicate its capabilities while reimagining the process of conducting and communicating AI research. Our methodology addresses critical challenges in modern AI research, including the insularity of prolonged team-based projects, delayed information sharing, and the lack of recognition for diverse contributions. By providing comprehensive, real-time documentation of our replication efforts, including both successes and failures, we aim to foster open science, accelerate collective advancement, and lay the groundwork for AI-driven scientific discovery. Our research progress report diverges significantly from traditional research papers, offering continuous updates, full process transparency, and active community engagement throughout the research journey. Technologically, we proposed the journey learning paradigm, which encourages models to learn not just shortcuts, but the complete exploration process, including trial and error, reflection, and backtracking. With only 327 training samples and without any additional tricks, journey learning outperformed conventional supervised learning by over 8% on the MATH dataset, demonstrating its extremely powerful potential. We believe this to be the most crucial component of O1 technology that we have successfully decoded. We share valuable resources including technical hypotheses and insights, cognitive exploration maps, custom-developed tools, etc at https://github.com/GAIR-NLP/O1-Journey

## 이 출처가 "추론 방식 선택"과 관련된 이유
OpenAI o1 이후 등장한 "긴 hidden CoT + 길고反思하는 사고" 학습 패러다임을 327개 샘플로 부분 재현한 journey learning 결과를 제시한다. 추론 방식 선택에서 "단순 CoT vs o1-style long thought"을 가르는 핵심 사례이며, 이후 03.02(추론 예산)·03.04(과추론)·03.05(중단 시점) 논쟁(s7, s14, s15)을 촉발한 기준 사건이다.
