---
url: https://arxiv.org/abs/2505.16518
title: CUB: Benchmarking Context Utilisation Techniques for Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: irrelevant-info-removal
authors: Lovisa Hagström, Youna Kim, Haeun Yu, Sang-goo Lee, Richard Johansson, Hyunsoo Cho, Isabelle Augenstein
year: 2025
venue: ACL 2026 (accepted)
---

# CUB: Benchmarking Context Utilisation Techniques for Language Models

Incorporating external knowledge is crucial for knowledge-intensive tasks, such as question answering and fact checking. However, language models (LMs) may ignore relevant information that contradicts outdated parametric memory or be distracted by irrelevant contexts. While many context utilisation manipulation techniques (CMTs) have recently been proposed to alleviate these issues, few have seen systematic comparison. In this paper, we develop CUB (Context Utilisation Benchmark) - the first comprehensive benchmark designed to help diagnose CMTs under diverse noisy context conditions within retrieval-augmented generation (RAG). With this benchmark, we conduct the most extensive evaluation to date of seven state-of-the-art methods, representative of the main categories of CMTs, across three diverse datasets and tasks, applied to 11 LMs. Our findings expose critical gaps in current CMT evaluation practices, demonstrating the need for holistic testing. We reveal that most existing CMTs struggle to handle the full spectrum of context types encountered in real-world RAG scenarios. We also find that many CMTs display inflated performance on simple synthesised datasets, compared to more realistic datasets with naturally occurring samples.

Comments: Accepted at ACL 2026, 33 pages

## 이 출처가 "불필요 정보 제거"와 관련된 이유
CUB는 다양한 noisy context 조건(irrelevant / contradicting / outdated)에서 context utilisation technique(CMT)을 체계적으로 비교·진단하는 최초의 종합 benchmark다. 불필요 정보 제거 기법들의 실제 효과를 평가하는 표준 도구.
