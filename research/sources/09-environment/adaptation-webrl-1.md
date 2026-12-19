---
url: https://arxiv.org/abs/2411.02337
title: WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning
fetched_at: 2026-08-31
source_type: arxiv
relevance: adaptation
authors: Zehan Qi, Xiao Liu, Iat Long Iong, Hanyu Lai, Xueqiao Sun, Wenyi Zhao, Yu Yang, Xinyue Yang, Jiadai Sun, Shuntian Yao, Tianjie Zhang, Wei Xu, Jie Tang, Yuxiao Dong
year: 2024
venue: ICLR 2025
---

# WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning

## Abstract

Large language models (LLMs) have shown remarkable potential as autonomous agents, particularly in web-based tasks. However, existing LLM web agents heavily rely on expensive proprietary LLM APIs, while open LLMs lack the necessary decision-making capabilities. This paper introduces WebRL, a self-evolving online curriculum reinforcement learning framework designed to train high-performance web agents using open LLMs. WebRL addresses three key challenges in building LLM web agents, including the scarcity of training tasks, sparse feedback signals, and policy distribution drift in online learning. Specifically, WebRL incorporates 1) a self-evolving curriculum that generates new tasks from unsuccessful attempts, 2) a robust outcome-supervised reward model (ORM), and 3) adaptive reinforcement learning strategies to ensure consistent improvements. We apply WebRL to transform open Llama-3.1 and GLM-4 models into proficient web agents. On WebArena-Lite, WebRL improves the success rate of Llama-3.1-8B from 4.8% to 42.4%, and from 6.1% to 43% for GLM-4-9B. These open models significantly surpass the performance of GPT-4-Turbo (17.6%) and GPT-4o (13.9%) and outperform previous state-of-the-art web agents trained on open LLMs (AutoWebGLM, 18.2%). Our findings demonstrate WebRL's effectiveness in bridging the gap between open and proprietary LLM-based web agents, paving the way for more accessible and powerful autonomous web interaction systems.

## Submission

- arXiv ID: 2411.02337
- Submitted: 4 Nov 2024 (v1), last revised 27 Jan 2025 (v3)
- Subjects: Computation and Language (cs.CL)
- ICLR 2025 conference paper

## 이 출처가 "외부 변화에 대한 적응"과 관련된 이유

WebRL은 "self-evolving online curriculum" 즉, 환경(웹)에서 실패한 시도에서 자동으로 새 학습 task를 생성해 에이전트를 점진적으로 적응시키는 RL 프레임워크다. Llama-3.1-8B가 4.8%→42.4%, GLM-4-9B가 6.1%→43%로 GPT-4-Turbo(17.6%)·GPT-4o(13.9%)를 모두 능가한 것은, 적응 메커니즘(self-evolving curriculum + ORM + adaptive RL)이 환경 변화에 얼마나 효과적으로 작동하는지를 정량화한 결과다. 특히 "policy distribution drift in online learning"은 환경이 변할 때 기존 정책이 얼마나 빨리 obsolete해지는지, 그리고 어떻게 그 변화에 적응해야 하는지를 직접 다룬다.