---
url: https://arxiv.org/abs/2503.16419
title: Stop Overthinking: A Survey on Efficient Reasoning for Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-reasoning-suppression
authors: Yang Sui, Yu-Neng Chuang, Guanchu Wang, Jiamu Zhang, Tianyi Zhang, Jiayi Yuan, Hongyi Liu, Andrew Wen, Shaochen Zhong, Na Zou, Hanjie Chen, Xia Hu
year: 2025
venue: TMLR 2025
---

# Stop Overthinking: A Survey on Efficient Reasoning for Large Language Models

[arXiv:2503.16419](https://arxiv.org/abs/2503.16419) (cs.CL)

Submitted on 20 Mar 2025 (v1), last revised 21 Aug 2025 (v4). Accepted by TMLR 2025. Project: https://github.com/Eclipsess/Awesome-Efficient-Reasoning-LLMs

## Abstract

Large Language Models (LLMs) have demonstrated remarkable capabilities in complex tasks. Recent advancements in Large Reasoning Models (LRMs), such as OpenAI o1 and DeepSeek-R1, have further improved performance in System-2 reasoning domains like mathematics and programming by harnessing supervised fine-tuning (SFT) and reinforcement learning (RL) techniques to enhance the Chain-of-Thought (CoT) reasoning. However, while longer CoT reasoning sequences improve performance, they also introduce significant computational overhead due to verbose and redundant outputs, known as the "overthinking phenomenon". In this paper, we provide the first structured survey to systematically investigate and explore the current progress toward achieving efficient reasoning in LLMs. Overall, relying on the inherent mechanism of LLMs, we categorize existing works into several key directions: (1) model-based efficient reasoning, which considers optimizing full-length reasoning models into more concise reasoning models or directly training efficient reasoning models; (2) reasoning output-based efficient reasoning, which aims to dynamically reduce reasoning steps and length during inference; (3) input prompts-based efficient reasoning, which seeks to enhance reasoning efficiency based on input prompt properties such as difficulty or length control. Additionally, we introduce the use of efficient data for training reasoning models, explore the reasoning capabilities of small language models, and discuss evaluation methods and benchmarking.

## 이 출처가 "과추론·반복 억제"과 관련된 이유
overthinking을 막는 효율 추론 연구를 (1) 모델 기반, (2) 출력/추론 단계 동적 축소, (3) 입력 프롬프트 제어 — 3가지 축으로 분류한 첫 구조적 서베이다. 03.04 전체를 관통하는 분류 체계와 벤치마크 정리, 그리고 awesome-list를 제공해 하위 항목 설계의 기준으로 삼는다.
