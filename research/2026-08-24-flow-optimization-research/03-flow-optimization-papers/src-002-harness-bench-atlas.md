---
id: src-002
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2605.27922
canonical_url: https://arxiv.org/html/2605.27922v1
source_type: paper
title: "Harness-Bench: Measuring Harness Effects across Models in Realistic Agent Workflows"
authors: ["Yilun Yao", "Xinyu Tan", "Chao-Hsuan Liu", "Yaoming Li", "Zhengyang Wang", "Wenhan Yu", "Zhewen Tan", "Yuxuan Tian", "Guangxiang Zhao", "Lin Sun", "Xiangzheng Zhang", "Tong Yang"]
organization: unknown
published_or_released: 2026-05-27
relevance_axes: ["03"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌"
---

# 원문 발췌 / 본문

## 핵심 문장

> Harness-Bench introduces a diagnostic benchmark for evaluating configuration-level harness effects in realistic agent workflows. 106 sandboxed offline tasks and 5,194 execution trajectories reveal substantial variation in completion, process quality, efficiency, and failure behavior across model-harness pairings.

> "Agent capability should be reported at the model-harness configuration level rather than attributed to the base model alone."

> Identifies recurring execution-alignment failures where reasoning becomes decoupled from tool feedback and verifiable output contracts.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (1) atlas 공백과 가장 직접적으로 매핑. 다양한 harness-Model 조합을 동일 작업으로 돌려 "completion, process quality, efficiency, failure" 차이를 측정한 첫 진단 벤치마크. 우리가 만들고자 하는 다중 하네스 atlas의 평가 지표 후보군(success, process quality, efficiency, failure taxonomy)을 사실상 제공해 준다.

# 추후 검증 필요

> - 106 task의 분야 분포와 도구 의존성 — 본문 Appendix 확인 필요.
> - "process quality"의 정량 측정 — trajectory 점수화 식 확인.
> - 효율(efficiency)이 토큰만 보는지 latency·비용·캐시도 보는지 — 본문 4장 확인.
