---
url: https://arxiv.org/abs/2305.15334
title: Gorilla: Large Language Model Connected with Massive APIs
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-discovery
authors: Shishir G. Patil, Tianjun Zhang, Xin Wang, Joseph E. Gonzalez
year: 2023
venue: arXiv preprint
---

# Gorilla: Large Language Model Connected with Massive APIs

Large Language Models (LLMs) have seen an impressive wave of advances recently, with models now excelling in a variety of tasks, such as mathematical reasoning and program synthesis. However, their potential to effectively use tools via API calls remains unfulfilled. This is a challenging task even for today's state-of-the-art LLMs such as GPT-4, largely due to their inability to generate accurate input arguments and their tendency to hallucinate the wrong usage of an API call. We release Gorilla, a finetuned LLaMA-based model that surpasses the performance of GPT-4 on writing API calls. When combined with a document retriever, Gorilla demonstrates a strong capability to adapt to test-time document changes, enabling flexible user updates or version changes. It also substantially mitigates the issue of hallucination, commonly encountered when prompting LLMs directly. To evaluate the model's ability, we introduce APIBench, a comprehensive dataset consisting of HuggingFace, TorchHub, and TensorHub APIs. The successful integration of the retrieval system with Gorilla demonstrates the potential for LLMs to use tools more accurately, keep up with frequently updated documentation, and consequently increase the reliability and applicability of their outputs. Gorilla's code, model, data, and demo are available at this https URL (gorilla.cs.berkeley.edu).

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

Submitted 24 May 2023. arXiv:2305.15334. DOI: 10.48550/arXiv.2305.15334

## 이 출처가 "사용 가능한 도구 발견"과 관련된 이유

Gorilla는 LLaMA를 instruction-tune하여 1,600개 이상의 HuggingFace/TorchHub/TensorHub API 후보에서 사용자 요청에 맞는 API를 검색·선택하고 호출 코드를 작성하도록 학습한 최초의 대표 모델이다. 문서 검색기와 결합했을 때 **테스트 시점에 도구 카탈로그가 바뀌어도 적응**하는 능력을 보였고, APIBench라는 데이터셋을 공개해 "어떤 도구를 어떻게 발견하고 매칭하는가"를 평가하는 표준 벤치마크를 제공했다. 즉, "발견 가능한 도구 풀"과 "후보 도구 검색(retrieval-augmented tool discovery)"에 관한 직접적 근거다.
