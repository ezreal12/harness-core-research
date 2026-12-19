---
url: https://arxiv.org/abs/2310.06839
title: LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression
fetched_at: 2026-08-31
source_type: arxiv
relevance: compression-summarization
authors: Huiqiang Jiang, Qianhui Wu, Xufang Luo, Dongsheng Li, Chin-Yew Lin, Yuqing Yang, Lili Qiu
year: 2024
venue: ACL 2024
---

# LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression

In long context scenarios, large language models (LLMs) face three main challenges: higher computational cost, performance reduction, and position bias. Research indicates that LLM performance hinges on the density and position of key information in the input prompt. Inspired by these findings, we propose LongLLMLingua for prompt compression towards improving LLMs' perception of the key information to simultaneously address the three challenges. Our extensive evaluation across various long context scenarios demonstrates that LongLLMLingua not only enhances performance but also significantly reduces costs and latency. For instance, in the NaturalQuestions benchmark, LongLLMLingua boosts performance by up to 21.4% with around 4x fewer tokens in GPT-3.5-Turbo, leading to substantial cost savings. It achieves a 94.0% cost reduction in the LooGLE benchmark. Moreover, when compressing prompts of about 10k tokens at ratios of 2x-6x, LongLLMLingua can accelerate end-to-end latency by 1.4x-2.6x. Our code is available at https://aka.ms/LongLLMLingua.

Comments: Accepted at ACL 2024

## 이 출처가 "압축·요약 정확성"과 관련된 이유
LongLLMLingua는 long-context 시나리오에 특화된 prompt compression 기법으로, 핵심 정보의 밀도와 위치를 동시에 고려해 압축 후에도 정확도를 향상시킨다(NaturalQuestions 21.4% 향상, 4x 토큰 절감). LooGLE에서 94% 비용 절감을 보이며 압축-정확성 trade-off 연구의 핵심 baseline.
