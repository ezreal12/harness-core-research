---
url: https://arxiv.org/abs/2501.03200
title: The FACTS Grounding Leaderboard: Benchmarking LLMs' Ability to Ground Responses to Long-Form Input
fetched_at: 2026-08-31
source_type: arxiv
relevance: fact-grounding
authors: Alon Jacovi, Andrew Wang, Chris Alberti, Connie Tao, Jon Lipovetz, Kate Olszewska, Lukas Haas, Michelle Liu, Nate Keating, Adam Bloniarz, Carl Saroufim, Corey Fry, Dror Marcus, Doron Kukliansky, Gaurav Singh Tomar, James Swirhun, Jinwei Xing, Lily Wang, Madhu Gurumurthy, Michael Aaron, Moran Ambar, Rachana Fellinger, Rui Wang, Zizhao Zhang, Sasha Goldshtein, Dipanjan Das
year: 2025
venue: arXiv preprint (Kaggle leaderboard)
---

# The FACTS Grounding Leaderboard: Benchmarking LLMs' Ability to Ground Responses to Long-Form Input

## Abstract

We introduce FACTS Grounding, an online leaderboard and associated benchmark that evaluates language models' ability to generate text that is factually accurate with respect to given context in the user prompt. In our benchmark, each prompt includes a user request and a full document, with a maximum length of 32k tokens, requiring long-form responses. The long-form responses are required to be fully grounded in the provided context document while fulfilling the user request. Models are evaluated using automated judge models in two phases: (1) responses are disqualified if they do not fulfill the user request; (2) they are judged as accurate if the response is fully grounded in the provided document. The automated judge models were comprehensively evaluated against a held-out test-set to pick the best prompt template, and the final factuality score is an aggregate of multiple judge models to mitigate evaluation bias. The FACTS Grounding leaderboard will be actively maintained over time, and contains both public and private splits to allow for external participation while guarding the integrity of the leaderboard. It can be found at https://www.kaggle.com/facts-leaderboard.

## Subjects

Computation and Language (cs.CL)

## Submission History

- [v1] Mon, 6 Jan 2025 18:28:04 UTC (98 KB)

## DOI

https://doi.org/10.48550/arXiv.2501.03200

## 이 출처가 "사실과 근거 확인"과 관련된 이유
Google DeepMind의 FACTS Grounding Leaderboard는 주어진 문서(최대 32k 토큰)에 대해 모델이 응답의 모든 주장을 얼마나 그 문서에 충실히 근거 짓는지 자동 judge로 평가하는 최신(2025) 표준 벤치마크이다. LLM이 "제공된 근거 내에서만 답한다"는 grounding 능력 자체를 분리 측정하는 거의 유일한 공개 리더보드로, 에이전트의 사실 확인 능력을 비교할 때 직접적인 평가 대상이 된다.
