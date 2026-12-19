---
url: https://arxiv.org/abs/2509.26490
title: VitaBench: Benchmarking LLM Agents with Versatile Interactive Tasks in Real-world Applications
fetched_at: 2026-08-31
source_type: arxiv
relevance: user-intent-understanding, ambiguity-detection, requirement-constraint-tracking
authors: Wei He, Yueqing Sun, Hongyan Hao, Xueyuan Hao, Zhikang Xia, Qi Gu, Chengcheng Han, Dengchang Zhao, Hui Su, Kefeng Zhang, Man Gao, Xi Su, Xiaodong Cai, Xunliang Cai, Yu Yang, Yunke Zhao
year: 2025
venue: arXiv:2509.26490 (cs.CL), updated 2025-10-17
---

# VitaBench: Benchmarking LLM Agents with Versatile Interactive Tasks in Real-world Applications

## Source page content (arXiv abstract page)

**arXiv ID:** 2509.26490 (v2)
**Submitted:** 30 Sep 2025 (v1), 17 Oct 2025 (v2)
**Subjects:** Computation and Language (cs.CL); Artificial Intelligence (cs.AI)
**DOI:** https://doi.org/10.48550/arXiv.2509.26490
**Project page:** https://vitabench.github.io/

## Abstract (verbatim)

"As LLM-based agents are increasingly deployed in real-life scenarios, existing benchmarks fail to capture their inherent complexity of handling extensive information, leveraging diverse resources, and managing dynamic user interactions. To address this gap, we introduce VitaBench, a challenging benchmark that evaluates agents on versatile interactive tasks grounded in real-world settings. Drawing from daily applications in food delivery, in-store consumption, and online travel services, VitaBench presents agents with the most complex life-serving simulation environment to date, comprising 66 tools. Through a framework that eliminates domain-specific policies, we enable flexible composition of these scenarios and tools, yielding 100 cross-scenario tasks (main results) and 300 single-scenario tasks. Each task is derived from multiple real user requests and requires agents to reason across temporal and spatial dimensions, utilize complex tool sets, proactively clarify ambiguous instructions, and track shifting user intent throughout multi-turn conversations. Moreover, we propose a rubric-based sliding window evaluator, enabling robust assessment of diverse solution pathways in complex environments and stochastic interactions. Our comprehensive evaluation reveals that even the most advanced models achieve only 30% success rate on cross-scenario tasks, and less than 50% success rate on others. Overall, we believe VitaBench will serve as a valuable resource for advancing the development of AI agents in practical real-world applications."

## BibTeX / Citation

```bibtex
@misc{he2025vitabench,
      title={VitaBench: Benchmarking LLM Agents with Versatile Interactive Tasks in Real-world Applications},
      author={Wei He and Yueqing Sun and Hongyan Hao and Xueyuan Hao and Zhikang Xia and Qi Gu and Chengcheng Han and Dengchang Zhao and Hui Su and Kefeng Zhang and Man Gao and Xi Su and Xiaodong Cai and Xunliang Cai and Yu Yang and Yunke Zhao},
      year={2025},
      eprint={2509.26490},
      archivePrefix={arXiv},
      primaryClass={cs.CL},
      url={https://arxiv.org/abs/2509.26490},
}
```

## 이 출처가 "사용자 의도 이해", "모호성 탐지", "요구사항·제약 추적"과 관련된 이유

VitaBench는 66개 도구로 구성된 배달/매장/여행 시뮬레이션에서 100개 cross-scenario, 300개 single-scenario 작업을 평가한다. 각 작업은 여러 실제 사용자 요청에서 파생되며, 에이전트가 (1) **모호한 지시를 능동적으로 명확히 하고**(proactively clarify ambiguous instructions), (2) **다중 턴 대화에서 변하는 사용자 의도를 추적**(track shifting user intent throughout multi-turn conversations) 해야 한다. 가장 진보된 모델도 cross-scenario 작업에서 30% 성공률에 그친다. 다중 의도·장기 의도 추적과 모호성 해결을 동시에 평가하는 핵심 벤치마크다.