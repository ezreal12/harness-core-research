---
url: https://arxiv.org/abs/2311.07911
title: Instruction-Following Evaluation for Large Language Models (IFEval)
fetched_at: 2026-08-31
source_type: arxiv
relevance: instruction-conflict-resolution
authors: Jeffrey Zhou, Tianjian Lu, Swaroop Mishra, Siddhartha Brahma, Sujoy Basu, Yi Luan, Denny Zhou, Le Hou
year: 2023
venue: arXiv (cs.CL); later adopted by Google
---

# Instruction-Following Evaluation for Large Language Models (IFEval)

## Abstract

One core capability of Large Language Models (LLMs) is to follow natural language instructions. However, the evaluation of such abilities is not standardized: Human evaluations are expensive, slow, and not objectively reproducible, while LLM-based auto-evaluation is potentially biased or limited by the ability of the evaluator LLM. To overcome these issues, we introduce Instruction-Following Eval (IFEval) for large language models. IFEval is a straightforward and easy-to-reproduce evaluation benchmark. It focuses on a set of "verifiable instructions" such as "write in more than 400 words" and "mention the keyword of AI at least 3 times". We identified 25 types of those verifiable instructions and constructed around 500 prompts, with each prompt containing one or more verifiable instructions. We show evaluation results of two widely available LLMs on the market. Our code and data can be found at https://github.com/google-research/google-research/tree/master/instruction_following_eval.

## Submission

- **arXiv ID:** 2311.07911 (cs.CL)
- **Submitted:** 14 Nov 2023
- **Subjects:** Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)
- **MSC classes:** 68T50 (Primary), 68T99 (Secondary)
- **Code:** https://github.com/google-research/google-research/tree/master/instruction_following_eval
- **DOI:** https://doi.org/10.48550/arXiv.2311.07911

## 이 출처가 "지시 충돌 해소"와 관련된 이유

IFEval은 모델이 "검증 가능한 지시(verifiable instruction)"를 동시에 여러 개 받았을 때 얼마나 정확히 따르는지를 측정하는 벤치마크다. 다중 제약을 포함한 25종 지시를 약 500개 프롬프트에 섞어 넣어, 본 카테고리 "지시 충돌 해소"에서 충돌·우선순위 처리를 평가하는 사실상 표준 데이터셋으로 인용된다.
