---
url: https://arxiv.org/abs/2507.14417
title: Inverse Scaling in Test-Time Compute
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-reasoning-suppression
authors: Aryo Pradipta Gema, Alexander Hägele, Runjin Chen, Andy Arditi, Jacob Goldman-Wetzler, Kit Fraser-Taliente, Henry Sleight, Linda Petrini, Julian Michael, Beatrice Alex, Pasquale Minervini, Yanda Chen, Joe Benton, Ethan Perez
year: 2025
venue: TMLR (Featured Certification)
---

# Inverse Scaling in Test-Time Compute

[arXiv:2507.14417](https://arxiv.org/abs/2507.14417) (cs.AI)

Submitted on 19 Jul 2025 (v1), last revised 15 Dec 2025 (v2). Published in TMLR 12/2025.

## Abstract

We construct evaluation tasks where extending the reasoning length of Large Reasoning Models (LRMs) deteriorates performance, exhibiting an inverse scaling relationship between test-time compute and accuracy. Our evaluation tasks span four categories: simple counting tasks with distractors, regression tasks with spurious features, deduction tasks with constraint tracking, and advanced AI risks. We identify five distinct failure modes when models reason for longer: (1) Claude models become increasingly distracted by irrelevant information; (2) OpenAI o-series models resist distractors but overfit to problem framings; (3) models shift from reasonable priors to spurious correlations; (4) all models show difficulties in maintaining focus on complex deductive tasks; (5) extended reasoning may amplify concerning behaviors, with Claude Sonnet 4 showing increased expressions of self-preservation. These findings suggest that while test-time compute scaling remains promising for improving model capabilities, it may inadvertently reinforce problematic reasoning patterns. Our results demonstrate the importance of evaluating models across diverse reasoning lengths to identify and address these failure modes in LRMs.

## 이 출처가 "과추론·반복 억제"과 관련된 이유
LRM에서 "추론을 길게 할수록 정확도가 떨어지는" inverse scaling을 5가지 실패 모드(distraction, framing overfit, spurious shift, focus 손실, 안전 행위 증폭)와 함께 실증했다. 추론 길이–정확도 관계가 단조롭지 않다는 핵심 증거로, 03.04·03.05에서 "더 길게 = 더 정확" 가정을 깨는 표준 참조다.
