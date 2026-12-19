---
url: https://arxiv.org/abs/2408.04568
title: Learning Fine-Grained Grounded Citations for Attributed Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: info-provenance
authors: Lei Huang, Xiaocheng Feng, Weitao Ma, Yuxuan Gu, Weihong Zhong, Xiachong Feng, Weijiang Yu, Weihua Peng, Duyu Tang, Dandan Tu, Bing Qin
year: 2024
venue: ACL 2024 Findings
---

# Learning Fine-Grained Grounded Citations for Attributed Large Language Models

Despite the impressive performance on information-seeking tasks, large language models (LLMs) still struggle with hallucinations. Attributed LLMs, which augment generated text with in-line citations, have shown potential in mitigating hallucinations and improving verifiability. However, current approaches suffer from suboptimal citation quality due to their reliance on in-context learning. Furthermore, the practice of citing only coarse document identifiers makes it challenging for users to perform fine-grained verification. In this work, we introduce FRONT, a training framework designed to teach LLMs to generate Fine-Grained Grounded Citations. By grounding model outputs in fine-grained supporting quotes, these quotes guide the generation of grounded and consistent responses, not only improving citation quality but also facilitating fine-grained verification. Experiments on the ALCE benchmark demonstrate the efficacy of FRONT in generating superior grounded responses and highly supportive citations. With LLaMA-2-7B, the framework significantly outperforms all the baselines, achieving an average of 14.21% improvement in citation quality across all datasets, even surpassing ChatGPT.

Comments: Accepted by ACL 2024 Findings

## 이 출처가 "정보 출처·변환 추적"과 관련된 이유
FRONT는 LLM이 응답을 fine-grained supporting quotes에 grounding하도록 학습시켜 coarse document-level citation의 한계를 극복한다. ALCE에서 citation quality 14.21% 향상을 달성, "정보 출처 추적"의 정밀도를 개선한 대표 기법.
