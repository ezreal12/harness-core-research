---
url: https://arxiv.org/abs/2502.12502
title: Efficient OpAmp Adaptation for Zoom Attention to Golden Contexts
fetched_at: 2026-08-31
source_type: arxiv
relevance: irrelevant-info-removal
authors: Haoyuan Wu, Rui Ming, Haisheng Zheng, Zhuolun He, Bei Yu
year: 2025
venue: arXiv
---

# Efficient OpAmp Adaptation for Zoom Attention to Golden Contexts

Large language models (LLMs) have shown significant promise in question-answering (QA) tasks, particularly in retrieval-augmented generation (RAG) scenarios and long-context applications. However, their performance is hindered by noisy reference documents, which often distract from essential information. Despite fine-tuning efforts, Transformer-based architectures struggle to prioritize relevant content. This is evidenced by their tendency to allocate disproportionate attention to irrelevant or later-positioned documents. Recent work proposes the differential attention mechanism to address this issue, but this mechanism is limited by an unsuitable common-mode rejection ratio (CMRR) and high computational costs. Inspired by the operational amplifier (OpAmp), we propose the OpAmp adaptation to address these challenges, which is implemented with adapters efficiently. By integrating the adapter into pre-trained Transformer blocks, our approach enhances focus on the golden context without costly training from scratch. Empirical evaluations on noisy-context benchmarks reveal that our Qwen2.5-OpAmp-72B model, trained with our OpAmp adaptation, surpasses the performance of state-of-the-art LLMs, including DeepSeek-V3 and GPT-4o.

Comments: Submitted 17 February 2025

## 이 출처가 "불필요 정보 제거"와 관련된 이유
OpAmp adaptation은 noisy context에서 "golden context"에 attention을 zoom-in 시키는 plug-in 어댑터로, 불필요/irrelevant 문서에 attention이 쏠리는 문제를 직접 다룬다. differential attention의 한계(CMRR, 계산 비용)를 OpAmp 모방으로 해결한다.
