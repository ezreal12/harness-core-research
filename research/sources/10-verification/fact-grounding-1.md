---
url: https://arxiv.org/abs/2303.08896
title: SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: fact-grounding
authors: Potsawee Manakul, Adian Liusie, Mark J. F. Gales
year: 2023
venue: EMNLP 2023 (main conference)
---

# SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models

## Abstract

Generative Large Language Models (LLMs) such as GPT-3 are capable of generating highly fluent responses to a wide variety of user prompts. However, LLMs are known to hallucinate facts and make non-factual statements which can undermine trust in their output. Existing fact-checking approaches either require access to the output probability distribution (which may not be available for systems such as ChatGPT) or external databases that are interfaced via separate, often complex, modules. In this work, we propose "SelfCheckGPT", a simple sampling-based approach that can be used to fact-check the responses of black-box models in a zero-resource fashion, i.e. without an external database. SelfCheckGPT leverages the simple idea that if an LLM has knowledge of a given concept, sampled responses are likely to be similar and contain consistent facts. However, for hallucinated facts, stochastically sampled responses are likely to diverge and contradict one another. We investigate this approach by using GPT-3 to generate passages about individuals from the WikiBio dataset, and manually annotate the factuality of the generated passages. We demonstrate that SelfCheckGPT can: i) detect non-factual and factual sentences; and ii) rank passages in terms of factuality. We compare our approach to several baselines and show that our approach has considerably higher AUC-PR scores in sentence-level hallucination detection and higher correlation scores in passage-level factuality assessment compared to grey-box methods.

## Submission History

- [v1] Wed, 15 Mar 2023 19:31:21 UTC (6,962 KB)
- [v2] Mon, 8 May 2023 00:52:42 UTC (7,061 KB)
- [v3] Wed, 11 Oct 2023 17:43:28 UTC (7,688 KB)

## Subjects

Computation and Language (cs.CL)

## DOI

https://doi.org/10.48550/arXiv.2303.08896

## 이 출처가 "사실과 근거 확인"과 관련된 이유
SelfCheckGPT는 외부 데이터베이스나 모델의 로그 확률 없이도 동일 모델의 다중 샘플링 응답 사이의 일관성(consistency)을 측정해 환각(fact hallucination) 여부를 검출하는 최초의 대표적 zero-resource 기법이다. 에이전트가 자기 응답을 재샘플링해 상호 모순을 측정해 사실성을 확인하려는 모든 자기검증(self-verification) 접근의 출발점이며, 다양한 후속 작업(예: SAC3, INSIDE)의 베이스라인으로 사용된다.
