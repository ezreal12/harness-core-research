---
url: https://arxiv.org/abs/2308.10144
title: "ExpeL: LLM Agents Are Experiential Learners"
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-reuse
authors: ["Andrew Zhao", "Daniel Huang", "Quentin Xu", "Matthieu Lin", "Yong-Jin Liu", "Gao Huang"]
year: 2024
venue: AAAI-24 (v3 2024-12-20, originally 2023-08-20)
---

# ExpeL: LLM Agents Are Experiential Learners

**arXiv:2308.10144 (cs.LG, cs.AI, cs.CL), AAAI-24**

## Abstract (verbatim)
"The recent surge in research interest in applying large language models (LLMs) to decision-making tasks has flourished by leveraging the extensive world knowledge embedded in LLMs. While there is a growing demand to tailor LLMs for custom decision-making tasks, finetuning them for specific tasks is resource-intensive and may diminish the model's generalization capabilities. Moreover, state-of-the-art language models like GPT-4 and Claude are primarily accessible through API calls, with their parametric weights remaining proprietary and unavailable to the public. This scenario emphasizes the growing need for new methodologies that allow learning from agent experiences without requiring parametric updates. To address these problems, we introduce the **Experiential Learning (ExpeL) agent**. Our agent autonomously gathers experiences and extracts knowledge using natural language from a collection of training tasks. At inference, the agent recalls its extracted insights and past experiences to make informed decisions. Our empirical results highlight the robust learning efficacy of the ExpeL agent, indicating a consistent enhancement in its performance as it accumulates experiences. We further explore the emerging capabilities and transfer learning potential of the ExpeL agent through qualitative observations and additional experiments."

## 핵심 메커니즘
1. **Collect experiences**: training task 컬렉션에서 trajectory 수집.
2. **Extract insights**: 자연어로 지식 추출 (NLP-based insights).
3. **Recall at inference**: 새 task가 주어지면 추출한 insight + 과거 experience를 KNN으로 검색·활용.

## 차별점
- 파라미터 업데이트 없이 experience만으로 성능 향상.
- API 전용 모델(GPT-4/Claude)에 그대로 적용 가능.
- task 간 transfer learning 가능.

## 이 출처가 "경험의 재사용"과 관련된 이유
ExpeL은 "experience → insight (추상화된 지식) → 새 task에 재사용"이라는 3단 파이프라인을 정의한 최초의 experiential learning agent다. trajectory를 그대로 저장하는 것이 아니라 자연어로 insight를 추출해 메모리에 두므로, 추후 유사 task에 KNN으로 insight를 검색해 재사용한다. 즉 "성공/실패의 패턴을 어떻게 재사용 가능한 형태로 변환하고 검색할 것인가"의 표준 reference.
