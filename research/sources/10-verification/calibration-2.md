---
url: https://arxiv.org/abs/2305.14975
title: Just Ask for Calibration: Strategies for Eliciting Calibrated Confidence Scores from Language Models Fine-Tuned with Human Feedback
fetched_at: 2026-08-31
source_type: arxiv
relevance: calibration
authors: Katherine Tian, Eric Mitchell, Allan Zhou, Archit Sharma, Rafael Rafailov, Huaxiu Yao, Chelsea Finn, Christopher D. Manning
year: 2023
venue: EMNLP 2023 Camera Ready
---

# Just Ask for Calibration: Strategies for Eliciting Calibrated Confidence Scores from Language Models Fine-Tuned with Human Feedback

## Abstract

A trustworthy real-world prediction system should produce well-calibrated confidence scores; that is, its confidence in an answer should be indicative of the likelihood that the answer is correct, enabling deferral to an expert in cases of low-confidence predictions. Recent studies have shown that unsupervised pre-training produces large language models (LMs) whose conditional probabilities are remarkably well-calibrated. However, the most widely-used LMs are fine-tuned with reinforcement learning from human feedback (RLHF-LMs), and some studies have suggested that RLHF-LMs produce conditional probabilities that are very poorly calibrated. In light of this perceived weakness, we conduct a broad evaluation of methods for extracting confidence scores from RLHF-LMs. For RLHF-LMs such as ChatGPT, GPT-4, and Claude, we find that verbalized confidences emitted as output tokens are typically better-calibrated than the model's conditional probabilities on the TriviaQA, SciQ, and TruthfulQA benchmarks, often reducing the expected calibration error by a relative 50%.

## Comments

EMNLP 2023 Camera Ready

## Subjects

Computation and Language (cs.CL)

## Submission History

- [v1] Wed, 24 May 2023 10:12:33 UTC (978 KB)
- [v2] Tue, 24 Oct 2023 04:27:32 UTC (2,398 KB)

## DOI

https://doi.org/10.48550/arXiv.2305.14975

## 이 출처가 "불확실성·자신감 보정"과 관련된 이유
"verbalized uncertainty" 계열 연구의 대표 논문으로, RLHF 이후 모델에서 softmax 토큰 확률보다 "Confidence: 0.72" 같은 출력 토큰으로 표현한 신뢰도가 더 잘 calibrate됨을 보였다. 에이전트가 자기 신뢰도를 정량화해 사용자에게 노출하거나 행동 임계값(threshold) 결정에 활용할 때 표준 프롬프트 패턴으로 사용된다.
