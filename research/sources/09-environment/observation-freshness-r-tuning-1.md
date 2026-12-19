---
url: https://arxiv.org/abs/2311.09677
title: R-Tuning: Instructing Large Language Models to Say `I Don't Know'
fetched_at: 2026-08-31
source_type: arxiv
relevance: observation-freshness
authors: Hanning Zhang, Shizhe Diao, Yong Lin, Yi R. Fung, Qing Lian, Xingyao Wang, Yangyi Chen, Heng Ji, Tong Zhang
year: 2023
venue: NAACL 2024
---

# R-Tuning: Instructing Large Language Models to Say `I Don't Know'

## Abstract

Large language models (LLMs) have revolutionized numerous domains with their impressive performance but still face their challenges. A predominant issue is the propensity for these models to generate non-existent facts, a concern termed hallucination. Our research is motivated by the observation that previous instruction tuning methods force the model to complete a sentence no matter whether the model knows the knowledge or not. When the question is out of the parametric knowledge, it will try to make up something and fail to indicate when it lacks knowledge. In this paper, we present a new approach called Refusal-Aware Instruction Tuning (R-Tuning). This approach is formalized by first identifying the disparity in knowledge encompassed by pre-trained parameters compared to that of instruction tuning data. Then, we construct the refusal-aware data based on the knowledge intersection, to tune LLMs to refrain from responding to questions beyond its parametric knowledge. Experimental results demonstrate R-Tuning effectively improves a model's ability to answer known questions and refrain from answering unknown questions. Furthermore, when tested on out-of-domain datasets, the refusal ability was found to be a meta-skill that could be generalized to other tasks. Further analysis surprisingly finds that learning the uncertainty results in better calibration and an improved ability to estimate the uncertainty than uncertainty-based testing. Our code is available at this this http URL.

## Submission

- arXiv ID: 2311.09677
- Submitted: 16 Nov 2023 (v1), last revised 7 Jun 2024 (v3)
- Subjects: Computation and Language (cs.CL)
- NAACL 2024

## 이 출처가 "관찰 정보의 최신성 판단"과 관련된 이유

R-Tuning은 모델이 "알고 있는 observation vs 모르는 observation"을 구분해 모르는 것은 답변을 거부하도록 학습시키는 기법이다. 이것은 "관찰의 freshness/유효성"을 모델이 어떻게 판단할지를 학습시키는 직접적인 사례다 — 즉, 학습 데이터 cut-off 이후의 observation, 자신의 parametric knowledge 밖의 observation, 환경에서 새로 들어온 observation이 기존 knowledge와 일치하는지 판단하는 능력과 연결된다. R-Tuning은 "uncertainty-aware abstention"이 calibration과 불확실성 추정 능력을 함께 향상시키며, "refusal ability"가 out-of-domain 작업에도 일반화됨을 보여준다. 카테고리 09.02에서 "모델이 observation을 신뢰할지/폐기할지 판단하는 메커니즘"의 가장 직접적인 reference다.