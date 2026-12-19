---
url: https://arxiv.org/abs/2310.11511
title: Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection
fetched_at: 2026-08-31
source_type: arxiv
relevance: relevant-info-selection
authors: Akari Asai, Zeqiu Wu, Yizhong Wang, Avirup Sil, Hannaneh Hajishirzi
year: 2023
venue: arXiv (later ICLR 2024)
---

# Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection

Despite their remarkable capabilities, large language models (LLMs) often produce responses containing factual inaccuracies due to their sole reliance on the parametric knowledge they encapsulate. Retrieval-Augmented Generation (RAG), an ad hoc approach that augments LMs with retrieval of relevant knowledge, decreases such issues. However, indiscriminately retrieving and incorporating a fixed number of retrieved passages, regardless of whether retrieval is necessary, or passages are relevant, diminishes LM versatility or can lead to unhelpful response generation. We introduce a new framework called Self-Reflective Retrieval-Augmented Generation (Self-RAG) that enhances an LM's quality and factuality through retrieval and self-reflection. Our framework trains a single arbitrary LM that adaptively retrieves passages on-demand, and generates and reflects on retrieved passages and its own generations using special tokens, called reflection tokens. Generating reflection tokens makes the LM controllable during the inference phase, enabling it to tailor its behavior to diverse task requirements. Experiments show that Self-RAG (7B and 13B parameters) significantly outperforms state-of-the-art LLMs and retrieval-augmented models on a diverse set of tasks. Specifically, Self-RAG outperforms ChatGPT and retrieval-augmented Llama2-chat on Open-domain QA, reasoning and fact verification tasks, and it shows significant gains in improving factuality and citation accuracy for long-form generations relative to these models.

Comments: 30 pages, 2 figures, 12 tables

## 이 출처가 "관련 정보 선택"과 관련된 이유
Self-RAG는 검색 단계 자체를 LLM이 스스로 결정·평가하는 reflection token 방식으로 학습시켜, 언제 retrieve할지, 어떤 passage가 관련 있는지, 어떤 정보가 답에 지지되는지를 모델이 스스로 선택·비판하도록 한다. "관련 정보 선택"의 가장 핵심적인 자기-판단 기반 RAG 기법이다.
