---
url: https://arxiv.org/abs/2310.01798
title: Large Language Models Cannot Self-Correct Reasoning Yet
fetched_at: 2026-08-31
source_type: arxiv
relevance: error-detection-correction
authors: Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying Song, Denny Zhou
year: 2023
venue: ICLR 2024
---

# Large Language Models Cannot Self-Correct Reasoning Yet

## Abstract

Large Language Models (LLMs) have emerged as a groundbreaking technology with their unparalleled text generation capabilities across various applications. Nevertheless, concerns persist regarding the accuracy and appropriateness of their generated content. A contemporary methodology, self-correction, has been proposed as a remedy to these issues. Building upon this premise, this paper critically examines the role and efficacy of self-correction within LLMs, shedding light on its true potential and limitations. Central to our investigation is the notion of intrinsic self-correction, whereby an LLM attempts to correct its initial responses based solely on its inherent capabilities, without the crutch of external feedback. In the context of reasoning, our research indicates that LLMs struggle to self-correct their responses without external feedback, and at times, their performance even degrades after self-correction. Drawing from these insights, we offer suggestions for future research and practical applications in this field.

## Comments

ICLR 2024

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## Submission History

- [v1] Tue, 3 Oct 2023 04:56:12 UTC (129 KB)
- [v2] Thu, 14 Mar 2024 04:27:52 UTC (137 KB)

## DOI

https://doi.org/10.48550/arXiv.2310.01798

## 이 출처가 "오류 탐지와 자기수정"과 관련된 이유
intrinsic 자기수정(self-correction)이 외부 피드백 없이 LLM 단독으로는 reasoning에서 오히려 성능을 떨어뜨릴 수 있음을 보여주는 결정적 반증 연구다. Self-Refine/Reflexion 같은 기법이 효과적으로 작동하려면 외부 검증자나 도구 같은 외부 피드백 채널이 필수라는 점을 명확히 하기 때문에, 자기수정 파이프라인을 설계할 때 "외부 검증 루프를 명시적으로 분리"해야 한다는 핵심 설계 원칙을 제공한다.
