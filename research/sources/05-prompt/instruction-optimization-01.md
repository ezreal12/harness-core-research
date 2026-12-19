---
url: https://arxiv.org/abs/2310.03714
title: DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines
fetched_at: 2026-08-31
source_type: arxiv
relevance: instruction-optimization
authors: Omar Khattab, Arnav Singhvi, Paridhi Maheshwari, Zhiyuan Zhang, Keshav Santhanam, Sri Vardhamanan, Saiful Haq, Ashutosh Sharma, Thomas T. Joshi, Hanna Moazam, Heather Miller, Matei Zaharia, Christopher Potts
year: 2023
venue: arXiv (cs.CL)
---

# DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines

## Abstract

The ML community is rapidly exploring techniques for prompting language models (LMs) and for stacking them into pipelines that solve complex tasks. Unfortunately, existing LM pipelines are typically implemented using hard-coded "prompt templates", i.e. lengthy strings discovered via trial and error. Toward a more systematic approach for developing and optimizing LM pipelines, we introduce DSPy, a programming model that abstracts LM pipelines as text transformation graphs, i.e. imperative computational graphs where LMs are invoked through declarative modules. DSPy modules are parameterized, meaning they can learn (by creating and collecting demonstrations) how to apply compositions of prompting, finetuning, augmentation, and reasoning techniques. We design a compiler that will optimize any DSPy pipeline to maximize a given metric. We conduct two case studies, showing that succinct DSPy programs can express and optimize sophisticated LM pipelines that reason about math word problems, tackle multi-hop retrieval, answer complex questions, and control agent loops. Within minutes of compiling, a few lines of DSPy allow GPT-3.5 and llama2-13b-chat to self-bootstrap pipelines that outperform standard few-shot prompting (generally by over 25% and 65%, respectively) and pipelines with expert-created demonstrations (by up to 5-46% and 16-40%, respectively). On top of that, DSPy programs compiled to open and relatively small LMs like 770M-parameter T5 and llama2-13b-chat are competitive with approaches that rely on expert-written prompt chains for proprietary GPT-3.5. DSPy is available at this https URL (https://github.com/stanfordnlp/dspy).

## Submission

- **arXiv ID:** 2310.03714 (cs.CL)
- **Submitted:** 5 Oct 2023
- **Subjects:** Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Information Retrieval (cs.IR); Machine Learning (cs.LG)
- **DOI:** https://doi.org/10.48550/arXiv.2310.03714

## 이 출처가 "지시 구성 최적화"와 관련된 이유

DSPy는 "프롬프트 템플릿을 사람이 직접 손으로 작성·튜닝한다"는 기존 워크플로우를 **선언적 모듈 + 컴파일러 기반 최적화**로 대체하는 핵심 연구다. 평가지표만 주면 컴파일러가 few-shot 데모와 지시문을 자동으로 합성·개선해 주기 때문에, 본 카테고리 "지시 구성 최적화"의 가장 대표적인 자동화 프레임워크로 인용된다. 특히 harness 관점에서 파이프라인 성능을 사람이 손대지 않고 끌어올릴 수 있다는 점이 직접적인 가치다.
