---
url: https://arxiv.org/abs/2308.10144
title: ExpeL: LLM Agents Are Experiential Learners
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-improvement
authors: Andrew Zhao, Daniel Huang, Quentin Xu, Matthieu Lin, Yong-Jin Liu, Gao Huang
year: 2023
venue: AAAI-24
---

# ExpeL: LLM Agents Are Experiential Learners

arXiv:2308.10144 (cs)

\[Submitted on 20 Aug 2023 (v1), last revised 20 Dec 2024 (this version, v3)\]

Accepted by the 38th Annual AAAI Conference on Artificial Intelligence (AAAI-24)

Authors: Andrew Zhao, Daniel Huang, Quentin Xu, Matthieu Lin, Yong-Jin Liu, Gao Huang

> Abstract:The recent surge in research interest in applying large language models (LLMs) to decision-making tasks has flourished by leveraging the extensive world knowledge embedded in LLMs. While there is a growing demand to tailor LLMs for custom decision-making tasks, finetuning them for specific tasks is resource-intensive and may diminish the model's generalization capabilities. Moreover, state-of-the-art language models like GPT-4 and Claude are primarily accessible through API calls, with their parametric weights remaining proprietary and unavailable to the public. This scenario emphasizes the growing need for new methodologies that allow learning from agent experiences without requiring parametric updates. To address these problems, we introduce the Experiential Learning (ExpeL) agent. Our agent autonomously gathers experiences and extracts knowledge using natural language from a collection of training tasks. At inference, the agent recalls its extracted insights and past experiences to make informed decisions. Our empirical results highlight the robust learning efficacy of the ExpeL agent, indicating a consistent enhancement in its performance as it accumulates experiences. We further explore the emerging capabilities and transfer learning potential of the ExpeL agent through qualitative observations and additional experiments.

Subjects: Machine Learning (cs.LG); Artificial Intelligence (cs.AI); Computation and Language (cs.CL)

## 이 출처가 "실행 경험으로부터 개선"과 관련된 이유

ExpeL은 API 기반 폐쇄형 LLM(GPT-4, Claude 등)을 파라미터 업데이트 없이 **자연어로 경험을 축적하고 회상**하도록 설계된 experiential learning 에이전트다. 학습 단계에서 수집한 trajectory들을 자연어 통찰(insight)로 추출해 메모리에 저장하고, 추론 단계에서 이를 회상해 의사결정에 활용한다. 하네스가 외부 fine-tuning 없이 in-context 경험만으로 성능을 끌어올리는 구조를 직접 구현한 사례로, 학습 카테고리에서 가장 자주 인용되는 reference다.
