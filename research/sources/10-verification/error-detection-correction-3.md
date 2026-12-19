---
url: https://arxiv.org/abs/2308.03188
title: Automatically Correcting Large Language Models: Surveying the landscape of diverse self-correction strategies
fetched_at: 2026-08-31
source_type: arxiv
relevance: error-detection-correction
authors: Liangming Pan, Michael Saxon, Wenda Xu, Deepak Nathani, Xinyi Wang, William Yang Wang
year: 2023
venue: arXiv preprint (Survey, "Work in Progress, Version 2")
---

# Automatically Correcting Large Language Models: Surveying the landscape of diverse self-correction strategies

## Abstract

Large language models (LLMs) have demonstrated remarkable performance across a wide array of NLP tasks. However, their efficacy is undermined by undesired and inconsistent behaviors, including hallucination, unfaithful reasoning, and toxic content. A promising approach to rectify these flaws is self-correction, where the LLM itself is prompted or guided to fix problems in its own output. Techniques leveraging automated feedback -- either produced by the LLM itself or some external system -- are of particular interest as they are a promising way to make LLM-based solutions more practical and deployable with minimal human feedback. This paper presents a comprehensive review of this emerging class of techniques. We analyze and taxonomize a wide array of recent work utilizing these strategies, including training-time, generation-time, and post-hoc correction. We also summarize the major applications of this strategy and conclude by discussing future directions and challenges.

## Comments

Work in Progress. Version 2

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## Submission History

- [v1] Sun, 6 Aug 2023 18:38:52 UTC (1,032 KB)
- [v2] Wed, 30 Aug 2023 03:47:34 UTC (1,039 KB)

## DOI

https://doi.org/10.48550/arXiv.2308.03188

## 이 출처가 "오류 탐지와 자기수정"과 관련된 이유
self-correction 전략을 (1) training-time, (2) generation-time, (3) post-hoc correction으로 분류하는 표준 taxonomy를 제공하는 survey. 에이전트 자기수정 메커니즘을 설계할 때 어떤 단계에서 어떤 종류의 자기수정이 가능한지 매핑하는 출발점이며, hallucination/추론 오류/유해 출력 같은 결함을 자동 피드백 루프로 보정하는 기법 카탈로그를 한 번에 제공한다.
