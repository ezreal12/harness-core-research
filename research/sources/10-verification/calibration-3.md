---
url: https://arxiv.org/abs/2306.10193
title: Conformal Language Modeling
fetched_at: 2026-08-31
source_type: arxiv
relevance: calibration
authors: Victor Quach, Adam Fisch, Tal Schuster, Adam Yala, Jae Ho Sohn, Tommi S. Jaakkola, Regina Barzilay
year: 2023
venue: ICLR 2024
---

# Conformal Language Modeling

## Abstract

We propose a novel approach to conformal prediction for generative language models (LMs). Standard conformal prediction produces prediction sets -- in place of single predictions -- that have rigorous, statistical performance guarantees. LM responses are typically sampled from the model's predicted distribution over the large, combinatorial output space of natural language. Translating this process to conformal prediction, we calibrate a stopping rule for sampling different outputs from the LM that get added to a growing set of candidates until we are confident that the output set is sufficient. Since some samples may be low-quality, we also simultaneously calibrate and apply a rejection rule for removing candidates from the output set to reduce noise. Similar to conformal prediction, we prove that the sampled set returned by our procedure contains at least one acceptable answer with high probability, while still being empirically precise (i.e., small) on average. Furthermore, within this set of candidate responses, we show that we can also accurately identify subsets of individual components -- such as phrases or sentences -- that are each independently correct (e.g., that are not "hallucinations"), again with statistical guarantees. We demonstrate the promise of our approach on multiple tasks in open-domain question answering, text summarization, and radiology report generation using different LM variants.

## Comments

ICLR 2024

## Subjects

Computation and Language (cs.CL); Machine Learning (cs.LG)

## Submission History

- [v1] Fri, 16 Jun 2023 21:55:08 UTC (9,744 KB)
- [v2] Sat, 1 Jun 2024 21:40:33 UTC (11,077 KB)

## DOI

https://doi.org/10.48550/arXiv.2306.10193

## 이 출처가 "불확실성·자신감 보정"과 관련된 이유
Conformal prediction을 free-form 생성 LM에 확장한 최초의 대표 논문으로, 통계적 보장 하에 LLM이 "최소 하나는 정답일 후보 집합"을 산출하도록 샘플링 정지/거부 규칙을 보정한다. 에이전트가 자기 응답에 대해 distribution-free 보정된 불확실성 보장(confidence set)을 만들고, 그 안에서 환각 문구까지 식별해 정확성을 보정하는 표준 메커니즘을 제시한다.
