---
url: https://arxiv.org/abs/2503.13657
title: Why Do Multi-Agent LLM Systems Fail?
fetched_at: 2026-08-31
source_type: arxiv
relevance: failure-pattern-accumulation
authors: Mert Cemri, Melissa Z. Pan, Shuyi Yang, Lakshya A. Agrawal, Bhavya Chopra, Rishabh Tiwari, Kurt Keutzer, Aditya Parameswaran, Dan Klein, Kannan Ramchandran, Matei Zaharia, Joseph E. Gonzalez, Ion Stoica
year: 2025
venue: arXiv preprint (UC Berkeley + Stanford + UW)
---

# Why Do Multi-Agent LLM Systems Fail?

arXiv:2503.13657 (cs)

\[Submitted on 17 Mar 2025 (v1), last revised 26 Oct 2025 (this version, v3)\]

Authors: Mert Cemri, Melissa Z. Pan, Shuyi Yang, Lakshya A. Agrawal, Bhavya Chopra, Rishabh Tiwari, Kurt Keutzer, Aditya Parameswaran, Dan Klein, Kannan Ramchandran, Matei Zaharia, Joseph E. Gonzalez, Ion Stoica

> Abstract:Despite enthusiasm for Multi-Agent LLM Systems (MAS), their performance gains on popular benchmarks are often minimal. This gap highlights a critical need for a principled understanding of why MAS fail. Addressing this question requires systematic identification and analysis of failure patterns. We introduce MAST-Data, a comprehensive dataset of 1600+ annotated traces collected across 7 popular MAS frameworks. MAST-Data is the first multi-agent system dataset to outline the failure dynamics in MAS for guiding the development of better future systems. To enable systematic classification of failures for MAST-Data, we build the first Multi-Agent System Failure Taxonomy (MAST). We develop MAST through rigorous analysis of 150 traces, guided closely by expert human annotators and validated by high inter-annotator agreement (kappa = 0.88). This process identifies 14 unique modes, clustered into 3 categories: (i) system design issues, (ii) inter-agent misalignment, and (iii) task verification. To enable scalable annotation, we develop an LLM-as-a-Judge pipeline with high agreement with human annotations. We leverage MAST and MAST-Data to analyze failure patterns across models (GPT4, Claude 3, Qwen2.5, CodeLlama) and tasks (coding, math, general agent), demonstrating improvement headrooms from better MAS design. Our analysis provides insights revealing that identified failures require more sophisticated solutions, highlighting a clear roadmap for future research. We publicly release our comprehensive dataset (MAST-Data), the MAST, and our LLM annotator to facilitate widespread research and development in MAS.

Subjects: Artificial Intelligence (cs.AI)

## 이 출처가 "실패 패턴의 축적"과 관련된 이유

이 논문은 7개 멀티에이전트 프레임워크에서 수집한 **1,600개 이상의 주석 트레이스(MAST-Data)와 14개 실패 모드/3개 카테고리 분류 체계(MAST)**를 공개했다. 이는 "에이전트가 자주 어떤 패턴으로 실패하는가"를 정량적·체계적으로 축적한 가장 큰 규모의 데이터셋으로, 하네스가 실패 로그를 단순 누적하는 것을 넘어 어떤 카테고리로 분류해 회피 전략을 짤지 결정할 때 직접적으로 인용 가능한 reference taxonomy다. LLM-as-a-Judge로 확장 가능한 주석 파이프라인까지 함께 제공한다.
