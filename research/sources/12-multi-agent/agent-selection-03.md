---
url: https://arxiv.org/abs/2407.16741
title: OpenHands: An Open Platform for AI Software Developers as Generalist Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: agent-selection
authors: Xingyao Wang, Boxuan Li, Yufan Song, Frank F. Xu, Xiangru Tang, Mingchen Zhuge, Jiayi Pan, Yueqi Song, Bowen Li, Jaskirat Singh, Hoang H. Tran, Fuqiang Li, Ren Ma, Mingzhang Zheng, Bill Qian, Yanjun Shao, Niklas Muennighoff, Yizhe Zhang, Binyuan Hui, Junyang Lin, Robert Brennan, Hao Peng, Heng Ji, Graham Neubig
year: 2024
venue: ICLR 2025 (arXiv last revised Apr 2025)
---

# OpenHands: An Open Platform for AI Software Developers as Generalist Agents

Software is one of the powerful tools that we humans have at our disposal; it allows a skilled programmer to interact with the world in complex and profound ways. At the same time, thanks to improvements in large language models (LLMs), there has also been a rapid development in AI agents that interact with and affect change in their surrounding environments. In this paper, we introduce OpenHands (f.k.a. OpenDevin), a platform for the development of powerful and flexible AI agents that interact with the world in similar ways to those of a human developer: by writing code, interacting with a command line, and browsing the web. We describe how the platform allows for the implementation of new agents, safe interaction with sandboxed environments for code execution, coordination between multiple agents, and incorporation of evaluation benchmarks. Based on our currently incorporated benchmarks, we perform an evaluation of agents over 15 challenging tasks, including software engineering (e.g., SWE-BENCH) and web browsing (e.g., WEBARENA), among others. Released under the permissive MIT license, OpenHands is a community project spanning academia and industry with more than 2.1K contributions from over 188 contributors.

## 이 출처가 "에이전트 선택"과 관련된 이유
OpenHands는 동일 작업 안에서 "CodeActAgent, Planner, BrowserAgent, Critic" 등 다수 전문 에이전트를 등록해 두고, 작업 단계별로 가장 적합한 에이전트를 선택적으로 활성화하는 dispatcher 구조를 제공한다. 12.02 에이전트 선택에서 "오픈 플랫폼 수준에서 다중 에이전트 풀에서 작업별 에이전트를 선택·디스패치하는 인프라" 사례이며, SWE-Bench 등에서 다중 에이전트 협업 선택이 정확도에 미치는 영향을 평가한다.
