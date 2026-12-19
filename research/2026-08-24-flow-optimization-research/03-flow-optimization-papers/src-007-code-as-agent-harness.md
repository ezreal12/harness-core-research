---
id: src-007
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2605.18747
canonical_url: https://arxiv.org/html/2605.18747
source_type: paper
title: "Code as Agent Harness"
authors: ["Xuying Ning", "Katherine Tieu", "Dongqi Fu", "Tianxin Wei", "Zihao Li", "Yuanchen Bei", "Jiaru Zou", "Mengting Ai", "et al. (42 total authors listed)"]
organization: multi-institution (Univ. of Illinois, OSU, etc.)
published_or_released: 2026-05-18
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; DOI 10.48550/arXiv.2605.18747; GitHub repo YennNing/Awesome-Code-as-Agent-Harness-Papers"
---

# 원문 발췌 / 본문

> Recent LLMs demonstrate strong capabilities in understanding and generating code. In emerging agentic systems, code is no longer only a target output — it increasingly serves as an operational substrate for agent reasoning, acting, environment modeling, and execution-based verification.

> "Code as agent harness" — a unified view that centers code as the basis for agent infrastructure.

## 3개 레이어

1. **Harness Interface** — code connects agents to reasoning, action, and environment modeling.
2. **Harness Mechanisms** — planning, memory, tool use for long-horizon execution + feedback-driven control and optimization.
3. **Scaling the Harness** — single-agent to multi-agent, shared code artifacts for coordination, review, verification.

## Open Challenges

- Evaluation beyond final task success
- Verification under incomplete feedback
- Regression-free harness improvement
- Consistent shared state across multiple agents
- Human oversight for safety-critical actions
- Extensions to multimodal environments

# 우리 프로젝트와의 연결

> LANDSCAPE의 (1) atlas 공백에 대한 taxonomy 후보. code를 harness의 핵심 표현으로 두는 시각은 우리가 atlas를 표현할 때 "diff-able IR"을 고민하는 데 직접 참고. 특히 "evaluation beyond final task success"가 우리가 원하는 (5) 다중 메트릭 관점과 정확히 일치.

# 추후 검증 필요

> - 본문 3개 레이어 각각에 case study로 끝어오는 하네스들(ex. LangGraph, AutoGen, OpenHands 등) 표가 있는지 — 본문 4~5장 확인.
> - 우리 atlas 스키마에 어떻게 매핑할지 — 본문 Appendix 스키마 그림 확인.
