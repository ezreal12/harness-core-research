---
url: https://arxiv.org/abs/2305.14627
title: Enabling Large Language Models to Generate Text with Citations
fetched_at: 2026-08-31
source_type: arxiv
relevance: info-provenance
authors: Tianyu Gao, Howard Yen, Jiatong Yu, Danqi Chen
year: 2023
venue: EMNLP 2023 (Princeton NLP)
---

# Enabling Large Language Models to Generate Text with Citations

Large language models (LLMs) have emerged as a widely-used tool for information seeking, but their generated outputs are prone to hallucination. In this work, our aim is to allow LLMs to generate text with citations, improving their factual correctness and verifiability. Existing work mainly relies on commercial search engines and human evaluation, making it challenging to reproduce and compare different modeling approaches. We propose ALCE, the first benchmark for Automatic LLMs' Citation Evaluation. ALCE collects a diverse set of questions and retrieval corpora and requires building end-to-end systems to retrieve supporting evidence and generate answers with citations. We develop automatic metrics along three dimensions -- fluency, correctness, and citation quality -- and demonstrate their strong correlation with human judgements. Our experiments with state-of-the-art LLMs and novel prompting strategies show that current systems have considerable room for improvement -- For example, on the ELI5 dataset, even the best models lack complete citation support 50% of the time. Our analyses further highlight promising future directions, including developing better retrievers, advancing long-context LLMs, and improving the ability to synthesize information from multiple sources.

Comments: Accepted by EMNLP 2023. Code and data are available at https://github.com/princeton-nlp/ALCE

## 이 출처가 "정보 출처·변환 추적"과 관련된 이유
ALCE는 LLM이 citation을 포함해 답변을 생성하도록 요구하는 최초의 end-to-end benchmark다. fluency, correctness, citation quality 3축 자동 metric을 제안해 "정보 출처 추적" 연구의 표준 평가 도구가 되었다.
