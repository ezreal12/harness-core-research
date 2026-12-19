---
id: src-005
fetched_at: 2026-08-24T10:40:00Z
url: https://arxiv.org/abs/2512.13564
canonical_url: https://arxiv.org/abs/2512.13564
source_type: paper
title: "Memory in the Age of AI Agents: A Survey"
authors: ["Yuyang Hu", "(+ 46 co-authors)"]
organization: multi-institution
published_or_released: 2025-12-15 (v1); revised 2026-01-13
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "arXiv abstract page (47 저자 survey). CC BY 4.0. cs.CL, cs.AI."
---

# 원문 발췌 / 본문

## 핵심 명제 (abstract verbatim)

"Memory has emerged, and will continue to remain, a core capability of foundation model-based agents."

기존 long/short-term memory 분류는 부족 — 분야는 motivations, implementations, evaluation protocols에서 분열.

## 아키텍처 분류 — 3개 unified lenses

### 1. Forms (memory의 실현 방식)
- Token-level
- Parametric
- Latent

### 2. Functions (fine-grained 분류)
- Factual memory
- Experiential memory
- Working memory

### 3. Dynamics
- 시간에 따른 memory 형성·진화·검색

## Scope Delineations (관련 개념과 경계)

본 논문은 다음을 명확히 구분:
- Agent memory
- LLM memory
- Retrieval Augmented Generation (RAG)
- Context engineering

## Forward-Looking Research Frontiers

- Memory automation
- Reinforcement learning integration
- Multimodal memory
- Multi-agent memory
- Trustworthiness issues

# 우리 프로젝트와의 연결

본 프로젝트의 (1) atlas — memory 프로젝트를 같은 스키마로 비교하는 출발점. 3 lenses(form/function/dynamics)는 본 프로젝트가 메모리 프로젝트 책임 경계를 그릴 때 직접 인용 가능한 분류. "agent memory ≠ LLM memory ≠ RAG ≠ context engineering" 구분은 src-002 MemoHarness가 memory 차원을 harness의 일부로 흡수할 때 잃게 되는 독립 관측 가능성의 근거.

# 추후 검증 필요

- 본문에서 47명의 저자 affiliation과 survey 방법론 (PRISMA-style이 아닌지)
- "latent memory"의 정의 — KV-cache, hidden state, embedding 어느 쪽을 가리키는지
- trustworthiness 4-5개 이슈의 정확한 열거
