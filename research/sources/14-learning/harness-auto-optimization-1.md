---
url: https://arxiv.org/abs/2408.08435
title: Automated Design of Agentic Systems
fetched_at: 2026-08-31
source_type: arxiv
relevance: harness-auto-optimization
authors: Shengran Hu, Cong Lu, Jeff Clune
year: 2024
venue: arXiv preprint (UBC, Sakana AI)
---

# Automated Design of Agentic Systems

arXiv:2408.08435 (cs)

\[Submitted on 15 Aug 2024 (v1), last revised 2 Mar 2025 (this version, v2)\]

Authors: Shengran Hu, Cong Lu, Jeff Clune

Website: https://shengranhu.com/ADAS

> Abstract:Researchers are investing substantial effort in developing powerful general-purpose agents, wherein Foundation Models are used as modules within agentic systems (e.g. Chain-of-Thought, Self-Reflection, Toolformer). However, the history of machine learning teaches us that hand-designed solutions are eventually replaced by learned solutions. We describe a newly forming research area, Automated Design of Agentic Systems (ADAS), which aims to automatically create powerful agentic system designs, including inventing novel building blocks and/or combining them in new ways. We further demonstrate that there is an unexplored yet promising approach within ADAS where agents can be defined in code and new agents can be automatically discovered by a meta agent programming ever better ones in code. Given that programming languages are Turing Complete, this approach theoretically enables the learning of any possible agentic system: including novel prompts, tool use, workflows, and combinations thereof. We present a simple yet effective algorithm named Meta Agent Search to demonstrate this idea, where a meta agent iteratively programs interesting new agents based on an ever-growing archive of previous discoveries. Through extensive experiments across multiple domains including coding, science, and math, we show that our algorithm can progressively invent agents with novel designs that greatly outperform state-of-the-art hand-designed agents. Importantly, we consistently observe the surprising result that agents invented by Meta Agent Search maintain superior performance even when transferred across domains and models, demonstrating their robustness and generality. Provided we develop it safely, our work illustrates the potential of an exciting new research direction toward automatically designing ever-more powerful agentic systems to benefit humanity.

Subjects: Artificial Intelligence (cs.AI)

## 이 출처가 "하네스 구성 자동 최적화"와 관련된 이유

ADAS는 **메타 에이전트가 코드로 에이전트를 정의하고, 그 코드를 자동으로 변형·검색해 더 나은 에이전트를 스스로 발견**하는 새로운 연구 영역을 제시한다. Meta Agent Search는 발견된 에이전트를 archive에 누적하고 그로부터 새 변종을 생성하기 때문에, 하네스의 프롬프트·도구 사용·워크플로우 구성을 사람이 손으로 짜는 것에서 자동으로 탐색하는 paradigm shift를 명시적으로 선언한 핵심 reference다. 본 카테고리 14.04의 표준 사례로 인용된다.
