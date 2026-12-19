---
url: https://arxiv.org/abs/2310.05736
title: LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: compression-summarization
authors: Huiqiang Jiang, Qianhui Wu, Chin-Yew Lin, Yuqing Yang, Lili Qiu
year: 2023
venue: EMNLP 2023
---

# LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models

Large language models (LLMs) have been applied in various applications due to their astonishing capabilities. With advancements in technologies such as chain-of-thought (CoT) prompting and in-context learning (ICL), the prompts fed to LLMs are becoming increasingly lengthy, even exceeding tens of thousands of tokens. To accelerate model inference and reduce cost, this paper presents LLMLingua, a coarse-to-fine prompt compression method that involves a budget controller to maintain semantic integrity under high compression ratios, a token-level iterative compression algorithm to better model the interdependence between compressed contents, and an instruction tuning based method for distribution alignment between language models. We conduct experiments and analysis over four datasets from different scenarios, i.e., GSM8K, BBH, ShareGPT, and Arxiv-March23; showing that the proposed approach yields state-of-the-art performance and allows for up to 20x compression with little performance loss. Our code is available at https://aka.ms/LLMLingua.

Comments: Accepted at EMNLP 2023

## 이 출처가 "압축·요약 정확성"과 관련된 이유
LLMLingua는 budget controller, token-level iterative compression, distribution alignment로 구성된 coarse-to-fine 압축 기법으로 최대 20x 압축에서도 정확도 손실을 최소화한다. "압축 정확성"의 사실상 표준 baseline.
