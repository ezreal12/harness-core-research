---
url: https://arxiv.org/abs/2310.01798
title: Large Language Models Cannot Self-Correct Reasoning Yet
fetched_at: 2026-08-31
source_type: arxiv
relevance: group-error-suppression
authors: Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying Song, Denny Zhou
year: 2023
venue: ICLR 2024 (arXiv last revised Mar 2024)
---

# Large Language Models Cannot Self-Correct Reasoning Yet

Large Language Models (LLMs) have emerged as a groundbreaking technology with their unparalleled text generation capabilities across various applications. Nevertheless, concerns persist regarding the accuracy and appropriateness of their generated content. A contemporary methodology, self-correction, has been proposed as a remedy to these issues. Building upon this premise, this paper critically examines the role and efficacy of self-correction within LLMs, shedding light on its true potential and limitations. Central to our investigation is the notion of intrinsic self-correction, whereby an LLM attempts to correct its initial responses based solely on its inherent capabilities, without the crutch of external feedback. In the context of reasoning, our research indicates that LLMs struggle to self-correct their responses without external feedback, and at times, their performance even degrades after self-correction.

## 이 출처가 "집단 오류 억제"와 관련된 이유
이 논문은 LLM이 외부 피드백 없이 자기 답변을 자가 수정하면 추론 정확도가 오히려 떨어질 수 있음을 보인다. 이는 12.05 집단 오류 억제에서 "왜 단일 LLM의 자가 반성만으로는 부족하고, 외부 에이전트(또는 다원적 다수 에이전트)의 상호 견제가 필요한가"를 실증적으로 정당화하는 핵심 논문이다. 집단 오류 억제 기법(MAD, Self-Refine+Critic 등)이 등장하게 된 동기를 직접 설명한다.
