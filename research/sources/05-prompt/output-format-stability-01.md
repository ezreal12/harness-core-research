---
url: https://arxiv.org/abs/2307.09702
title: Efficient Guided Generation for Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: output-format-stability
authors: Brandon T. Willard, Rémi Louf
year: 2023
venue: arXiv (cs.CL); backs the Outlines library
---

# Efficient Guided Generation for Large Language Models

## Abstract

In this article we show how the problem of neural text generation can be constructively reformulated in terms of transitions between the states of a finite-state machine. This framework leads to an efficient approach to guiding text generation with regular expressions and context-free grammars by allowing the construction of an index over a language model's vocabulary. The approach is model agnostic, allows one to enforce domain-specific knowledge and constraints, and enables the construction of reliable interfaces by guaranteeing the structure of the generated text. It adds little overhead to the token sequence generation process and significantly outperforms existing solutions. An implementation is provided in the open source Python library Outlines.

## Submission

- **arXiv ID:** 2307.09702 (cs.CL)
- **Submitted:** 19 Jul 2023; revised 19 Aug 2023 (v4)
- **Subjects:** Computation and Language (cs.CL); Machine Learning (cs.LG)
- **Implementation:** https://github.com/dottxt-ai/outlines
- **DOI:** https://doi.org/10.48550/arXiv.2307.09702

## 이 출처가 "출력 형식 안정화"와 관련된 이유

이 논문은 LLM의 토큰 생성을 **유한 상태 머신 전이**로 재해석하여, 정규식·문맥 자유 문법 같은 외부 제약으로 출력을 직접 가이드하는 기법을 제시한다. 후처리 파싱 없이도 형식이 깨지지 않는 출력을 보장하므로, 본 카테고리 "출력 형식 안정화"의 이론적 토대가 되는 대표 인용 자료다. 같은 아이디어가 Outlines 라이브러리에 구현되어 vLLM, Ollama 등 다수의 추론 백엔드에 통합되었다.
