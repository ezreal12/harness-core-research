---
url: https://arxiv.org/abs/2404.07972
title: OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-awareness
authors: Tianbao Xie, Danyang Zhang, Jixuan Chen, Xiaochuan Li, Siheng Zhao, Ruisheng Cao, Toh Jing Hua, Zhoujun Cheng, Dongchan Shin, Fangyu Lei, Yitao Liu, Yiheng Xu, Shuyan Zhou, Silvio Savarese, Caiming Xiong, Victor Zhong, Tao Yu
year: 2024
venue: arXiv (cs.AI)
---

# OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments

## Abstract

Autonomous agents that accomplish complex computer tasks with minimal human interventions have the potential to transform human-computer interaction, significantly enhancing accessibility and productivity. However, existing benchmarks either lack an interactive environment or are limited to environments specific to certain applications or domains, failing to reflect the diverse and complex nature of real-world computer use, thereby limiting the scope of tasks and agent scalability. To address this issue, we introduce OSWorld, the first-of-its-kind scalable, real computer environment for multimodal agents, supporting task setup, execution-based evaluation, and interactive learning across various operating systems such as Ubuntu, Windows, and macOS. OSWorld can serve as a unified, integrated computer environment for assessing open-ended computer tasks that involve arbitrary applications. Building upon OSWorld, we create a benchmark of 369 computer tasks involving real web and desktop apps in open domains, OS file I/O, and workflows spanning multiple applications. Each task example is in a real-world computer use case and includes a detailed initial state setup configuration and a custom execution-based evaluation script for reliable, reproducible evaluation. Extensive evaluation of state-of-the-art LLM/VLM-based agents on OSWorld reveals significant deficiencies in their ability to serve as computer assistants. While humans can accomplish over 72.36% of the tasks, the best model achieves only 12.24% success, primarily struggling with GUI grounding and operational knowledge. Comprehensive analysis using OSWorld provides valuable insights for developing multimodal generalist agents that were not possible with previous benchmarks.

## 출처 정보

- arXiv ID: 2404.07972
- Submitted: 11 Apr 2024 (v1), last revised 30 May 2024 (v2)
- Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL)
- 페이지: 51 pages, 21 figures
- 코드/데이터/환경: 공개

## 이 출처가 "실제 상태 인식"과 관련된 이유

OSWorld는 LLM/VLM 에이전트가 실제 Ubuntu/Windows/macOS 컴퓨터 환경에서 화면·파일·응용 프로그램의 실제 상태를 정확히 인식하는 능력을 측정하는 표준 벤치마크다. 369개 실제 컴퓨터 작업에서 사람(72.36%)과 최고 모델(12.24%) 사이의 큰 격차는 주로 "GUI grounding"(화면 요소 인식)과 "operational knowledge"(환경 상태를 어떻게 읽고 조작하는지) 부족에서 비롯된다. 이 격차는 카테고리 09.01 "실제 상태 인식"의 핵심 실패 모드인 "환경이 어떤 상태인지 정확히 파악하지 못함"을 가장 직접적으로 보여주는 정량적 증거다.