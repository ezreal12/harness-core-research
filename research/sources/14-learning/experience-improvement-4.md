---
url: https://arxiv.org/abs/2402.07456
title: OS-Copilot: Towards Generalist Computer Agents with Self-Improvement
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-improvement
authors: Zhiyong Wu, Chengcheng Han, Zichen Ding, Zhenmin Weng, Zhoumianze Liu, Shunyu Yao, Tao Yu, Lingpeng Kong
year: 2024
venue: arXiv preprint
---

# OS-Copilot: Towards Generalist Computer Agents with Self-Improvement

arXiv:2402.07456 (cs)

\[Submitted on 12 Feb 2024 (v1), last revised 15 Feb 2024 (this version, v2)\]

Authors: Zhiyong Wu, Chengcheng Han, Zichen Ding, Zhenmin Weng, Zhoumianze Liu, Shunyu Yao, Tao Yu, Lingpeng Kong

> Abstract:Autonomous interaction with the computer has been a longstanding challenge with great potential, and the recent proliferation of large language models (LLMs) has markedly accelerated progress in building digital agents. However, most of these agents are designed to interact with a narrow domain, such as a specific software or website. This narrow focus constrains their applicability for general computer tasks. To this end, we introduce OS-Copilot, a framework to build generalist agents capable of interfacing with comprehensive elements in an operating system (OS), including the web, code terminals, files, multimedia, and various third-party applications. We use OS-Copilot to create FRIDAY, a self-improving embodied agent for automating general computer tasks. On GAIA, a general AI assistants benchmark, FRIDAY outperforms previous methods by 35%, showcasing strong generalization to unseen applications via accumulated skills from previous tasks. We also present numerical and quantitative evidence that FRIDAY learns to control and self-improve on Excel and Powerpoint with minimal supervision. Our OS-Copilot framework and empirical findings provide infrastructure and insights for future research toward more capable and general-purpose computer agents.

Project page: https://os-copilot.github.io

Subjects: Artificial Intelligence (cs.AI)

## 이 출처가 "실행 경험으로부터 개선"과 관련된 이유

OS-Copilot은 OS 전반(웹, 코드 터미널, 파일, 멀티미디어, 써드파티 앱)을 다루는 generalist 에이전트 프레임워크이며, 그 구현체인 FRIDAY는 **과거 작업에서 축적한 스킬을 미학습(unseen) 앱에 전이**해 GAIA에서 35% 상대 성능 향상을 보인다. "운영체제 전반"이라는 매우 넓은 작업 공간에서 에이전트가 어떤 단위로 경험을 누적하고 재사용하는지를 보여주는 사례라, 하네스가 실제 환경에서 장기적으로 자가 개선(self-improvement)을 측정할 때 비교 기준으로 삼기에 적합하다.
