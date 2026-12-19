---
url: https://arxiv.org/abs/2305.20050
title: Let's Verify Step by Step
fetched_at: 2026-08-31
source_type: arxiv
relevance: verifier-design
authors: Hunter Lightman, Vineet Kosaraju, Yura Burda, Harri Edwards, Bowen Baker, Teddy Lee, Jan Leike, John Schulman, Ilya Sutskever, Karl Cobbe
year: 2023
venue: arXiv preprint (OpenAI)
---

# Let's Verify Step by Step

## Abstract

In recent years, large language models have greatly improved in their ability to perform complex multi-step reasoning. However, even state-of-the-art models still regularly produce logical mistakes. To train more reliable models, we can turn either to outcome supervision, which provides feedback for a final result, or process supervision, which provides feedback for each intermediate reasoning step. Given the importance of training reliable models, and given the high cost of human feedback, it is important to carefully compare the both methods. Recent work has already begun this comparison, but many questions still remain. We conduct our own investigation, finding that process supervision significantly outperforms outcome supervision for training models to solve problems from the challenging MATH dataset. Our process-supervised model solves 78% of problems from a representative subset of the MATH test set. Additionally, we show that active learning significantly improves the efficacy of process supervision. To support related research, we also release PRM800K, the complete dataset of 800,000 step-level human feedback labels used to train our best reward model.

## Subjects

Machine Learning (cs.LG); Artificial Intelligence (cs.AI); Computation and Language (cs.CL)

## Submission History

- [v1] Wed, 31 May 2023 17:24:00 UTC (10,363 KB)

## DOI

https://doi.org/10.48550/arXiv.2305.20050

## 이 출처가 "독립 검증자 설계"와 관련된 이유
OpenAI의 PRM800K 논문으로, outcome supervision 대신 각 추론 단계마다 정답 여부를 라벨링하는 process supervision이 훨씬 효과적임을 MATH 데이터셋에서 입증했다. 에이전트가 자기 추론 단계의 오류를 단계별로 검출하는 "Process Reward Model (PRM)"을 독립 검증자로서 훈련하는 표준 패턴을 제시하며, 공개된 80만 라벨 데이터셋은 후속 PRM/Verifier 연구의 사실상 표준 학습 코퍼스로 사용된다.
