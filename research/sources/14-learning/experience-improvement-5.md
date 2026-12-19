---
url: https://arxiv.org/abs/2411.02337
title: WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-improvement
authors: Zehan Qi, Xiao Liu, Iat Long Iong, Hanyu Lai, Xueqiao Sun, Wenyi Zhao, Yu Yang, Xinyue Yang, Jiadai Sun, Shuntian Yao, Tianjie Zhang, Wei Xu, Jie Tang, Yuxiao Dong
year: 2024
venue: ICLR 2025
---

# WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning

arXiv:2411.02337 (cs)

\[Submitted on 4 Nov 2024 (v1), last revised 27 Jan 2025 (this version, v3)\]

Published as a conference paper at ICLR 2025

Authors: Zehan Qi, Xiao Liu, Iat Long Iong, Hanyu Lai, Xueqiao Sun, Wenyi Zhao, Yu Yang, Xinyue Yang, Jiadai Sun, Shuntian Yao, Tianjie Zhang, Wei Xu, Jie Tang, Yuxiao Dong

> Abstract:Large language models (LLMs) have shown remarkable potential as autonomous agents, particularly in web-based tasks. However, existing LLM web agents heavily rely on expensive proprietary LLM APIs, while open LLMs lack the necessary decision-making capabilities. This paper introduces WebRL, a self-evolving online curriculum reinforcement learning framework designed to train high-performance web agents using open LLMs. WebRL addresses three key challenges in building LLM web agents, including the scarcity of training tasks, sparse feedback signals, and policy distribution drift in online learning. Specifically, WebRL incorporates 1) a self-evolving curriculum that generates new tasks from unsuccessful attempts, 2) a robust outcome-supervised reward model (ORM), and 3) adaptive reinforcement learning strategies to ensure consistent improvements. We apply WebRL to transform open Llama-3.1 and GLM-4 models into proficient web agents. On WebArena-Lite, WebRL improves the success rate of Llama-3.1-8B from 4.8% to 42.4%, and from 6.1% to 43% for GLM-4-9B. These open models significantly surpass the performance of GPT-4-Turbo (17.6%) and GPT-4o (13.9%) and outperform previous state-of-the-art web agents trained on open LLMs (AutoWebGLM, 18.2%). Our findings demonstrate WebRL's effectiveness in bridging the gap between open and proprietary LLM-based web agents, paving the way for more accessible and powerful autonomous web interaction systems.

Subjects: Computation and Language (cs.CL)

## 이 출처가 "실행 경험으로부터 개선"과 관련된 이유

WebRL은 **실패한 시도에서 새로운 학습 과제를 자동 생성하는 self-evolving curriculum**으로 오픈 LLM(Llama-3.1-8B, GLM-4-9B)을 학습시켜 WebArena-Lite 성공률을 4.8% → 42.4%로 끌어올렸다. 학습 신호 자체는 sparse outcome 보상인데, 자체 실패 경험이 곧 새 task curriculum이 되는 구조는 "실행 경험"을 단순 메모리가 아니라 학습 데이터로 환원하는 한 가지 형태다. 작업별 전략 적응·실패 패턴 축적과도 직접 연결된다.
