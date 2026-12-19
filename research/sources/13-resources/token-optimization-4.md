---
url: https://arxiv.org/abs/2304.08467
title: Learning to Compress Prompts with Gist Tokens
fetched_at: 2026-08-31
source_type: arxiv
relevance: token-optimization
authors: Jesse Mu, Xiang Lisa Li, Noah Goodman
year: 2024
venue: NeurIPS 2023 (arXiv:2304.08467v3, last revised Feb 12 2024)
---

# Learning to Compress Prompts with Gist Tokens

## Abstract

Prompting is the primary way to utilize the multitask capabilities of language models (LMs), but prompts occupy valuable space in the input context window, and repeatedly encoding the same prompt is computationally inefficient. Finetuning and distillation methods allow for specialization of LMs without prompting, but require retraining the model for each task.

To avoid this trade-off entirely, we present **gisting**, which trains an LM to compress prompts into smaller sets of "gist" tokens which can be cached and reused for compute efficiency. Gist models can be trained with no additional cost over standard instruction finetuning by simply modifying Transformer attention masks to encourage prompt compression.

## 핵심 결과

- **Decoder (LLaMA-7B)** 및 **encoder-decoder (FLAN-T5-XXL)** LM에서
- **최대 26× prompt 압축**
- **최대 40% FLOPs 절감**
- **4.2% wall time speedup**
- 저장 공간 절감
- 출력 품질 손실은 minimal

## 핵심 메커니즘

Transformer attention mask를 수정해 prompt를 더 작은 "gist" 토큰 세트로 압축하도록 학습. instruction finetuning과 동일한 비용으로 학습 가능. 압축된 gist 토큰은 캐시·재사용 가능.

## 이 출처가 "토큰 사용 최적화"와 관련된 이유

Gist tokens는 prompt 자체를 학습된 토큰으로 압축해 KV cache와 입력 토큰을 동시에 줄이는 사례로, LongLLMLingua와 함께 prompt compression의 두 축(비학습 vs 학습 기반 압축)을 대표한다. 토큰 사용 최적화 항목에서 모델 fine-tuning 기반의 prompt 압축 사례로 인용된다.
