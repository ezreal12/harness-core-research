---
url: https://arxiv.org/abs/2309.03409
title: Large Language Models as Optimizers (OPRO)
fetched_at: 2026-08-31
source_type: arxiv
relevance: instruction-optimization
authors: Chengrun Yang, Xuezhi Wang, Yifeng Lu, Hanxiao Liu, Quoc V. Le, Denny Zhou, Xinyun Chen
year: 2023
venue: ICLR 2024
---

# Large Language Models as Optimizers (OPRO)

## Abstract

Optimization is ubiquitous. While derivative-based algorithms have been powerful tools for various problems, the absence of gradient imposes challenges on many real-world applications. In this work, we propose Optimization by PROmpting (OPRO), a simple and effective approach to leverage large language models (LLMs) as optimizers, where the optimization task is described in natural language. In each optimization step, the LLM generates new solutions from the prompt that contains previously generated solutions with their values, then the new solutions are evaluated and added to the prompt for the next optimization step. We first showcase OPRO on linear regression and traveling salesman problems, then move on to our main application in prompt optimization, where the goal is to find instructions that maximize the task accuracy. With a variety of LLMs, we demonstrate that the best prompts optimized by OPRO outperform human-designed prompts by up to 8% on GSM8K, and by up to 50% on Big-Bench Hard tasks. Code at https://github.com/google-deepmind/opro.

## Submission

- **arXiv ID:** 2309.03409 (cs.LG)
- **Submitted:** 7 Sep 2023; revised 15 Apr 2024 (v3)
- **Venue:** ICLR 2024; 42 pages, 26 figures, 15 tables.
- **Code:** https://github.com/google-deepmind/opro
- **DOI:** https://doi.org/10.48550/arXiv.2309.03409

## 이 출처가 "지시 구성 최적화"와 관련된 이유

OPRO는 "LLM을 optimizer 자체로 사용한다"는 핵심 아이디어로, 사람이 설계한 프롬프트보다 8~50% 더 정확한 지시를 자동 생성할 수 있음을 보여 준다. 본 카테고리의 "지시 구성 최적화"에서 자동 프롬프트 튜닝(automatic prompt optimization)의 대표 사례로 자주 인용되며, 본 프로젝트에서도 "점진적으로 지시를 개선하는 루프"를 구성할 때 직접 참고할 만한 기법이다.
