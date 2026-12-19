---
url: https://arxiv.org/abs/2310.01798
title: Large Language Models Cannot Self-Correct Reasoning Yet
fetched_at: 2026-08-31
source_type: arxiv
relevance: failure-pattern-accumulation
authors: Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying Song, Denny Zhou
year: 2023
venue: ICLR 2024
---

# Large Language Models Cannot Self-Correct Reasoning Yet

arXiv:2310.01798 (cs)

\[Submitted on 3 Oct 2023 (v1), last revised 14 Mar 2024 (this version, v2)\]

ICLR 2024

Authors: Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying Song, Denny Zhou

> Abstract:Large Language Models (LLMs) have emerged as a groundbreaking technology with their unparalleled text generation capabilities across various applications. Nevertheless, concerns persist regarding the accuracy and appropriateness of their generated content. A contemporary methodology, self-correction, has been proposed as a remedy to these issues. Building upon this premise, this paper critically examines the role and efficacy of self-correction within LLMs, shedding light on its true potential and limitations. Central to our investigation is the notion of intrinsic self-correction, whereby an LLM attempts to correct its initial responses based solely on its inherent capabilities, without the crutch of external feedback. In the context of reasoning, our research indicates that LLMs struggle to self-correct their responses without external feedback, and at times, their performance even degrades after self-correction. Drawing from these insights, we offer suggestions for future research and practical applications in this field.

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## 이 출처가 "실패 패턴의 축적"과 관련된 이유

이 연구는 LLM이 **외부 피드백 없이 자신의 추론을 스스로 교정하려는 시도 자체가 실패 패턴을 더 강화할 수 있다**는 점을 실험적으로 보였다. self-correction에 대한 self-refine 류 작업이 흔히 가정하는 "내부 성찰이 곧 개선"이라는 전제가 추론 영역에서는 성립하지 않을 수 있음을 지적한다. 결과적으로 하네스가 실패 패턴을 축적·재사용할 때, 단순히 같은 모델에 자기교정을 맡기는 구조로는 한계가 있음을 시사하는 중요한 반증 자료다.
