---
url: https://arxiv.org/abs/2411.02337
title: WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning
fetched_at: 2026-08-31
source_type: arxiv
relevance: strategy-adaptation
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

## 이 출처가 "작업별 전략 적응"과 관련된 이유

WebRL의 self-evolving curriculum은 **과거 실패 경험을 토대로 새로운 학습 과제를 자동 생성**하기 때문에, 같은 RL 루프 안에서 학습되는 정책이 점점 다양한 작업 분포로 확장된다. 이는 "고정된 정책 + 고정된 작업"이 아니라 **에이전트가 점점 더 넓은 작업 영역에 적응**하도록 만드는 curriculum learning 관점의 적응 전략이다. 작업 다양성을 체계적으로 늘려가는 방식은 하네스 단에서도 참고할 수 있는 적응 패턴이다.
