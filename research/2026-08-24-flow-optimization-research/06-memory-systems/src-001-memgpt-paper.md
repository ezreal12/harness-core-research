---
id: src-001
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2310.08560
canonical_url: https://arxiv.org/abs/2310.08560
source_type: paper
title: "MemGPT: Towards LLMs as Operating Systems"
authors: ["Charles Packer", "Sarah Wooders", "Kevin Lin", "Vivian Fang", "Shishir G. Patil", "Ion Stoica", "Joseph E. Gonzalez"]
organization: UC Berkeley
published_or_released: 2023-10-12 (v1); revised 2024-02-12 (v2)
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "arXiv abstract page; full PDF not extracted here (pages not used). Public preprint."
---

# 원문 발췌 / 본문

> 발췌 — 원문 abstract 인용.

## Abstract (verbatim)

"Large language models (LLMs) have revolutionized AI, but are constrained by limited context windows, hindering their utility in tasks like extended conversations and document analysis. To enable using context beyond limited context windows, we propose virtual context management, a technique drawing inspiration from hierarchical memory systems in traditional operating systems that provide the appearance of large memory resources through data movement between fast and slow memory. Using this technique, we introduce MemGPT (Memory-GPT), a system that intelligently manages different memory tiers in order to effectively provide extended context within the LLM's limited context window, and utilizes interrupts to manage control flow between itself and the user."

## 핵심 메커니즘 (abstract에서 직접 도출)

- **문제**: 고정된 컨텍스트 윈도우가 긴 문서·긴 대화를 저해
- **해법 — 가상 컨텍스트 관리(virtual context management)**: 계층 메모리에서 차용. 빠른/느린 메모리 사이의 데이터 이동으로 "큰 메모리" 외양 제공
- **메커니즘**:
  - 여러 메모리 tier를 지능적으로 관리
  - 관련 내용을 제한된 컨텍스트 윈도우 안에 들도록 tier 간 데이터 이동
  - 인터럽트로 MemGPT–사용자 간 제어 흐름 관리
- **평가 도메인**:
  1. 문서 분석 — 기본 LLM 컨텍스트를 크게 초과하는 문서 분석 가능
  2. 다중 세션 대화 — 장기 상호작용에서 "기억·반성·진화"하는 에이전트

## Limitations of this excerpt

arXiv abstract 페이지만 발췌. 구체적 페이징 알고리즘, 토큰/메시지 단위 paging, tier 간 eviction 정책, 인터럽트 구조 등은 PDF 본문 확인 필요.

# 우리 프로젝트와의 연결

메모리 tier와 paging 메타포는 본 프로젝트의 (1) atlas와 (3) 포함/제외 사유 기록 — 즉, 컨텍스트 윈도우 밖에서 인용된다는 사실만으로 흐름에 들어온 이유를 어떻게 보존할 것인가 — 의 출발점이다. MemoHarness(src-002)와 직접 대응되는 상위 개념으로, "memory 프로젝트의 책임 경계"의 원형.

# 추후 검증 필요

- 본문에서 core memory / archival memory / recall memory / memory blocks의 정확한 정의를 재확인
- paging 트리거 조건 (어떤 함수 호출이 일어나면 어떤 tier가 swap되는지)
- 인터럽트 스키마
