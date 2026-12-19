---
id: src-012
fetched_at: 2026-08-24T10:46:00Z
url: https://www.semanticscholar.org/paper/More-with-Less%3A-An-Empirical-Study-of-Turn-Control-Gao-Peng/7671bdcde6687cdbe3918e6ff35aa380f958c556
canonical_url: https://arxiv.org/abs/2510.16670 (suspected from date/title alignment)
source_type: paper
title: "More with Less: An Empirical Study of Turn-Control Strategies for Efficient Coding Agents"
authors: ["Gao", "Peng", "et al."]
organization: (Semantic Scholar 링크; 정확한 소속 미확인)
published_or_released: 2025-10-19 (per Semantic Scholar)
relevance_axes: ["05", "12"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Semantic Scholar abstract 페이지만 접근. arxiv ID (2510.16670 suspected) 미확정. 본문 PDF 본문 직접 검증 필요."
---

# 원문 발췌 / 본문

## 핵심 (요약 수준)

> 제목과 WebSearch 스니펫은 본 논문이 SWE-bench Verified에서 turn-control 전략 (에이전트가 단일 다단계 호출 대신 분할된 multi-turn으로 컨텍스트를 분배) 의 토큰-효율성을 평가한다고 시사. "focuses on token-efficient planning in multi-agent systems" (스니펫).

## 측정 메트릭 (스니펫 기반)

- SWE-bench Verified 점수
- multi-turn 간 토큰 효율성 (절대 토큰 + 토큰당 해결률)
- 세 대표 SE 에이전트로 비교 평가

## 한계

> 본 발췌 단계에서는 abstract와 검색 결과 스니펫만 확보. 본문 PDF 직접 열람 후 다음을 보강:
- 사용한 에이전트 3종 (정확한 모델·프레임워크)
- turn-control 전략 5–6종 명세
- absolute/pass@1/pass@k 표
- ablation 조건

# 우리 프로젝트와의 연결

> (5) (12) "토큰 효율적 planning"을 명시적으로 평가하는 1차 자료 후보. 우리 atlas의 "압축이 어디서 발생하는가" 분류에서 turn 분할이 한 축이 될 수 있음을 시사. (12) 축 다른 평가(ContextSniper src-007, Notation Matters src-002)와 함께 트래이드오프 표를 구성할 때 인용.

# 추후 검증 필요

> arxiv 정식 ID, 사용 모델·에이전트 명세, SWE-bench Verified 정확한 점수표, 토큰 감소율(%) 직접 검증. abstract 외 introduction의 threat to validity 절 확인.
