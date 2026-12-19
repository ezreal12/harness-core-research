---
id: src-002
fetched_at: 2026-08-24T11:06:00Z
url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
canonical_url: ""
source_type: blog
title: Effective context engineering for AI agents
authors: ["Anthropic Engineering Team"]
organization: Anthropic
published_or_released: 2025
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 본문 발췌. 페이지 200KB 미만이라 정상 수집."
---

# 원문 발췌 / 본문

## 핵심 정의
- **컨텍스트 엔지니어링**은 "제한된 컨텍스트 윈도우에 무엇을 들여보낼지를 큐레이션하는 기술과 과학"이며, 단순 프롬프트 엔지니어링을 넘어 토큰의 전체 구성을 다룬다.

## 컨텍스트는 유한 자원
- LLM은 **context rot** 현상을 보인다: 토큰 수가 늘수록 recall 정확도는 떨어진다.
- 변환기의 n² pairwise token 관계와 짧은 시퀀스에 편향된 학습 분포가 원인.
- **모든 토큰이 모델의 "attention budget"를 소모한다.**

## 구성요소

### System Prompts
- 적절한 추상화 수준("right altitude") 사용 — 너무 경직된 하드코딩 로직도, 너무 모호한 지시도 피한다.
- 명확한 섹션 구분 (예: `<background_information>`, `## Tool guidance`).

### Tools
- 자체 완결적이고 모호하지 않은, 명확한 파라미터 기술 필요.
- 비대해진 tool set은 의사결정 모호성을 만든다.

### Examples
- 모든 edge case를 다루기보다 다양하고 표준적인 예시를 큐레이션.

## 장기 작업(Long-horizon) 기법

1. **Compaction**: 한계 근접 시 대화 요약 후 요약본으로 재시작.
   - 핵심 trade-off: 공격적 압축은 미묘한 컨텍스트 손실 위험.
   - 권장 순서: recall 극대화부터 시작, 그다음 precision 조정.
   - **가장 가벼운 형태는 도구 결과 비우기.**

2. **구조화된 메모 (Agentic Memory)**: 에이전트가 `NOTES.md`, to-do 리스트 등 컨텍스트 윈도우 외부의 영구 메모를 작성, 필요 시 다시 불러옴.
   - 수천 단계에 걸친 coherence를 가능케 함 (Claude가 Pokémon 플레이 사례).

3. **서브에이전트 아키텍처**: 전문 에이전트가 명확한 컨텍스트로 집중 작업을 처리, 축약된 요약(보통 1,000–2,000 토큰)을 코디네이터에게 반환.
   - 책임 분리(SoC)와 깔끔한 컨텍스트 경계를 제공.

## Just-in-Time Retrieval
- 에이전트는 경량 식별자(파일 경로, 쿼리)만 유지하고 동적으로 데이터를 로드.
- 인간 인지 모델을 모방. Claude Code가 대표 사례: `CLAUDE.md`는 사전 주입, `glob`/`grep`은 just-in-time.

## 압축 알고리즘 명시
> "이 글은 SWCC, sliding window, MESA, RSER, ATB 또는 어떤 특정 압축 알고리즘을 명시적으로 언급하지 않음."

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 공백 중 **(6) 블랙박스 관측 프로토콜**과 가장 직접 연결된다. Claude Code / Anthropic이 공개한 **compaction + structured notes + subagent** 패턴은 압축 알고리즘이 실제로 어떤 trade-off(recall vs precision)를 가져야 하는지를 1차 산업 기준으로 정한다. 본 프로젝트의 압축 평가에서 이 패턴을 baseline으로 삼고, 비교 군을 명시해야 한다.
또한 **(3) 제외 이유 기록** — "도구 결과 비우기는 가장 가벼운 압축 형태"라는 명제는 제외 로그 스키마 설계에 직접 반영 가능.

# 추후 검증 필요

- 본 페이지가 게시된 정확한 날짜(2025 어느 분기) — 페이지 자체에는 미기재.
- compression ratio 정량 수치 (이 페이지는 정성적 가이드; 정량 비교는 추가 논문 필요).