---
id: src-010
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2506.04301
canonical_url: https://arxiv.org/html/2506.04301v2
source_type: paper
title: "The Cost of Dynamic Reasoning: Demystifying AI Agents and Test-Time Scaling from an AI Infrastructure Perspective"
authors: ["Jiin Kim", "Byeongjun Shin", "Jinha Chung", "Minsoo Rhu"]
organization: KAIST (likely, based on cs.AR / cs.LG topic and infrastructure angle)
published_or_released: 2025-06-04
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; v1 2025-06-04, v2 2026-01-07; 분야 cs.LG, cs.AR; venue HPCA-32 2026"
---

# 원문 발췌 / 본문

> LLMs have showcased impressive versatility by employing dynamic reasoning, an adaptive multi-step process that coordinates with external tools. The shift from static single-turn inference to agentic multi-turn workflows broadens task generalization and behavioral flexibility, but introduces serious concerns about system-level cost, efficiency, and sustainability.

> This paper presents the first comprehensive system-level analysis of AI agents, quantifying their resource usage, latency behavior, energy consumption, and datacenter-wide power consumption demands across diverse agent designs and test-time scaling strategies.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (5) 다중 메트릭+노출 공백에서 "노출"을 빼고 나머지 축(quality, token, latency, cache hit, energy)을 한 실험에서 함께 측정한 첫 광역 인프라 관점 분석. 우리가 만들 atlas의 system-axis 차원(자원 사용, latency, energy)의 reference benchmark이자, harness 선택이 인프라 비용까지 미친다는 점을 보여주는 1차 자료.

# 추후 검증 필요

> - 본문이 "다양한 agent designs"를 무엇으로 정의하는지(예: ReAct, Reflexion, AutoGPT 등) — 본문 2장 관련 표 확인.
> - token ↔ energy 매핑식이 KV-cache 적중·누락과 어떻게 결합되는지 — 본문 5~6장 확인.
