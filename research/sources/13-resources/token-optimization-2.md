---
url: https://arxiv.org/abs/2310.06839
title: LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression
fetched_at: 2026-08-31
source_type: arxiv
relevance: token-optimization
authors: Huiqiang Jiang, Qianhui Wu, Xufang Luo, Dongsheng Li, Chin-Yew Lin, Yuqing Yang, Lili Qiu
year: 2024
venue: ACL 2024 (arXiv:2310.06839v2, last revised Aug 12 2024)
---

# LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression

## Abstract

In long context scenarios, large language models (LLMs) face three main challenges: higher computational cost, performance reduction, and position bias. Research indicates that LLM performance hinges on the density and position of key information in the input prompt. Inspired by these findings, we propose LongLLMLingua for prompt compression towards improving LLMs' perception of the key information to simultaneously address the three challenges.

Our extensive evaluation across various long context scenarios demonstrates that LongLLMLingua not only enhances performance but also significantly reduces costs and latency. For instance, in the NaturalQuestions benchmark, LongLLMLingua boosts performance by up to 21.4% with around 4x fewer tokens in GPT-3.5-Turbo, leading to substantial cost savings. It achieves a 94.0% cost reduction in the LooGLE benchmark. Moreover, when compressing prompts of about 10k tokens at ratios of 2x-6x, LongLLMLingua can accelerate end-to-end latency by 1.4x-2.6x.

Our code is available at https://aka.ms/LongLLMLingua.

## 핵심 수치

- NaturalQuestions benchmark: 4x 적은 토큰으로 GPT-3.5-Turbo 성능을 최대 +21.4% 향상
- LooGLE benchmark: 94.0% 비용 절감
- 약 10k 토큰 프롬프트를 2x-6x 압축 시 end-to-end latency 1.4x-2.6x 가속
- Venue: ACL 2024 (Microsoft)

## 이 출처가 "토큰 사용 최적화"와 관련된 이유

LLMLingua 계열의 후속 연구(LongLLMLingua)로, 입력 프롬프트 자체를 2x-6x 비율로 압축해 동일 정확도를 유지하면서 토큰·비용·지연을 동시에 줄인다는 정량적 벤치마크를 제시한다. 토큰 사용 최적화 항목에서 "프롬프트 압축" 기법의 사실 표준 사례로 인용하기 좋다.
