---
id: src-001
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2510.00615
canonical_url: https://arxiv.org/html/2510.00615v3
source_type: paper
title: "ACON: Optimizing Context Compression for Long-horizon LLM Agents"
authors: ["Minki Kang", "Wei-Ning Chen", "Dongge Han", "Huseyin A. Inan", "Lukas Wutschitz", "Yanzhi Chen", "Robert Sim", "Saravan Rajmohan"]
organization: Microsoft Research
published_or_released: 2025-10-01
relevance_axes: ["03"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "arxiv 요약/초록 직접 발췌; v1 2025-10-01, v3 2026-06-01; ICML 2026 채택; 코드 github.com/microsoft/acon"
---

# 원문 발췌 / 본문

## 초록 요지

> Two long-running agent challenges: (1) prohibitive inference memory cost and (2) reasoning degradation caused by irrelevant information accumulating in context. Existing compression methods rely on brittle heuristics or require parameter updates that are impractical for proprietary or large-scale LLMs.

> ACON is a unified framework that optimally compresses both environment observations and interaction histories into concise natural language representations. Rather than fine-tuning, ACON iteratively refines compression guidelines using failure analysis of the agent, preserving critical state information. The optimized compressor is distilled into smaller models to reduce computational overhead.

## 기여 (요지)

1. Agent Context Optimization — environment observation과 interaction history를 모두 자연어로 압축.
2. 모델 파라미터를 건드리지 않고 실패 분석으로 압축 지침을 반복 개선(자연어 공간 최적화).
3. 학습된 압축기를 더 작은 모델로 증류(downstream 비용 절감).
4. AppWorld, OfficeBench, Multi-objective QA에서 peak token 26~54% 줄이면서 task success 유지/개선.
5. 작은 모델을 long-horizon agent로 쓸 수 있게 함(최대 46% 성능 개선, context distraction 완화).

# 우리 프로젝트와의 연결

> LANDSCAPE의 압축기 단일 성능 비교 공백과 직결. ACON은 "어떤 컨텍스트가 살아남고 어떤 컨텍스트가 잘렸는지" 라는 lineage / 포함·제외 사유 기록에 가장 가까운 자연어 압축 로그를 남긴다. 우리가 원하는 (3) 포함/제외 이유 기록을 자연어 가이드 형태로 어떻게 표현할지에 대한 1차 참고 사례.

# 추후 검증 필요

> - ACON이 잘린 context 조각의 원문 위치(예: tool 출력 라인 번호, retrieval chunk ID)를 추적하는지 — 본문 확인 필요.
> - "failure analysis"의 구체적 형태(예: 트레이스 기반인지 휴리스틱인지) — 본문 Section 4 확인 필요.
