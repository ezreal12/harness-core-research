---
url: https://arxiv.org/abs/2512.13564
title: "Memory in the Age of AI Agents: A Survey"
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-reuse
authors: ["Yuyang Hu 외 46명"]
year: 2025
venue: arXiv preprint v2 (2026-01-13)
---

# Memory in the Age of AI Agents — Experiential Memory 관점

**arXiv:2512.13564**

## Abstract 핵심
> "From the perspective of functions, we propose a finer-grained taxonomy that distinguishes **factual, experiential, and working memory**. From the perspective of dynamics, we analyze how memory is formed, evolved, and retrieved over time."

## Functions 렌즈 3분류 (중심)
- **Factual memory**: 사실·개체·관계 정보 (e.g., "사용자는 베지테리언").
- **Experiential memory**: 과거 trajectory·시도·성공·실패 패턴 (e.g., "지난번 같은 시도에 SQL injection이 발생했다").
- **Working memory**: 현재 task 진행 중 잠시 들고 있는 정보.

## 왜 이 분류가 "경험의 재사용"의 출발점인가
"Experiential memory"는 단순 사실이 아니라 (1) 어떤 context에서 (2) 어떤 행동을 했고 (3) 그 결과가 무엇이었는가의 트리플릿을 포함. 재사용 단위가 trajectory 통째가 아니라 "추상화된 패턴"이라는 점이 핵심.

## Dynamics (memory 형성·진화·검색)
- 형성: 신규 experience → episodic fact + insight 추출.
- 진화: 패턴이 충분히 모이면 procedural memory로 압축·요약 (자주 쓰는 행동 규칙).
- 검색: 새 task에 대해 "유사한 과거 experience" 검색 → insight 반환.

## Future Front
"memory automation" — 인간이 명시적으로 호출하지 않아도 자동으로 축적·재사용되는 메모리 시스템.

## 이 출처가 "경험의 재사용"과 관련된 이유
서베이 논문이 "experiential memory"를 별도 함수형으로 분리해 정식 정의한 것은 재사용 단위가 factual fact가 아니라 행동 패턴임을 강조한다. ExpeL의 trajectory→insight 변환, AWM의 workflow 패턴 추출, Reflexion의 self-reflection 모두 이 "experiential memory"의 하위 사례로 정리할 수 있다.
